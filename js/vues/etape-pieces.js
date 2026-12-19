/** Pièces d'une fiche d'étape et badges communs aux fiches et aux relais. */
import { echapperHtml } from './accueil-roles-rendu.js?v=9.25';
import { pictogrammeSvg } from './pictogrammes.js?v=9.25';

function badgePorteur(role) {
  return `<span class="badge-role" data-teinte="${echapperHtml(role.id)}">${echapperHtml(role.libelle)}</span>`;
}

/**
 * Rend tous les porteurs dans l'ordre des données.
 * @param {object[]} roles Rôles officiels.
 * @returns {string} Badges avec couleur et libellé.
 */
export function rendreBadgesPorteurs(roles) {
  return roles.map(badgePorteur).join('');
}

function piece(cle, icone, titre, contenu) {
  return `<div class="etape-piece etape-piece-${cle}" data-etape-piece>
    <span class="etape-libelle">
      ${pictogrammeSvg(icone, { taille: 17 })}
      <span>${echapperHtml(titre)}</span>
    </span>
    ${contenu}
  </div>`;
}

function liste(elements) {
  return `<ul class="etape-liste-puces">${elements.map((texte) => `<li>${echapperHtml(texte)}</li>`).join('')}</ul>`;
}

function reception(passage) {
  if (!passage) return 'Point de départ du processus';
  if (!passage.changementDeRole) return "Même porteur que l'étape précédente";
  const badges = passage.rolesSources.map(badgePorteur);
  return `${new Intl.ListFormat('fr').format(badges)} — ${echapperHtml(passage.livrableTransmis)}`;
}

// Le kit garde son orthographe, même lorsque le libellé officiel a une majuscule.
function destinataires(item) {
  return item.relais.split(', ').map(nom => {
    const role = item.destinataires.find(r => r.libelle.toLowerCase() === nom.toLowerCase());
    return role ? badgePorteur({ ...role, libelle: nom }) : echapperHtml(nom);
  }).join(', ');
}

/**
 * Prépare chaque rubrique une seule fois.
 * @param {object} item Case du logigramme.
 * @param {object|null} transmission Relais animé dans la bande, le cas échéant.
 * @returns {object} Fragments HTML du porteur, de la bande et du détail.
 */
export function rendrePiecesEtape(item, transmission) {
  const validation = item.estPointDeControle
    ? 'Cette étape est elle-même un poste de contrôle.'
    : item.validation;
  const porteur = piece('porteur', 'role', 'Porteur',
    `<div class="etape-piece-badges">${rendreBadgesPorteurs(item.porteurs)}</div>`);
  const bande = [
    piece('reception', 'fleche-bas', 'Reçoit la main de',
      `<p class="etape-piece-texte">${reception(item.reception)}</p>`),
    piece('livrable', 'guide', 'Livrable',
      `<p class="etape-piece-texte"${transmission ? ' data-relais-livrable' : ''}>${echapperHtml(item.livrable)}</p>`),
    validation === null ? '' : piece('validation', 'controle', 'Qui valide ce travail',
      `<p class="etape-piece-texte">${echapperHtml(validation)}</p>`),
    piece('relais', 'phase-5', 'Passe la main à',
      `<p class="etape-piece-texte"><strong>${destinataires(item)}</strong></p>`)
  ].filter(Boolean).join('<span class="etape-fleche" aria-hidden="true">→</span>');
  const corps = `<div class="etape-pieces-grille">
    ${piece('actions', 'phase-1', 'Actions', liste(item.actions))}
    <div class="etape-complements">
      ${piece('moyens', 'phase-3', 'Moyens', liste(item.moyens))}
      ${piece('critere', 'humain', 'Critère de sortie',
        `<p class="etape-piece-texte">${echapperHtml(item.critereSortie)}</p>`)}
    </div>
  </div>`;
  return { porteur, bande, corps };
}
