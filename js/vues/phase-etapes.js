/** Fiches d'étape, relais et ouverture des détails sur les pages de phase. */
import { echapperHtml } from './accueil-roles-rendu.js?v=9.25';
import { rendrePiecesEtape } from './etape-pieces.js?v=9.25';
import { monterPosteDeControle } from './controle.js?v=9.25';
import { rendreRelaisEntreEtapes } from './phase-relais.js?v=9.25';

/**
 * Rend une carte d'étape complète en vue éclatée.
 *
 * @param {object} item Case construite par `construireRangeeLogigramme`.
 * @param {number} phaseNumero Numéro de la phase courante (1 à 5).
 * @param {object|null} transmission Relais repris dans la bande.
 * @returns {string} HTML de l'article d'étape.
 */
function rendreCarteEtapeEclatee(item, phaseNumero, transmission) {
  const { porteur, bande, corps } = rendrePiecesEtape(item, transmission);
  const badgeControle = item.estPointDeControle
    ? `<span class="badge-controle"><span class="losange" aria-hidden="true"></span>Poste de contrôle</span>`
    : '';

  // Les trois réponses de la revue de validation s'affichent uniquement sur
  // les postes explicitement cités par le kit (5, 8, 11, 15, 20). Le losange
  // 18 reste un poste de contrôle affichant ce que dit l'Excel, sans ces 3 réponses.
  const zoneControle = item.aRevueDeValidation
    ? `<div class="etape-zone-controle" data-controle-hote="${item.numero}"></div>`
    : '';

  return `
    <article
      id="etape-${item.numero}"
      class="etape-eclatee"
      data-etape-section="${item.numero}"
      data-mobile-ouvert="false"
      data-teinte="${echapperHtml(item.rolePrincipal)}"
    >
      <header class="etape-eclatee-entete">
        <div class="etape-eclatee-titres">
          <span class="etape-eclatee-num etape-num-phase-${phaseNumero}">
            Étape ${item.numero}
          </span>
          ${badgeControle}
          <span class="etape-badge-role-actif" hidden>Votre étape</span>
        </div>
        <h3 class="etape-eclatee-titre">${echapperHtml(item.intitule)}</h3>
        ${porteur}
      </header>
      <div class="etape-responsabilites">
        <div class="etape-parcours"${transmission ? ` data-relais-transition="${transmission.de}-${transmission.vers}"` : ''}>${bande}</div>
        ${zoneControle}
      </div>
      <div class="etape-mobile-barre">
        <button
          type="button"
          class="etape-eclatee-toggle"
          data-etape-toggle="${item.numero}"
          aria-expanded="false"
          aria-controls="etape-corps-${item.numero}"
        >
          <span class="etape-toggle-texte">Ouvrir le détail</span>
          <span class="etape-toggle-chevron" aria-hidden="true">▾</span>
        </button>
      </div>
      <div id="etape-corps-${item.numero}" class="etape-eclatee-corps">
        ${corps}
      </div>
    </article>
  `;
}

/**
 * Construit la section complète, relais vers la phase suivante compris.
 * @param {object} modele Rangée du logigramme de la phase.
 * @returns {string} HTML des fiches et des relais dans l'ordre de la route.
 */
export function rendreEtapesEclatees(modele) {
  const fiches = modele.cases.map((item, index) => {
    const passage = index === modele.cases.length - 1 ? modele.relaisFinal : modele.transitions[index];
    // La transmission vers deux porteurs (16 → 17) complète le destinataire du kit.
    const remplace = passage && !passage.url && passage.rolesCibles.length === 1
      && passage.rolesCibles[0].libelle === item.relais;
    const carte = rendreCarteEtapeEclatee(item, modele.phase.numero, remplace ? passage : null);
    return remplace ? carte : carte + rendreRelaisEntreEtapes(passage);
  });
  return `<div class="etapes-eclatees-flux">${fiches.join('')}</div>`;
}

/**
 * Monte l'ensemble des étapes éclatées et leurs connecteurs de relais dans
 * `conteneur`.
 *
 * @param {HTMLElement|null} conteneur Conteneur cible.
 * @param {object} modele Modèle renvoyé par `construireRangeeLogigramme`.
 */
export function monterEtapesEclatees(conteneur, modele) {
  if (!conteneur || !modele) {
    return;
  }

  conteneur.innerHTML = rendreEtapesEclatees(modele);

  // Monte les postes de contrôle interactifs sur chaque étape en losange
  conteneur.querySelectorAll('[data-controle-hote]').forEach((hote) => {
    monterPosteDeControle(hote, Number(hote.dataset.controleHote));
  });

  // Dépliage / repliage individuel de chaque étape sur mobile (≤ 640 px)
  conteneur.querySelectorAll('[data-etape-toggle]').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const carte = bouton.closest('[data-etape-section]');
      if (!carte) return;
      const ouvert = bouton.getAttribute('aria-expanded') === 'true';
      definirOuvertureEtapeMobile(carte, !ouvert);
    });
  });

  // Ouvre automatiquement une étape ciblée par l'ancre URL (#etape-N) ou le sommaire
  const hashInitial = window.location.hash.match(/^#etape-(\d+)$/);
  if (hashInitial) {
    ouvrirEtapeMobile(conteneur, Number(hashInitial[1]));
  }
  window.addEventListener('gps:ouvrir-etape', (evenement) => {
    const num = Number(evenement.detail?.numero);
    if (Number.isInteger(num)) {
      ouvrirEtapeMobile(conteneur, num);
    }
  });
}

/**
 * Définit l'état ouvert/fermé d'une carte d'étape en vue mobile.
 *
 * @param {Element} carte Article `.etape-eclatee`.
 * @param {boolean} ouvert `true` pour afficher le détail, `false` pour le replier.
 */
function definirOuvertureEtapeMobile(carte, ouvert) {
  carte.setAttribute('data-mobile-ouvert', String(Boolean(ouvert)));
  const bouton = carte.querySelector('[data-etape-toggle]');
  if (bouton) {
    bouton.setAttribute('aria-expanded', String(Boolean(ouvert)));
    const texte = bouton.querySelector('.etape-toggle-texte');
    if (texte) {
      texte.textContent = ouvert ? 'Replier le détail' : 'Ouvrir le détail';
    }
  }
}

/**
 * Ouvre le détail d'une étape donnée sur mobile (utile au clic dans la rangée
 * du logigramme, le sommaire ou via une ancre `#etape-N`).
 *
 * @param {HTMLElement|null} conteneur Conteneur des étapes éclatées.
 * @param {number} numero Numéro d'étape (1 à 20).
 */
export function ouvrirEtapeMobile(conteneur, numero) {
  if (!conteneur) return;
  const carte = conteneur.querySelector(`[data-etape-section="${Number(numero)}"]`);
  if (carte) {
    definirOuvertureEtapeMobile(carte, true);
  }
}

/**
 * Surligne dans la vue éclatée les étapes correspondant au rôle choisi.
 *
 * @param {HTMLElement|null} conteneur Conteneur des étapes éclatées.
 * @param {Array<number>} [numerosEtapes=[]] Numéros d'étapes du rôle.
 */
export function surlignerRoleEtapesEclatees(conteneur, numerosEtapes = []) {
  if (!conteneur) {
    return;
  }
  const ensemble = new Set(numerosEtapes.map(Number));
  const actif = ensemble.size > 0;

  conteneur.querySelectorAll('[data-etape-section]').forEach((carte) => {
    const num = Number(carte.dataset.etapeSection);
    const estDuRole = actif && ensemble.has(num);
    carte.classList.toggle('est-etape-du-role', estDuRole);
    const badge = carte.querySelector('.etape-badge-role-actif');
    if (badge) {
      badge.hidden = !estDuRole;
    }
  });
}
