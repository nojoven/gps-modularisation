/** Pièces d'une fiche d'étape et badges communs aux fiches et aux relais. */
import { echapperHtml } from './accueil-roles-rendu.js?v=9.10';
import { pictogrammeSvg } from './pictogrammes.js?v=9.10';

function badgePorteur(role) {
  return `<span class="badge-role" style="background-color: ${echapperHtml(role.couleur)};">${echapperHtml(role.libelle)}</span>`;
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
    <span class="etape-piece-titre">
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

/**
 * Rend les pièces en conservant la dernière rangée pour les passages de main
 * et la validation. Une validation non renseignée ne crée aucun élément.
 * @param {object} item Case issue du logigramme de la phase.
 * @returns {string} Grille des pièces de la fiche.
 */
export function rendrePiecesEtape(item) {
  const validation = item.estPointDeControle
    ? 'Cette étape est elle-même un poste de contrôle.'
    : item.validation;

  return `<div class="etape-pieces-grille">
    ${piece('porteur', 'role', 'Porteur',
      `<div class="etape-piece-badges">${rendreBadgesPorteurs(item.porteurs)}</div>`)}
    ${piece('actions', 'phase-1', 'Actions', liste(item.actions))}
    ${piece('moyens', 'phase-3', 'Moyens', liste(item.moyens))}
    ${piece('livrable', 'guide', 'Livrable',
      `<p class="etape-piece-texte">${echapperHtml(item.livrable)}</p>`)}
    ${piece('critere', 'humain', 'Critère de sortie',
      `<p class="etape-piece-texte">${echapperHtml(item.critereSortie)}</p>`)}
    ${piece('reception', 'fleche-bas', 'Reçoit la main de',
      `<p class="etape-piece-texte">${reception(item.reception)}</p>`)}
    ${validation === null ? '' : piece('validation', 'controle', 'Qui valide ce travail',
      `<p class="etape-piece-texte">${echapperHtml(validation)}</p>`)}
    ${piece('relais', 'phase-5', 'Passe la main à',
      `<p class="etape-piece-texte"><strong>${echapperHtml(item.relais)}</strong></p>`)}
  </div>`;
}
