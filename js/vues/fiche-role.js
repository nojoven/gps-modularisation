/** Rendu sans état de la fiche sélectionnée et de son action de suivi. */
import { phaseDeLEtape, urlDeLaPhase } from '../logique/navigation.js';
import { echapperHtml } from './accueil-roles-rendu.js?v=9.21';
import { pictogrammeSvg } from './pictogrammes.js?v=9.21';

function lienEtape(numero, libelle = `Étape ${numero}`) {
  const phase = phaseDeLEtape(numero);
  const url = urlDeLaPhase(phase.id, numero);
  return `<a href="${echapperHtml(url)}" aria-label="Étape ${numero}">${echapperHtml(libelle)}</a>`;
}

// Seules les références explicites deviennent des liens (pas les numéros de feuilles).
function avecLiens(texte) {
  return echapperHtml(texte).replace(/étapes? (\d+)(?: et (\d+))?/gi, (mention, debut, fin) => {
    if (!fin) return lienEtape(debut, mention);
    return `${mention.split(' ')[0]} ${lienEtape(debut, debut)} et ${lienEtape(fin, fin)}`;
  });
}

function action({ numero, intitule, livrable, estPointDeControle }) {
  const phase = phaseDeLEtape(numero);
  return `<li>
    <a class="role-etape-lien" href="${echapperHtml(urlDeLaPhase(phase.id, numero))}">
      <span class="role-etape-intitule">
        <span title="Phase ${phase.numero} · ${echapperHtml(phase.nom)}"
              class="role-etape-phase phase-etiquette-${phase.numero} role-etape-num${estPointDeControle ? ' est-controle' : ''}">
          ${estPointDeControle ? '<span class="losange" aria-hidden="true"></span>' : ''}Étape ${numero}
        </span>
        ${echapperHtml(intitule)}
      </span>
      <span class="fiche-livrable" title="Livrable">${echapperHtml(livrable)}</span>
    </a>
  </li>`;
}

function badge(role) {
  if (role.id === 'equipe-projet') return "toute l'équipe projet";
  return `<span class="badge-role" style="background-color: ${echapperHtml(role.couleur)}">${echapperHtml(role.libelle)}</span>`;
}

function relais({ numeros, roles, collectif }) {
  if (collectif) {
    const liens = numeros.map((numero) => lienEtape(numero, numero));
    return `<li>Étapes ${new Intl.ListFormat('fr').format(liens)} : le pilote de programme s'adresse à toute l'équipe projet</li>`;
  }
  return `<li>${lienEtape(numeros[0])} : ${roles.map(badge).join(' et ')}</li>`;
}

function rubrique(titre, icone, contenu) {
  return `<section>
    <h4>${pictogrammeSvg(icone, { taille: 21 })}${echapperHtml(titre)}</h4>
    ${contenu}
  </section>`;
}

/**
 * Produit les rubriques dans l'ordre de lecture, sans exposer les sources.
 * @param {object} fiche Résultat de construireFicheRole.
 * @returns {string} Fiche complète avec ses liens vers les pages de phase.
 */
export function rendreFicheRoleHtml(fiche) {
  const { role, profils, actions, decisions, responsabilites, recus, transmis, validations, auDessus } = fiche;
  const choix = decisions.length ? decisions : ['Le processus ne vous attribue pas de validation.'];
  const validation = validations.map(({ numero, texte }) =>
    `<li>${lienEtape(numero)} : ${avecLiens(texte)}</li>`
  ).join('');

  return `<article id="fiche-role" class="fiche-role" tabindex="-1" aria-labelledby="titre-fiche-role">
    <div class="role-synthese-entete" style="background-color: ${echapperHtml(role.couleur)}">
      <h3 id="titre-fiche-role" class="role-synthese-compteur">${echapperHtml(role.libelle)}</h3>
      <p class="role-synthese-meta">${actions.length} ${actions.length > 1 ? 'étapes' : 'étape'}</p>
    </div>
    <div class="fiche-colonnes">
      <div>
        ${rubrique('Qui peut tenir ce rôle', 'role', `<p>${profils.map(echapperHtml).join(' · ')}</p>`)}
        ${rubrique('Ce que vous faites', 'sommaire',
          `<ul class="role-etapes-liste">${actions.map(action).join('')}</ul>`)}
      </div>
      <div>
        ${rubrique('Ce que vous décidez', 'humain',
          `<ul class="fiche-decisions">${[...choix, ...responsabilites].map((texte) => `<li>${avecLiens(texte)}</li>`).join('')}</ul>`)}
        ${rubrique('Qui vous passe la main', 'fleche-bas',
          `<ul>${fiche.ouvreProcessus ? '<li>Vous ouvrez le processus.</li>' : ''}${recus.map(relais).join('')}</ul>`)}
      </div>
      <div>
        ${rubrique('À qui vous la passez', 'fleche-haut', `<ul>${transmis.map(relais).join('')}</ul>`)}
        ${rubrique('Qui valide votre travail', 'controle', `<ul>${validation}</ul>`)}
        ${auDessus ? rubrique('Qui est au-dessus de vous', 'role', `<p>${echapperHtml(auDessus.texte)}</p>`) : ''}
      </div>
    </div>
    <div class="fiche-suivi">
      <button type="button" class="bouton bouton-principal bouton-petit" data-suivre aria-describedby="note-suivi">
        Suivre ce rôle dans les phases →
      </button>
      <p class="role-synthese-note" id="note-suivi" data-note role="status">Le suivi s'arrête quand vous fermez l'onglet.</p>
    </div>
  </article>`;
}
