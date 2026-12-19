/** Consultation croisée des étapes, phases et rôles, sans persistance du choix. */
import { TITRE_ROUTE_ET_ROLE } from '../../donnees/page-modularisation.js?v=9.27';
import { construireFicheRole } from '../logique/fiche-role.js?v=9.27';
import { rendreFicheRoleHtml } from './fiche-role.js?v=9.27';
import { basculerSelection } from '../logique/selection-route.js?v=9.27';
import { listerRoles, enregistrerRoleChoisi } from '../logique/roles.js?v=9.27';
import {
  monterRoute,
  surlignerEtapesRoute,
  marquerPhaseRolesActive
} from './route.js?v=9.27';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=9.27';
import { echapperHtml } from './echapper-html.js?v=9.27';
import {
  rendreCartesRolesHtml,
  rendreReponseHtml,
  rendreInvitationRoleHtml
} from './accueil-roles-rendu.js?v=9.27';

/**
 * Monte la route et les cartes. Seul le bouton de suivi enregistre un rôle.
 * @param {HTMLElement|null} conteneur Hôte de la section.
 * @returns {void}
 */
export function monterSectionRouteEtRole(conteneur) {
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
          <h2 id="titre-route-et-role">${echapperHtml(TITRE_ROUTE_ET_ROLE)}</h2>
          <p class="chapeau roles-chapeau">
            Cliquez sur une étape pour voir qui intervient, ou sur un rôle pour voir ses étapes.
          </p>
        </div>

        <div id="route-complete" class="route-fusionnee-bloc"></div>

        <div class="route-reponse" data-reponse hidden>
          <div class="route-reponse-contenu" data-contenu role="status" aria-live="polite" aria-atomic="true"></div>
          <button type="button" class="bouton bouton-secondaire bouton-petit" data-effacer>Tout effacer</button>
        </div>

        <div class="roles-zone-bloc">
          <div class="roles-haut-grille">
            <div>
              <p class="section-surtitre">Où suis-je ?</p>
              <h3 class="roles-sous-titre">Les neuf rôles officiels du processus</h3>
              <p class="roles-aide-texte">
                Choisissez un rôle pour allumer ses étapes sur la route.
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
                neuf rôles (par exemple <em>Pilote de programme</em> ou <em>Expert métier</em>).
              </p>
            </aside>
          </div>

          <div id="ou-suis-je" class="roles-grille roles-grille-compacte" role="group" aria-label="Les neuf rôles officiels du processus">
            ${cartesRolesHtml}
          </div>
          <div class="role-synthese" data-role-synthese>
            ${rendreInvitationRoleHtml()}
          </div>
        </div>
      </div>
    </section>
  `;

  const hoteRouteComplete = conteneur.querySelector('#route-complete');
  const boutonsRoles = conteneur.querySelectorAll('[data-role-id]');
  const zoneSynthese = conteneur.querySelector('[data-role-synthese]');
  const reponse = conteneur.querySelector('[data-reponse]');
  const contenu = reponse.querySelector('[data-contenu]');
  let selection = null;
  const grille = conteneur.querySelector('#ou-suis-je');
  const zoneRoles = grille.parentElement;
  const bureau = window.matchMedia('(min-width: 1200px)');

  // On déplace uniquement la synthèse, sans toucher au bouton qui a le focus.
  function placerFiche() {
    const carte = grille.querySelector('.est-selectionne');
    let repere = grille;
    if (carte && !bureau.matches) {
      const colonnes = getComputedStyle(grille).gridTemplateColumns.split(' ').length;
      const ligne = Math.floor([...boutonsRoles].indexOf(carte) / colonnes);
      const fin = Math.min((ligne + 1) * colonnes, boutonsRoles.length);
      repere = boutonsRoles[fin - 1];
    }
    if (repere.nextElementSibling !== zoneSynthese) repere.after(zoneSynthese);
  }
  window.addEventListener('resize', placerFiche);

  // Si la barre masquerait le bouton, la placer au bord opposé de la fenêtre.
  function degagerBouton(bouton) {
    if (selection?.resume || !bouton || reponse.hidden || reponse.contains(bouton)) return;
    reponse.classList.remove('en-haut', 'en-bas');
    const cible = bouton.getBoundingClientRect();
    const barre = reponse.getBoundingClientRect();
    if (cible.bottom > barre.top && cible.top < barre.bottom) {
      reponse.style.setProperty('--hauteur-reponse', `${barre.height}px`);
      reponse.classList.add(cible.top > window.innerHeight / 2 ? 'en-haut' : 'en-bas');
    }
  }

  function afficher(choix) {
    selection = choix;
    const { resume, phase, etape, roles = [] } = choix ?? {};
    marquerPhaseRolesActive(hoteRouteComplete, phase?.id);
    surlignerEtapesRoute(hoteRouteComplete, resume?.numerosPrincipaux, resume?.role);

    hoteRouteComplete.querySelectorAll('button[data-etape]').forEach((bouton) => {
      bouton.setAttribute('aria-pressed', String(Number(bouton.dataset.etape) === etape?.numero));
    });

    boutonsRoles.forEach((bouton) => {
      const id = bouton.dataset.roleId;
      const actif = id === resume?.role.id;
      const concerne = roles.some((role) => role.id === id);
      bouton.setAttribute('aria-pressed', String(actif));
      bouton.classList.toggle('est-selectionne', actif);
      bouton.querySelector('[data-role-votre-badge]').hidden = !actif;
      bouton.classList.toggle('est-concerne-etape', concerne && Boolean(etape));
      bouton.classList.toggle('est-concerne-phase', concerne && Boolean(phase));
      for (let n = 1; n <= 5; n += 1) {
        bouton.classList.toggle(`est-concerne-phase-${n}`, concerne && phase?.numero === n);
      }
      const badge = bouton.querySelector('[data-role-phase-badge]');
      badge.hidden = !concerne;
      badge.innerHTML = '';
      if (concerne) {
        const icone = phase ? pictoDeLaPhase(phase.numero) : 'marqueur';
        const texte = phase
          ? `Phase ${phase.numero} · ${phase.nom}`
          : `Intervient à l'étape ${etape.numero}`;
        badge.className = phase
          ? `role-carte-phase-badge phase-etiquette-${phase.numero}`
          : 'role-carte-phase-badge';
        badge.innerHTML = `${pictogrammeSvg(icone, { taille: 16 })}<span>${echapperHtml(texte)}</span>`;
      }
    });

    // La réponse du rôle prend sa place dans le flux, au-dessus des cartes.
    const repere = resume ? grille : zoneRoles;
    if (reponse.nextElementSibling !== repere) repere.before(reponse);
    reponse.hidden = !choix;
    contenu.innerHTML = choix ? rendreReponseHtml(choix) : '';
    placerFiche();
    zoneSynthese.innerHTML = resume
      ? rendreFicheRoleHtml(construireFicheRole(resume.role.id))
      : rendreInvitationRoleHtml();
    // Attendre que le navigateur ait compensé le changement de hauteur des cartes.
    if (choix) {
      requestAnimationFrame(() => degagerBouton(conteneur.querySelector('[aria-pressed="true"]')));
    }
  }

  function effacer() {
    // Si la commande disparaît, restituer le focus au bouton qui a ouvert la réponse.
    const depuisFiche = zoneSynthese.contains(document.activeElement);
    if (reponse.contains(document.activeElement) || depuisFiche) {
      conteneur.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    afficher(null);
  }

  monterRoute(hoteRouteComplete, {
    surClicRolesPhase: (id) => afficher(basculerSelection(selection, 'phase', id))
  });
  hoteRouteComplete.querySelectorAll('button[data-etape]').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      afficher(basculerSelection(selection, 'etape', bouton.dataset.etape));
    });
  });
  boutonsRoles.forEach((bouton) => {
    bouton.addEventListener('click', () => {
      afficher(basculerSelection(selection, 'role', bouton.dataset.roleId));
    });
  });

  // Laisser la place à la barre multiligne en haut et aux commandes flottantes en bas.
  function preparerLectureFiche() {
    reponse.classList.remove('en-haut', 'en-bas');
    zoneSynthese.style.setProperty('--hauteur-reponse', `${reponse.offsetHeight}px`);
  }

  conteneur.addEventListener('focusin', ({ target }) => {
    if (!target.matches(':focus-visible')) return;
    if (zoneSynthese.contains(target)) {
      preparerLectureFiche();
    } else {
      degagerBouton(target);
    }
  });
  reponse.querySelector('[data-effacer]').addEventListener('click', effacer);
  contenu.addEventListener('click', (evenement) => {
    if (evenement.target.closest('[href="#fiche-role"]')) preparerLectureFiche();
  });
  zoneSynthese.addEventListener('click', (evenement) => {
    if (!evenement.target.closest('[data-suivre]')) return;
    if (enregistrerRoleChoisi(selection.id)) {
      window.location.assign(selection.resume.etapesPrincipales[0].url);
    } else {
      zoneSynthese.querySelector('[data-note]').textContent =
        "Le stockage de l'onglet est indisponible. Vous pouvez ouvrir les étapes dans la fiche ci-dessus.";
    }
  });
  window.addEventListener('keydown', (evenement) => {
    if (selection && evenement.key === 'Escape' && !evenement.defaultPrevented) effacer();
  });
  window.addEventListener('gps:progression-effacee', effacer);
  // Une page restaurée depuis le cache de navigation conserve son DOM.
  window.addEventListener('pageshow', (evenement) => {
    if (evenement.persisted) effacer();
  });
}
