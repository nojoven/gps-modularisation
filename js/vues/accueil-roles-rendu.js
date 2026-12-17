/**
 * ============================================================================
 *  RENDU HTML DE LA SECTION « LA ROUTE ET VOTRE RÔLE » — GPS INNOPIA
 * ============================================================================
 *  Fonctions pures de génération HTML utilisées par `js/vues/accueil-roles.js` :
 *  - cartes des neuf rôles officiels avec emplacement pour le repère textuel
 *    et graphique de la sélection ;
 *  - invitation initiale et barre de réponse aux sélections.
 */

import { resumerRole } from '../logique/roles.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.13';

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne sûre.
 */
export function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Construit le balisage des neuf cartes de rôles officiels (aux couleurs du
 * logigramme), avec les repères liés à la sélection courante.
 *
 * @param {Array<object>} roles Liste des neuf rôles officiels.
 * @returns {string} HTML des boutons de rôle.
 */
export function rendreCartesRolesHtml(roles) {
  return roles
    .map((role) => {
      const resume = resumerRole(role.id);
      const nb = resume ? resume.nombreEtapes : 0;
      const libelleNb = nb <= 1 ? `${nb} étape` : `${nb} étapes`;

      return `
        <button
          type="button"
          class="role-carte"
          data-role-id="${echapperHtml(role.id)}"
          aria-pressed="false"
          style="--couleur-pastille-role: ${echapperHtml(role.couleur)};"
        >
          <span class="role-carte-bandeau" style="background-color: ${echapperHtml(role.couleur)};">
            <span class="role-carte-picto" aria-hidden="true">
              ${pictogrammeSvg('role', { taille: 17 })}
            </span>
            <span class="role-carte-compteur">${echapperHtml(libelleNb)}</span>
          </span>
          <span class="role-carte-corps">
            <span class="role-carte-nom">${echapperHtml(role.libelle)}</span>
            <span class="role-carte-etiquettes">
              <span class="role-carte-votre-badge" data-role-votre-badge hidden>
                ${pictogrammeSvg('marqueur', { taille: 14 })}
                <span>Rôle sélectionné</span>
              </span>
              <span class="role-carte-phase-badge" data-role-phase-badge hidden></span>
            </span>
          </span>
        </button>`;
    })
    .join('');
}

/**
 * @returns {string} Invitation affichée en l'absence de rôle sélectionné.
 */
export function rendreInvitationRoleHtml() {
  return `
    <div class="role-synthese-vide">
      <span class="role-synthese-icone" aria-hidden="true">
        ${pictogrammeSvg('marqueur', { taille: 22 })}
      </span>
      <p class="role-synthese-invitation">
        Sélectionnez un rôle ci-dessus pour allumer vos étapes sur la route
        et afficher la liste directe de vos interventions.
      </p>
    </div>
  `;
}

const NOMBRES = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
  'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'
];

/**
 * Rend la réponse commune aux trois types de sélection.
 * @param {object} choix Sélection active sur la route.
 * @returns {string} Résumé et actions disponibles.
 */
export function rendreReponseHtml(choix) {
  const { resume, etape, phase } = choix;
  if (resume) {
    const numeros = resume.etapesPrincipales.map(({ numero, url }) =>
      `<a href="${echapperHtml(url)}" aria-label="Étape ${echapperHtml(NOMBRES[numero])}">${echapperHtml(NOMBRES[numero])}</a>`
    );
    const liste = new Intl.ListFormat('fr').format(numeros);
    return `
      <div>
        <span class="badge-role" style="background-color: ${echapperHtml(resume.role.couleur)}">
          ${echapperHtml(resume.role.libelle)}
        </span>
        ${numeros.length > 1 ? 'Étapes' : 'Étape'} ${liste}.
      </div>
      <div class="route-reponse-liens">
        <a href="#route-complete">Voir sur la route ↑</a>
        <a href="#fiche-role"><span>Voir la </span>fiche ↓</a>
      </div>`;
  }

  const badges = choix.roles.map((role) => `
    <span class="badge-role" style="background-color: ${echapperHtml(role.couleur)}">
      ${echapperHtml(role.libelle)}
    </span>`).join(' ');
  const titre = etape
    ? `Étape ${etape.numero}, ${etape.intitule.split('\n')[0].trim()}${etape.estPointDeControle ? ', poste de contrôle' : ''}`
    : `Phase ${phase.numero}, ${phase.nom}`;
  return `
    <div>
      <strong>${echapperHtml(titre)}.</strong>
      ${choix.roles.length > 1 ? 'Interviennent' : 'Intervient'} : ${badges}
    </div>
    <div class="route-reponse-liens">
      ${etape ? `<a href="${echapperHtml(choix.url)}">Ouvrir l'étape →</a>` : ''}
      <a href="#ou-suis-je">Voir les rôles ↓</a>
    </div>`;
}
