/**
 * ============================================================================
 *  VUE DE LA RANGÉE DU LOGIGRAMME OFFICIEL — GPS INNOPIA
 * ============================================================================
 *  Reconstruit entièrement en HTML/SVG (vrai texte ≥ 17 px, aucune image PDF)
 *  la rangée officielle d'une phase :
 *  - bloc fermé « Phase N · Nom » qui s'ouvre au défilement en cases reliées
 *    par leurs flèches (rectangles pour étapes, losanges pour contrôles,
 *    couleurs exactes des rôles porteurs) ;
 *  - sommaire collant fixé sous l'en-tête une fois la rangée ouverte, qui met
 *    en évidence l'étape en cours et permet de sauter en un clic vers chaque étape.
 */

import { genererSlugTitre } from '../logique/sommaire.js?v=9.36';
import { construireRangeeLogigramme } from '../logique/logigramme.js?v=9.36';
import { phasesPrincipales, urlDeLaPhase } from '../logique/navigation.js?v=9.36';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=9.36';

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
 * Rend le fragment HTML d'une case du logigramme officiel (rectangle ou
 * losange de poste de contrôle), colorée selon son rôle porteur.
 *
 * @param {object} item Case construite par `construireRangeeLogigramme`.
 * @returns {string} HTML de la case cliquable.
 */
function rendreCaseLogigramme(item, hrefBase = '') {
  const nomsRoles = item.porteurs.map((r) => r.libelle).join(' & ');
  const classeForme = item.estPointDeControle
    ? 'logi-case logi-case-losange'
    : 'logi-case';

  const repereControle = item.estPointDeControle
    ? `<span class="logi-losange-badge" aria-label="Poste de contrôle">
         <span class="losange" aria-hidden="true"></span>
         <span>Poste de contrôle</span>
       </span>`
    : '';

  return `
    <a
      href="${echapperHtml(hrefBase)}#etape-${item.numero}"
      class="${classeForme}"
      data-logi-etape="${item.numero}"
      data-teinte="${echapperHtml(item.rolePrincipal)}"
    >
      <div class="logi-case-entete">
        <span class="logi-case-num">Étape ${item.numero}</span>
        ${repereControle}
      </div>
      <span class="logi-case-titre">${echapperHtml(item.intitule)}</span>
      <span class="logi-case-role">
        <span class="logi-role-pastille" data-teinte="${echapperHtml(item.rolePrincipal)}" aria-hidden="true"></span>
        <span>${echapperHtml(nomsRoles)}</span>
      </span>
    </a>
  `;
}

/**
 * Rend la flèche reliant deux cases consécutives dans la rangée du logigramme.
 *
 * @param {object} transition Transition issue de `construireRangeeLogigramme`.
 * @returns {string} HTML du connecteur fléché.
 */
function rendreFlecheTransition(transition) {
  const etiquetteRelais = transition.changementDeRole
    ? `<span class="logi-fleche-relais">Relais</span>`
    : '';

  return `
    <div
      class="logi-fleche"
      aria-hidden="true"
    >
      ${etiquetteRelais}
      <svg class="logi-fleche-svg" width="36" height="20" viewBox="0 0 36 20" fill="none">
        <line x1="2" y1="10" x2="28" y2="10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
        <polyline points="22 4 30 10 22 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
  `;
}

/**
 * Monte la vue éclatée épinglée du logigramme officiel ainsi que sa barre de
 * sommaire collante interactive dans `conteneur`.
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 * @param {string} idPhase Identifiant de la phase (`cadrer` à `integrer`).
 * @returns {object|null} Modèle de rangée monté, ou `null`.
 */
export function monterLogigramme(conteneur, idPhase, conteneurSommaire = null) {
  if (!conteneur) {
    return null;
  }

  const modele = construireRangeeLogigramme(idPhase);
  if (!modele) {
    return null;
  }

  const elementsRangee = modele.cases
    .map((item, idx) => {
      const fleche =
        idx < modele.transitions.length
          ? rendreFlecheTransition(modele.transitions[idx])
          : '';
      return `<div class="logi-element">${rendreCaseLogigramme(item)}</div>${fleche}`;
    })
    .join('');

  const boutonsSommaire = modele.cases
    .map(
      (item) => `
      <li>
        <a
          href="#etape-${item.numero}"
          class="logi-sommaire-lien"
          title="${echapperHtml(item.intitule)}"
          aria-label="${item.numero}. ${echapperHtml(item.intitule)}"
          data-sommaire-etape="${item.numero}"
          data-teinte="${echapperHtml(item.rolePrincipal)}"
        >
          <span class="logi-sommaire-dot" data-teinte="${echapperHtml(item.rolePrincipal)}" aria-hidden="true"></span>
          ${item.estPointDeControle ? '<span class="losange" aria-hidden="true"></span>' : ''}
          <span class="logi-sommaire-num">${item.numero}.</span>
          <span class="logi-sommaire-nom">${echapperHtml(item.intitule)}</span>
        </a>
      </li>`
    )
    .join('');

  conteneur.innerHTML = `
    <div class="logi-scene" data-logi-scene data-phase="${modele.phase.numero}">
      <div class="logi-bloc-ferme" data-logi-ferme>
        <span class="logi-bloc-picto phase-picto-${modele.phase.numero}" aria-hidden="true">
          ${pictogrammeSvg(pictoDeLaPhase(modele.phase.numero), { taille: 24 })}
        </span>
        <div>
          <p class="logi-bloc-surtitre">Phase ${modele.phase.numero} · Logigramme officiel</p>
          <h2 class="logi-bloc-titre" id="section-${genererSlugTitre(modele.phase.nom)}-etapes-${modele.phase.debut}-a-${modele.phase.fin}">
            ${echapperHtml(modele.phase.nom)} — Étapes ${modele.phase.debut} à ${modele.phase.fin}
          </h2>
        </div>
        <span class="logi-bloc-indice">Vue éclatée · ${modele.cases.length} étapes</span>
      </div>

      <div
        class="logi-rangee"
        data-logi-rangee
        role="region"
        aria-label="Rangée du logigramme de la phase ${echapperHtml(modele.phase.nom)}"
      >
        ${elementsRangee}
      </div>
    </div>
  `;

  const cibleSommaire = conteneurSommaire ?? conteneur;
  const navHtml = `
    <nav
      class="logi-sommaire-fixe"
      data-logi-sommaire
      aria-label="Sommaire des étapes de la phase ${echapperHtml(modele.phase.nom)}"
    >
      <div class="conteneur logi-sommaire-interne">
        <span class="logi-sommaire-phase">
          Phase ${modele.phase.numero} · ${echapperHtml(modele.phase.nom)}
        </span>
        <ol class="logi-sommaire-liste">
          ${boutonsSommaire}
        </ol>
      </div>
    </nav>
  `;
  if (conteneurSommaire) {
    conteneurSommaire.innerHTML = navHtml;
  } else {
    cibleSommaire.insertAdjacentHTML('beforeend', navHtml);
  }

  return modele;
}

/**
 * Met en évidence l'étape en cours de lecture sur la rangée du logigramme
 * et dans la barre de sommaire collante.
 *
 * @param {HTMLElement|null} conteneur Conteneur du logigramme.
 * @param {number|null} numeroActif Numéro de l'étape actuellement visible.
 */
export function marquerEtapeCouranteLogigramme(conteneur, numeroActif) {
  if (!conteneur) {
    return;
  }
  const actif = Number(numeroActif);
  conteneur.querySelectorAll('[data-logi-etape], [data-sommaire-etape]').forEach((el) => {
    const num = Number(el.dataset.logiEtape ?? el.dataset.sommaireEtape);
    const courant = num === actif;
    el.classList.toggle('est-courante', courant);
    if (courant) {
      el.setAttribute('aria-current', 'location');
    } else {
      el.removeAttribute('aria-current');
    }
  });
}

/**
 * Surligne sur la rangée du logigramme et dans son sommaire les étapes portées
 * par le rôle sélectionné par l'utilisateur.
 *
 * @param {HTMLElement|null} conteneur Conteneur du logigramme.
 * @param {Array<number>} [numerosEtapes=[]] Numéros des étapes du rôle.
 */
export function surlignerRoleLogigramme(conteneur, numerosEtapes = []) {
  if (!conteneur) {
    return;
  }
  const ensemble = new Set(numerosEtapes.map(Number));
  const filtreActif = ensemble.size > 0;

  conteneur.querySelectorAll('[data-logi-etape], [data-sommaire-etape]').forEach((el) => {
    const num = Number(el.dataset.logiEtape ?? el.dataset.sommaireEtape);
    el.classList.toggle('est-etape-du-role', filtreActif && ensemble.has(num));
  });
}

/**
 * Rassemble les cinq rangées officielles (phases 1 à 5) en un logigramme
 * complet récapitulatif, en réutilisant le même rendu de cases et de flèches.
 * Chaque case renvoie directement à son étape sur sa page de phase.
 *
 * @param {HTMLElement|null} conteneur Conteneur cible.
 */
export function monterLogigrammeComplet(conteneur) {
  if (!conteneur) {
    return;
  }

  const phases = phasesPrincipales();
  const choix = phases.map(({ numero, nom }) => `
    <button type="button" class="navigation-phase-${numero}" data-choix-phase="${numero}"
      aria-pressed="${numero === 1}">${numero}. ${echapperHtml(nom)}</button>
  `).join('');
  const rangeesHtml = phases
    .map((phase) => {
      const modele = construireRangeeLogigramme(phase.id);
      if (!modele) {
        return '';
      }
      const urlPage = urlDeLaPhase(phase.id);
      const elements = modele.cases
        .map((item, idx) => {
          const fleche =
            idx < modele.transitions.length
              ? rendreFlecheTransition(modele.transitions[idx])
              : '';
          return `<div class="logi-element">${rendreCaseLogigramme(item, urlPage)}</div>${fleche}`;
        })
        .join('');

      return `
        <div class="logi-complet-ligne" data-logi-complet-phase="${modele.phase.numero}">
          <div class="logi-complet-entete phase-fond-${modele.phase.numero}">
            <span class="logi-bloc-picto phase-picto-${modele.phase.numero}" aria-hidden="true">
              ${pictogrammeSvg(pictoDeLaPhase(modele.phase.numero), { taille: 20 })}
            </span>
            <a href="${urlPage}" class="logi-complet-lien-phase phase-texte-${modele.phase.numero}">
              Phase ${modele.phase.numero} · ${echapperHtml(modele.phase.nom)}
            </a>
            <span class="logi-complet-plage">Étapes ${modele.phase.debut} à ${modele.phase.fin}</span>
          </div>
          <div class="logi-rangee logi-rangee-compacte">
            ${elements}
          </div>
        </div>
      `;
    })
    .join('');

  conteneur.innerHTML = `
    <div class="logi-choix" role="group" aria-label="Phases du logigramme">${choix}</div>
    <div class="logi-complet-empilement" data-anim-schema="logigramme-complet">${rangeesHtml}</div>`;
}
