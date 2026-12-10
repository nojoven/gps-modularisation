/**
 * ============================================================================
 *  VUES ACCUEIL — SECTIONS 10 À 12 : RÔLES, AIDE ET DÉPART DE L'ITINÉRAIRE
 * ============================================================================
 *  Rend les trois dernières sections de `index.html` :
 *  10. « Où suis-je ? » : les neuf cartes de rôles aux couleurs du logigramme,
 *      surlignage en direct sur la route, synthèse « Vous intervenez à N étapes »,
 *      rappel sur le responsable de filière et mémorisation locale ;
 *  11. « Où trouver de l'aide » : `ACCOMPAGNEMENT` sans nom ni lien inventé,
 *      supports annoncés « bientôt disponible » ;
 *  12. Bouton final « Commencer l'itinéraire » vers Cadrer.
 */

import { ACCOMPAGNEMENT } from '../../donnees/innopia.js';
import {
  listerRoles,
  resumerRole,
  lireRoleChoisi,
  enregistrerRoleChoisi
} from '../logique/roles.js';
import { urlDeLaPhase } from '../logique/navigation.js';
import { pictogrammeSvg } from './pictogrammes.js?v=7.0';

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne sûre.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Rend le panneau de synthèse du rôle sélectionné (« Vous intervenez à N étapes »
 * + liens directs vers chaque étape concernée).
 *
 * @param {object|null} resume Résumé issu de `resumerRole`, ou `null`.
 * @returns {string} HTML du panneau de synthèse.
 */
function rendreResumeRoleHtml(resume) {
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

  const suiteApresHtml =
    resume.etapesApresExploitation.length > 0
      ? `
        <p class="role-synthese-apres">
          <strong>Après la mise en exploitation :</strong>
          ${resume.etapesApresExploitation
            .map(
              (e) =>
                `<a href="${echapperHtml(e.url)}">Étape ${e.numero} — ${echapperHtml(e.intitule)}</a>`
            )
            .join(' · ')}
        </p>`
      : '';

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
            Sur l'itinéraire principal (étapes 1 à 20)${detailControles}.
          </p>
        </div>
        <div class="role-synthese-actions">
          <a class="bouton bouton-secondaire" href="#route-des-phases">
            Voir sur la route ↑
          </a>
          <button type="button" class="bouton bouton-secondaire" data-action="effacer-role">
            Tout afficher
          </button>
        </div>
      </div>

      <ul class="role-etapes-liste">
        ${listeEtapesHtml}
      </ul>

      ${suiteApresHtml}

      <p class="role-synthese-note">
        Votre choix est mémorisé uniquement sur cet appareil pour surligner vos étapes.
      </p>
    </div>
  `;
}

/**
 * Construit la section 10 : « Où suis-je ? » (neuf cartes de rôles).
 *
 * @returns {string} Fragment HTML de la section 10.
 */
function rendreSectionRoles() {
  const cartesRolesHtml = listerRoles()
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
              ${pictogrammeSvg('role', { taille: 18 })}
            </span>
            <span class="role-carte-compteur">${echapperHtml(libelleNb)}</span>
          </span>
          <span class="role-carte-nom">${echapperHtml(role.libelle)}</span>
        </button>`;
    })
    .join('');

  return `
    <section
      id="ou-suis-je"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-ou-suis-je"
    >
      <div class="conteneur">
        <div class="roles-haut-grille">
          <div>
            <p class="section-surtitre">Se situer sur l'itinéraire</p>
            <h2 id="titre-ou-suis-je">Où suis-je ?</h2>
            <p class="chapeau roles-chapeau">
              Choisissez votre rôle pour allumer vos étapes sur la route et retrouver
              directement les moments où vous intervenez.
            </p>
          </div>

          <aside class="role-rappel-filiere" aria-label="Précision pour les responsables de filière">
            <span class="role-rappel-icone" aria-hidden="true">
              ${pictogrammeSvg('aide', { taille: 20 })}
            </span>
            <p>
              <strong>Repère important :</strong> être responsable de filière n'équivaut
              pas automatiquement à occuper un rôle précis. Selon la formation et
              l'organisation de votre centre, vous pouvez assurer l'un ou plusieurs de ces
              neuf rôles (par exemple <em>Pilote de programme</em>, <em>Expert métier</em>
              ou <em>Contrôleur qualité pédagogique</em>).
            </p>
          </aside>
        </div>

        <div class="roles-grille" role="group" aria-label="Les neuf rôles officiels du processus">
          ${cartesRolesHtml}
        </div>

        <div class="role-synthese" data-role-synthese aria-live="polite">
          ${rendreResumeRoleHtml(null)}
        </div>
      </div>
    </section>
  `;
}

/**
 * Construit la section 11 : « Où trouver de l'aide » à partir de `ACCOMPAGNEMENT`.
 *
 * @returns {string} Fragment HTML de la section 11.
 */
function rendreSectionAide() {
  const supportsHtml = ACCOMPAGNEMENT.supports
    .map(
      (support) => `
      <li class="aide-support-item">
        <span class="aide-support-icone" aria-hidden="true">
          ${pictogrammeSvg('guide', { taille: 18 })}
        </span>
        <span class="aide-support-nom">${echapperHtml(support)}</span>
        <span class="aide-badge-bientot">bientôt disponible</span>
      </li>`
    )
    .join('');

  return `
    <section
      id="ou-trouver-aide"
      class="section-bande section-fond-page"
      aria-labelledby="titre-aide"
    >
      <div class="conteneur">
        <p class="section-surtitre">Accompagnement</p>
        <h2 id="titre-aide">Où trouver de l'aide</h2>

        <div class="aide-grille">
          <article class="aide-carte aide-carte-pilotes">
            <span class="aide-carte-icone" aria-hidden="true">
              ${pictogrammeSvg('role', { taille: 22 })}
            </span>
            <h3>Les pilotes de proximité</h3>
            <p>${echapperHtml(ACCOMPAGNEMENT.pilotes)}</p>
            <p class="aide-message-fort">${echapperHtml(ACCOMPAGNEMENT.message)}</p>
          </article>

          <article class="aide-carte">
            <span class="aide-carte-icone" aria-hidden="true">
              ${pictogrammeSvg('aide', { taille: 22 })}
            </span>
            <h3>Les supports d'appropriation</h3>
            <ul class="aide-supports-liste">
              ${supportsHtml}
            </ul>
          </article>
        </div>
      </div>
    </section>
  `;
}

/**
 * Construit la section 12 : bloc de départ vers la phase 1 (« Cadrer »).
 *
 * @returns {string} Fragment HTML de la section 12.
 */
function rendreSectionDepart() {
  return `
    <section
      id="commencer-itineraire"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-depart"
    >
      <div class="conteneur">
        <div class="depart-carte">
          <div class="depart-visuel" aria-hidden="true">
            <span class="depart-picto">
              ${pictogrammeSvg('phase-1', { taille: 28 })}
            </span>
            <span class="depart-badge-phase">Phase 1 · Étapes 1 à 3</span>
          </div>
          <div class="depart-contenu">
            <h2 id="titre-depart">Prêt à suivre l'itinéraire ?</h2>
            <p class="depart-texte">
              Entrez dans la première région de la route : <strong>Cadrer</strong>
              (décision d'ouverture, préparation du dossier et réunion de lancement).
            </p>
          </div>
          <a class="bouton bouton-principal depart-bouton" href="${urlDeLaPhase('cadrer')}">
            Commencer l'itinéraire →
          </a>
        </div>
      </div>
    </section>
  `;
}

/**
 * Monte les sections 10, 11 et 12 dans le conteneur cible et branche
 * l'interactivité du sélecteur de rôle (persistance + callback de surlignage).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `index.html`.
 * @param {object} [options={}] Options de synchronisation.
 * @param {(resume: object|null) => void} [options.surChangementRole] Callback appelé à chaque changement de rôle.
 */
export function monterSectionsRolesEtAide(
  conteneur,
  { surChangementRole = null } = {}
) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = [
    rendreSectionRoles(),
    rendreSectionAide(),
    rendreSectionDepart()
  ].join('');

  const boutons = conteneur.querySelectorAll('[data-role-id]');
  const zoneSynthese = conteneur.querySelector('[data-role-synthese]');
  let roleActifId = null;

  /**
   * Applique la sélection d'un rôle (ou l'efface si `idRole` est `null`),
   * met à jour le panneau de synthèse, le stockage local et la route.
   *
   * @param {string|null} idRole Identifiant du rôle à activer.
   * @param {boolean} [persister=true] Enregistre dans `localStorage`.
   */
  function appliquerRole(idRole, persister = true) {
    const resume = idRole ? resumerRole(idRole) : null;
    roleActifId = resume ? resume.role.id : null;

    boutons.forEach((bouton) => {
      const estSelectionne = bouton.dataset.roleId === roleActifId;
      bouton.setAttribute('aria-pressed', String(estSelectionne));
      bouton.classList.toggle('est-selectionne', estSelectionne);
    });

    if (zoneSynthese) {
      zoneSynthese.innerHTML = rendreResumeRoleHtml(resume);
      const boutonEffacer = zoneSynthese.querySelector(
        '[data-action="effacer-role"]'
      );
      boutonEffacer?.addEventListener('click', () => appliquerRole(null, true));
    }

    if (persister) {
      enregistrerRoleChoisi(roleActifId);
    }

    if (typeof surChangementRole === 'function') {
      surChangementRole(resume);
    }
  }

  boutons.forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const cible = bouton.dataset.roleId;
      // Cliquer à nouveau sur le rôle actif réinitialise la sélection
      appliquerRole(cible === roleActifId ? null : cible, true);
    });
  });

  // Restauration du rôle éventuellement mémorisé
  const roleMemorise = lireRoleChoisi();
  if (roleMemorise) {
    appliquerRole(roleMemorise, false);
  }
}
