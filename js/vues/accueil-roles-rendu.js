/**
 * ============================================================================
 *  RENDU HTML DE LA SECTION « LA ROUTE ET VOTRE RÔLE » — GPS INNOPIA
 * ============================================================================
 *  Fonctions pures de génération HTML utilisées par `js/vues/accueil-roles.js` :
 *  - cartes des neuf rôles officiels avec emplacement pour le repère textuel
 *    et graphique d'une phase consultée ;
 *  - synthèse détaillée « Vous intervenez à N étapes » avec liens directs.
 */

import { resumerRole } from '../logique/roles.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.3';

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
 * logigramme), prêtes à afficher simultanément la sélection mémorisée du rôle
 * et la mise en évidence par une phase consultée.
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
                <span>Votre rôle</span>
              </span>
              <span class="role-carte-phase-badge" data-role-phase-badge hidden></span>
            </span>
          </span>
        </button>`;
    })
    .join('');
}

/**
 * Rend le panneau de synthèse du rôle sélectionné (« Vous intervenez à N étapes »
 * + liens directs vers chaque étape concernée).
 *
 * @param {object|null} resume Résumé issu de `resumerRole`, ou `null`.
 * @returns {string} HTML du panneau de synthèse.
 */
export function rendreResumeRoleHtml(resume) {
  if (!resume) {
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

  const listeEtapesHtml = resume.etapesPrincipales
    .map(
      (etape) => `
      <li class="role-etape-item">
        <a class="role-etape-lien" href="${echapperHtml(etape.url)}">
          <span class="role-etape-num${etape.estPointDeControle ? ' est-controle' : ''}">
            ${etape.estPointDeControle ? '<span class="losange" aria-hidden="true"></span>' : ''}
            Étape ${etape.numero}
          </span>
          <span class="role-etape-intitule">${echapperHtml(etape.intitule)}</span>
          <span class="role-etape-phase phase-etiquette-${etape.phaseNumero}">
            ${etape.phaseNumero}. ${echapperHtml(etape.phaseNom)}
          </span>
        </a>
      </li>`
    )
    .join('');

  const detailControles =
    resume.nombreControles > 0
      ? ` · dont <strong>${resume.nombreControles} poste${resume.nombreControles > 1 ? 's' : ''} de contrôle</strong>`
      : '';

  return `
    <div class="role-synthese-actif">
      <div class="role-synthese-entete">
        <div>
          <span class="badge-role" style="background-color: ${echapperHtml(resume.role.couleur)};">
            ${echapperHtml(resume.role.libelle)}
          </span>
          <h3 class="role-synthese-compteur">${echapperHtml(resume.phraseResume)}</h3>
          <p class="role-synthese-meta">
            Sur l'itinéraire complet (étapes 1 à 20)${detailControles}.
          </p>
        </div>
        <div class="role-synthese-actions">
          <button type="button" class="bouton bouton-secondaire" data-action="effacer-role">
            Tout afficher
          </button>
        </div>
      </div>

      <ul class="role-etapes-liste">
        ${listeEtapesHtml}
      </ul>

      <p class="role-synthese-note">
        Votre choix est mémorisé uniquement sur cet appareil pour surligner vos étapes.
      </p>
    </div>
  `;
}
