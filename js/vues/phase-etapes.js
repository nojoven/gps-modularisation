/**
 * ============================================================================
 *  VUE DES ÉTAPES EN VUE ÉCLATÉE ET RELAIS DE LIVRABLE — GPS INNOPIA
 * ============================================================================
 *  Rend, pour chaque étape de la phase, une vue éclatée structurée en six
 *  pièces : porteur (couleur et nom), actions, moyens, livrable, critère de
 *  sortie et relais. Insère entre deux étapes un connecteur animé de relais
 *  dès que le rôle porteur change, et monte le poste de contrôle en losange
 *  sur les étapes concernées.
 */

import { monterPosteDeControle } from './controle.js?v=8.3';
import { pictogrammeSvg } from './pictogrammes.js?v=8.3';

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
 * Rend le connecteur de relais animé entre deux étapes lorsque la couleur
 * de rôle change d'une case à la suivante.
 *
 * @param {object} transition Transition issue de `construireRangeeLogigramme`.
 * @returns {string} HTML du connecteur de relais (ou chaîne vide si même rôle).
 */
function rendreRelaisEntreEtapes(transition) {
  if (!transition || !transition.changementDeRole) {
    return '';
  }
  const source = transition.roleSource;
  const cible = transition.roleCible;

  return `
    <div class="relais-bloc" data-relais-transition="${transition.de}-${transition.vers}">
      <div class="relais-extremite">
        <span class="badge-role" style="background-color: ${echapperHtml(source?.couleur ?? '#EFEFFE')};">
          ${echapperHtml(source?.libelle ?? '')}
        </span>
      </div>

      <div class="relais-piste">
        <div class="relais-ligne" aria-hidden="true"></div>
        <div class="relais-livrable-mobile" data-relais-livrable>
          <span class="relais-livrable-etiquette">Relais du livrable</span>
          <span class="relais-livrable-nom">${echapperHtml(transition.livrableTransmis)}</span>
        </div>
        <span class="relais-fleche-bout" aria-hidden="true">→</span>
      </div>

      <div class="relais-extremite">
        <span class="badge-role" style="background-color: ${echapperHtml(cible?.couleur ?? '#EFEFFE')};">
          ${echapperHtml(cible?.libelle ?? '')}
        </span>
      </div>
    </div>
  `;
}

/**
 * Rend une carte d'étape complète en vue éclatée (6 pièces reliées).
 *
 * @param {object} item Case construite par `construireRangeeLogigramme`.
 * @param {number} phaseNumero Numéro de la phase courante (1 à 5).
 * @returns {string} HTML de l'article d'étape.
 */
function rendreCarteEtapeEclatee(item, phaseNumero) {
  const badgesPorteurs = item.porteurs
    .map(
      (role) => `
      <span class="badge-role" style="background-color: ${echapperHtml(role.couleur)};">
        ${echapperHtml(role.libelle)}
      </span>`
    )
    .join('');

  const actionsHtml = item.actions
    .map((action) => `<li>${echapperHtml(action)}</li>`)
    .join('');

  const moyensHtml = item.moyens
    .map((moyen) => `<li>${echapperHtml(moyen)}</li>`)
    .join('');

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
      style="--couleur-case-role: ${echapperHtml(item.couleurPrincipale)};"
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
        <div class="etape-mobile-barre">
          <div class="etape-mobile-porteur">${badgesPorteurs}</div>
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
      </header>

      <div id="etape-corps-${item.numero}" class="etape-eclatee-corps">
        <div class="etape-pieces-grille">
        <div class="etape-piece etape-piece-porteur" data-etape-piece>
          <span class="etape-piece-titre">
            ${pictogrammeSvg('role', { taille: 17 })}
            <span>Porteur</span>
          </span>
          <div class="etape-piece-badges">${badgesPorteurs}</div>
        </div>

        <div class="etape-piece etape-piece-actions" data-etape-piece>
          <span class="etape-piece-titre">
            ${pictogrammeSvg('phase-1', { taille: 17 })}
            <span>Actions</span>
          </span>
          <ul class="etape-liste-puces">${actionsHtml}</ul>
        </div>

        <div class="etape-piece etape-piece-moyens" data-etape-piece>
          <span class="etape-piece-titre">
            ${pictogrammeSvg('phase-3', { taille: 17 })}
            <span>Moyens</span>
          </span>
          <ul class="etape-liste-puces">${moyensHtml}</ul>
        </div>

        <div class="etape-piece etape-piece-livrable" data-etape-piece>
          <span class="etape-piece-titre">
            ${pictogrammeSvg('guide', { taille: 17 })}
            <span>Livrable</span>
          </span>
          <p class="etape-piece-texte">${echapperHtml(item.livrable)}</p>
        </div>

        <div class="etape-piece etape-piece-critere" data-etape-piece>
          <span class="etape-piece-titre">
            ${pictogrammeSvg('humain', { taille: 17 })}
            <span>Critère de sortie</span>
          </span>
          <p class="etape-piece-texte">${echapperHtml(item.critereSortie)}</p>
        </div>

        <div class="etape-piece etape-piece-relais" data-etape-piece>
          <span class="etape-piece-titre">
            ${pictogrammeSvg('phase-5', { taille: 17 })}
            <span>Passe la main à</span>
          </span>
          <p class="etape-piece-texte"><strong>${echapperHtml(item.relais)}</strong></p>
        </div>
      </div>

      ${zoneControle}
      </div>
    </article>
  `;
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

  const fragments = modele.cases.map((item, idx) => {
    const carte = rendreCarteEtapeEclatee(item, modele.phase.numero);
    const relais =
      idx < modele.transitions.length
        ? rendreRelaisEntreEtapes(modele.transitions[idx])
        : '';
    return `${carte}${relais}`;
  });

  conteneur.innerHTML = `<div class="etapes-eclatees-flux">${fragments.join('')}</div>`;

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
