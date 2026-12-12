/**
 * ============================================================================
 *  VUE LA MODULARISATION — LA ROUTE DES CINQ PHASES & « OÙ SUIS-JE ? »
 * ============================================================================
 *  Fusionne dans `#route-et-role` la frise des cinq phases (au-dessus) et les
 *  neuf cartes de rôles (en dessous, avec l'encart « Repère important ») :
 *  - clic sur « Rôles concernés » d'une phase : consultation non mémorisée qui
 *    met en évidence les rôles porteurs (contour, pictogramme et texte, sans
 *    baisser le contraste des autres rôles) et annonce le compte en `aria-live` ;
 *  - clic sur un rôle : allumage des étapes sur la route, retour visible près
 *    des rôles (« Vous intervenez à N étapes · Voir sur la route ↑ » sans
 *    défilement forcé), mémorisation en `localStorage` et synthèse détaillée ;
 *  - les deux états peuvent être visibles en même temps.
 */

import { phaseParId } from '../logique/navigation.js';
import {
  listerRoles,
  rolesDeLaPhase,
  resumerRole,
  lireRoleChoisi,
  enregistrerRoleChoisi
} from '../logique/roles.js';
import {
  monterRoute,
  surlignerEtapesRoute,
  marquerPhaseRolesActive
} from './route.js?v=9.3';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=9.3';
import {
  echapperHtml,
  rendreCartesRolesHtml,
  rendreResumeRoleHtml
} from './accueil-roles-rendu.js?v=9.3';

/**
 * Monte la section fusionnée (« La route des cinq phases » au-dessus des
 * neuf rôles « Où suis-je ? ») et coordonne la sélection mémorisée du rôle
 * avec la consultation non mémorisée des rôles concernés par phase.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `modularisation.html`.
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

  const cartesRolesHtml = rendreCartesRolesHtml(listerRoles());

  conteneur.innerHTML = `
    <section
      id="route-et-role"
      class="section-bande section-fond-teinte"
      aria-labelledby="titre-route-et-role"
    >
      <div class="conteneur">
        <div class="route-section-entete">
          <p class="section-surtitre">L'itinéraire complet · Où suis-je ?</p>
          <h2 id="titre-route-et-role">La route des cinq phases et votre rôle</h2>
          <p class="chapeau roles-chapeau">
            Cinq phases, vingt étapes et six postes de contrôle en losange jusqu'à la
            mise en exploitation. Consultez les rôles concernés par une phase sur la
            route, puis choisissez votre rôle ci-dessous pour allumer vos étapes.
          </p>
        </div>

        <div id="route-complete" class="route-fusionnee-bloc"></div>

        <div class="roles-zone-bloc">
          <div class="roles-haut-grille">
            <div>
              <p class="section-surtitre">Où suis-je ?</p>
              <h3 class="roles-sous-titre">Les neuf rôles officiels du processus</h3>
              <p class="roles-aide-texte">
                Cliquez sur votre rôle pour allumer vos étapes sur la route au-dessus
                et mémoriser votre sélection sur cet appareil.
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

          <div class="roles-barres-retour">
            <div class="phase-retour-bandeau" data-phase-retour role="status" aria-live="polite" hidden></div>
            <div class="role-retour-rapide" data-role-retour-rapide role="status" aria-live="polite" hidden></div>
          </div>

          <div id="ou-suis-je" class="roles-grille roles-grille-compacte" role="group" aria-label="Les neuf rôles officiels du processus">
            ${cartesRolesHtml}
          </div>
        </div>

        <div class="role-synthese" data-role-synthese aria-live="polite">
          ${rendreResumeRoleHtml(null)}
        </div>
      </div>
    </section>
  `;

  const hoteRouteComplete = conteneur.querySelector('#route-complete');
  const boutonsRoles = conteneur.querySelectorAll('[data-role-id]');
  const zoneSynthese = conteneur.querySelector('[data-role-synthese]');
  const zoneRetourRole = conteneur.querySelector('[data-role-retour-rapide]');
  const zoneRetourPhase = conteneur.querySelector('[data-phase-retour]');

  let roleActifId = null;
  let phaseConsulteeId = null;

  /**
   * Met en évidence les rôles porteurs de la phase consultée (non mémorisée),
   * par contour, pictogramme et texte, sans baisser le contraste des autres rôles.
   *
   * @param {string|null} idPhase Identifiant de la phase ou `null` pour effacer.
   */
  function appliquerPhaseConsultee(idPhase) {
    const phase = idPhase ? phaseParId(idPhase) : null;
    phaseConsulteeId = phase ? phase.id : null;

    marquerPhaseRolesActive(hoteRouteComplete, phaseConsulteeId);

    const rolesPhase = phase ? rolesDeLaPhase(phase.id) : [];
    const idsConcernes = new Set(rolesPhase.map((r) => r.id));

    boutonsRoles.forEach((bouton) => {
      const estConcerne = Boolean(phase) && idsConcernes.has(bouton.dataset.roleId);
      bouton.classList.toggle('est-concerne-phase', estConcerne);
      for (let n = 1; n <= 5; n += 1) {
        bouton.classList.toggle(`est-concerne-phase-${n}`, estConcerne && phase?.numero === n);
      }
      const badgePhase = bouton.querySelector('[data-role-phase-badge]');
      if (badgePhase) {
        if (estConcerne && phase) {
          badgePhase.hidden = false;
          badgePhase.className = `role-carte-phase-badge phase-etiquette-${phase.numero}`;
          badgePhase.innerHTML = `${pictogrammeSvg(pictoDeLaPhase(phase.numero), { taille: 14 })}<span>Phase ${phase.numero} · ${echapperHtml(phase.nom)}</span>`;
        } else {
          badgePhase.hidden = true;
          badgePhase.innerHTML = '';
        }
      }
    });

    if (zoneRetourPhase) {
      if (phase) {
        const nb = rolesPhase.length;
        const texteCompte = `${nb} rôle${nb > 1 ? 's' : ''} concerné${nb > 1 ? 's' : ''}`;
        zoneRetourPhase.hidden = false;
        zoneRetourPhase.className = `phase-retour-bandeau phase-retour-phase-${phase.numero}`;
        zoneRetourPhase.innerHTML = `
          <div class="phase-retour-info">
            <span class="phase-retour-picto phase-picto-${phase.numero}" aria-hidden="true">
              ${pictogrammeSvg(pictoDeLaPhase(phase.numero), { taille: 17 })}
            </span>
            <span class="phase-retour-texte">
              <strong>Phase ${phase.numero} · ${echapperHtml(phase.nom)} :</strong> ${texteCompte}
            </span>
          </div>
          <button type="button" class="bouton bouton-secondaire bouton-petit" data-action="effacer-phase">
            Tout afficher
          </button>
        `;
        zoneRetourPhase
          .querySelector('[data-action="effacer-phase"]')
          ?.addEventListener('click', () => appliquerPhaseConsultee(null));
      } else {
        zoneRetourPhase.hidden = true;
        zoneRetourPhase.innerHTML = '';
      }
    }
  }

  monterRoute(hoteRouteComplete, {
    variante: 'complete',
    animer: false,
    surClicRolesPhase: (idPhase) => {
      appliquerPhaseConsultee(idPhase === phaseConsulteeId ? null : idPhase);
    }
  });

  /**
   * Applique la sélection d'un rôle (ou l'efface si `idRole` est `null`),
   * allume immédiatement ses étapes sur la route au-dessus, affiche le retour
   * rapide près des rôles sans défilement forcé et mémorise le choix.
   *
   * @param {string|null} idRole Identifiant du rôle à activer.
   * @param {boolean} [persister=true] Enregistre dans `localStorage`.
   */
  function appliquerRole(idRole, persister = true) {
    const resume = idRole ? resumerRole(idRole) : null;
    roleActifId = resume ? resume.role.id : null;

    boutonsRoles.forEach((bouton) => {
      const estSelectionne = bouton.dataset.roleId === roleActifId;
      bouton.setAttribute('aria-pressed', String(estSelectionne));
      bouton.classList.toggle('est-selectionne', estSelectionne);
      const badgeVotre = bouton.querySelector('[data-role-votre-badge]');
      if (badgeVotre) {
        badgeVotre.hidden = !estSelectionne;
      }
    });

    const tousNumeros = resume ? resume.numerosPrincipaux : [];
    const role = resume ? resume.role : null;
    surlignerEtapesRoute(hoteRouteComplete, tousNumeros, role);

    if (zoneRetourRole) {
      if (resume) {
        zoneRetourRole.hidden = false;
        zoneRetourRole.innerHTML = `
          <span class="badge-role" style="background-color: ${echapperHtml(resume.role.couleur)};">
            ${echapperHtml(resume.role.libelle)}
          </span>
          <span class="role-retour-rapide-texte">
            ${echapperHtml(resume.phraseResume)} ·
            <a class="role-retour-rapide-lien" href="#route-complete">Voir sur la route ↑</a>
          </span>
        `;
      } else {
        zoneRetourRole.hidden = true;
        zoneRetourRole.innerHTML = '';
      }
    }

    if (zoneSynthese) {
      zoneSynthese.innerHTML = rendreResumeRoleHtml(resume);
      zoneSynthese
        .querySelector('[data-action="effacer-role"]')
        ?.addEventListener('click', () => appliquerRole(null, true));
    }

    if (persister) {
      enregistrerRoleChoisi(roleActifId);
    }

    if (typeof surChangementRole === 'function') {
      surChangementRole(resume);
    }
  }

  boutonsRoles.forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const cible = bouton.dataset.roleId;
      appliquerRole(cible === roleActifId ? null : cible, true);
    });
  });

  const roleMemorise = lireRoleChoisi();
  if (roleMemorise) {
    appliquerRole(roleMemorise, false);
  }

  window.addEventListener('gps:progression-effacee', () => {
    appliquerRole(null, false);
  });
}
