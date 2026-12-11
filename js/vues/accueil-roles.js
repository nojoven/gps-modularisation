/**
 * ============================================================================
 *  VUE ACCUEIL — SECTION 5 : LA ROUTE DES CINQ PHASES & « OÙ SUIS-JE ? »
 * ============================================================================
 *  Fusionne dans une seule section (`#route-et-role`) la route complète des
 *  cinq phases et le sélecteur des neuf rôles officiels :
 *  - choix d'un rôle aux couleurs du logigramme (mémorisé en localStorage) ;
 *  - allumage immédiat des étapes du rôle directement sur la route juste en
 *    dessous (une seule route sur la page en dehors du haut de page) ;
 *  - rappel responsable de filière et synthèse « Vous intervenez à N étapes »
 *    avec liens directs vers chaque étape.
 */

import {
  listerRoles,
  resumerRole,
  lireRoleChoisi,
  enregistrerRoleChoisi
} from '../logique/roles.js';
import { monterRoute, surlignerEtapesRoute } from './route.js?v=7.1';
import { pictogrammeSvg } from './pictogrammes.js?v=7.1';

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
 * Monte la section 5 fusionnée (« La route des cinq phases » + « Où suis-je ? »)
 * et synchronise le rôle choisi avec cette route ainsi qu'avec le callback
 * optionnel (ex. route du haut de page).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `index.html`.
 * @param {object} [options={}] Options de synchronisation.
 * @param {(resume: object|null) => void} [options.surChangementRole] Callback appelé à chaque changement de rôle.
 */
export function monterSectionRouteEtRole(
  conteneur,
  { surChangementRole = null } = {}
) {
  if (!conteneur) {
    return;
  }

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
              ${pictogrammeSvg('role', { taille: 17 })}
            </span>
            <span class="role-carte-compteur">${echapperHtml(libelleNb)}</span>
          </span>
          <span class="role-carte-nom">${echapperHtml(role.libelle)}</span>
        </button>`;
    })
    .join('');

  conteneur.innerHTML = `
    <section
      id="route-et-role"
      class="section-bande section-fond-teinte"
      aria-labelledby="titre-route-et-role"
    >
      <div class="conteneur">
        <div class="roles-haut-grille">
          <div>
            <p class="section-surtitre">L'itinéraire complet · Où suis-je ?</p>
            <h2 id="titre-route-et-role">La route des cinq phases et votre rôle</h2>
            <p class="chapeau roles-chapeau">
              Cinq phases, vingt étapes jusqu'à la mise en exploitation, six postes de
              contrôle en losange, puis quatre étapes après l'arrivée. Choisissez votre
              rôle ci-dessous pour allumer directement vos étapes sur la route.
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

        <div id="ou-suis-je" class="roles-grille roles-grille-compacte" role="group" aria-label="Les neuf rôles officiels du processus">
          ${cartesRolesHtml}
        </div>

        <div id="route-complete" class="route-fusionnee-bloc"></div>

        <div class="role-synthese" data-role-synthese aria-live="polite">
          ${rendreResumeRoleHtml(null)}
        </div>
      </div>
    </section>
  `;

  const hoteRouteComplete = conteneur.querySelector('#route-complete');
  monterRoute(hoteRouteComplete, {
    variante: 'complete',
    animer: false,
    afficherApresExploitation: true
  });

  const boutons = conteneur.querySelectorAll('[data-role-id]');
  const zoneSynthese = conteneur.querySelector('[data-role-synthese]');
  let roleActifId = null;

  /**
   * Applique la sélection d'un rôle (ou l'efface si `idRole` est `null`),
   * allume immédiatement ses étapes sur la route de la section et notifie le parent.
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

    const tousNumeros = resume
      ? [...resume.numerosPrincipaux, ...resume.numerosApresExploitation]
      : [];
    const role = resume ? resume.role : null;
    surlignerEtapesRoute(hoteRouteComplete, tousNumeros, role);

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
      appliquerRole(cible === roleActifId ? null : cible, true);
    });
  });

  const roleMemorise = lireRoleChoisi();
  if (roleMemorise) {
    appliquerRole(roleMemorise, false);
  }
}
