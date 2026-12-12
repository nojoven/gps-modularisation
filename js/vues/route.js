/**
 * ============================================================================
 *  VUE DU COMPOSANT ROUTE GPS RÉUTILISABLE — INNOPIA
 * ============================================================================
 *  Monte les trois variantes du composant route (`'hero'`, `'entree-phase'` et
 *  `'complete'`), gère le dépliage mobile des cartes de phase et le surlignage
 *  dynamique des étapes portées par un rôle sélectionné.
 */

import { construireModeleRoute } from '../logique/route.js';
import { rolesDeLaPhase } from '../logique/roles.js';
import { DESCRIPTIONS_PHASES } from '../../donnees/page-modularisation.js';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=9.3';
import { illustrationPhaseSvg } from './modularisation-illustrations.js?v=9.3';
import { animerRouteSvg } from '../animations/route.js?v=9.3';
import { rendreVarianteHero, rendreVarianteEntreePhase } from './route-svg.js?v=9.3';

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
 * Définit l'état ouvert/fermé d'une carte de phase de la route en mode mobile.
 *
 * @param {Element} arret Élément `.route-arret`.
 * @param {boolean} ouvert `true` pour ouvrir la carte, `false` pour la replier.
 */
function definirOuvertureArretMobile(arret, ouvert) {
  arret.setAttribute('data-mobile-ouvert', String(Boolean(ouvert)));
  const bouton = arret.querySelector('[data-route-toggle]');
  if (bouton) {
    bouton.setAttribute('aria-expanded', String(Boolean(ouvert)));
    const texte = bouton.querySelector('.route-arret-toggle-texte');
    if (texte) {
      const nb = arret.querySelectorAll('[data-etape]').length;
      texte.textContent = ouvert ? 'Replier' : `Voir les ${nb} étapes`;
    }
  }
}

/**
 * Rend la variante « complete » : cinq cartes de phase posées le long d'une
 * ligne de route continue (horizontale > 1024 px, verticale ≤ 1024 px).
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle issu de `construireModeleRoute`.
 */
function rendreVarianteComplete(conteneur, modele, { surClicRolesPhase = null } = {}) {
  const arretsHtml = modele.troncons
    .map((troncon) => {
      const etapesTroncon = modele.points.filter((pt) => pt.phaseId === troncon.id);
      const nbEtapes = etapesTroncon.length;
      const numeroGrand = String(troncon.numero).padStart(2, '0');
      const rolesPhase = rolesDeLaPhase(troncon.id);
      const nomsRolesTexte = rolesPhase.map((r) => echapperHtml(r.libelle)).join(', ');
      const descriptionPhase = DESCRIPTIONS_PHASES[troncon.id] ?? '';
      const visuelPhase = illustrationPhaseSvg(troncon.id);

      const pastillesEtapes = etapesTroncon
        .map((pt) => {
          if (pt.estPointDeControle) {
            return `<li class="route-puce-item"><span class="route-puce-controle" data-etape="${pt.numero}" title="Étape ${pt.numero} — Poste de contrôle : ${echapperHtml(pt.intitule)}"><span class="route-puce-controle-num">${pt.numero}</span></span></li>`;
          }
          return `<li class="route-puce-item"><span class="route-puce-etape" data-etape="${pt.numero}" style="border-color: ${troncon.couleurs.couleur};" title="Étape ${pt.numero} : ${echapperHtml(pt.intitule)}">${pt.numero}</span></li>`;
        })
        .join('');

      const infoControles =
        troncon.nbControles > 0
          ? `<span class="route-arret-controles"><span class="losange" aria-hidden="true"></span>${troncon.nbControles} poste${troncon.nbControles > 1 ? 's' : ''} de contrôle</span>`
          : `<span class="route-arret-meta">Aucun poste de contrôle</span>`;

      const actif = troncon.estActive ? ' est-actif' : '';
      const ariaCourant = troncon.estActive ? ' aria-current="page"' : '';

      return `
        <li class="route-arret route-arret-phase-${troncon.numero}${actif}" data-phase-id="${troncon.id}" data-mobile-ouvert="false">
          <span class="route-noeud" aria-hidden="true"></span>
          <article class="route-arret-carte">
            <div class="route-arret-entete">
              <span class="route-arret-picto" style="color: ${troncon.couleurs.texte}; background-color: ${troncon.couleurs.fond};">
                ${pictogrammeSvg(pictoDeLaPhase(troncon.numero), { taille: 22 })}
              </span>
              <span class="route-arret-numero-grand" style="color: ${troncon.couleurs.texte};" aria-hidden="true">
                ${numeroGrand}
              </span>
            </div>

            <div class="route-arret-titre-barre">
              <h3 class="route-arret-nom"><span class="sr-seulement">Phase ${troncon.numero} : </span>${echapperHtml(troncon.nom)}</h3>
              <button type="button" class="route-arret-toggle" data-route-toggle="${troncon.id}" aria-expanded="false" aria-controls="route-arret-corps-${troncon.numero}">
                <span class="route-arret-toggle-texte">Voir les ${nbEtapes} étapes</span>
                <span class="route-arret-toggle-chevron" aria-hidden="true">▾</span>
              </button>
            </div>

            <div id="route-arret-corps-${troncon.numero}" class="route-arret-corps">
              <div class="route-arret-visuel" aria-hidden="true">${visuelPhase}</div>
              ${descriptionPhase ? `<p class="route-arret-description">${echapperHtml(descriptionPhase)}</p>` : ''}
              <p class="route-arret-resume">
                <strong>${nbEtapes} étapes</strong> (étapes ${troncon.debut} à ${troncon.fin})
              </p>
              <div class="route-arret-badge-ligne">
                ${infoControles}
              </div>

              <ul class="route-arret-etapes" aria-label="Numéros des étapes de la phase ${echapperHtml(troncon.nom)}">
                ${pastillesEtapes}
              </ul>

              <p class="route-arret-roles-mobile">
                <strong>Rôles concernés (${rolesPhase.length}) :</strong> ${nomsRolesTexte}
              </p>

              <div class="route-arret-pied">
                <button type="button" class="route-arret-roles-btn" data-phase-roles="${troncon.id}" aria-pressed="false">
                  ${pictogrammeSvg('role', { taille: 16 })}<span>Rôles concernés</span>
                </button>
                <a class="route-arret-action" href="${troncon.href}"${ariaCourant}>
                  <span>Voir la phase</span><span class="route-arret-fleche" aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </article>
        </li>`;
    })
    .join('');

  conteneur.innerHTML = `
    <div class="route-composant">
      <div class="route-bandeau-filtre" data-route-filtre hidden></div>

      <ol class="route-arrets" aria-label="Les cinq phases du processus de modularisation">
        ${arretsHtml}
      </ol>

      <div class="route-pied-legende">
        <div class="route-legende-liste">
          <span class="route-legende-item">
            <span class="route-legende-point" aria-hidden="true"></span>
            Points de passage numérotés (1 à 20)
          </span>
          <span class="route-legende-item">
            <span class="losange" aria-hidden="true"></span>
            6 postes de contrôle en losange (étapes 5, 8, 11, 15, 18 et 20)
          </span>
        </div>
      </div>
    </div>
  `;

  conteneur.querySelectorAll('[data-route-toggle]').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const arret = bouton.closest('.route-arret');
      if (!arret) return;
      const ouvert = bouton.getAttribute('aria-expanded') === 'true';
      definirOuvertureArretMobile(arret, !ouvert);
    });
  });

  if (typeof surClicRolesPhase === 'function') {
    conteneur.querySelectorAll('[data-phase-roles]').forEach((bouton) => {
      bouton.addEventListener('click', () => {
        surClicRolesPhase(bouton.dataset.phaseRoles);
      });
    });
  }
}

/**
 * Met à jour l'état `aria-pressed` des boutons « Rôles concernés » et l'état
 * visuel de la carte de phase consultée sur la route complète.
 *
 * @param {HTMLElement|null} conteneur Conteneur racine où la route est montée.
 * @param {string|null} [idPhase=null] Identifiant de la phase consultée ou `null`.
 */
export function marquerPhaseRolesActive(conteneur, idPhase = null) {
  if (!conteneur) return;
  conteneur.querySelectorAll('[data-phase-roles]').forEach((bouton) => {
    const active = Boolean(idPhase) && bouton.dataset.phaseRoles === idPhase;
    bouton.setAttribute('aria-pressed', String(active));
    bouton.classList.toggle('est-active', active);
  });
  conteneur.querySelectorAll('.route-arret').forEach((arret) => {
    const active = Boolean(idPhase) && arret.dataset.phaseId === idPhase;
    arret.classList.toggle('est-phase-consultee', active);
  });
}

/**
 * Surligne sur une route montée les étapes portées par un rôle choisi, ou
 * réinitialise l'affichage complet si `role` est `null` ou `numerosEtapes` vide.
 *
 * @param {HTMLElement|null} conteneur Conteneur racine où la route est montée.
 * @param {Array<number>} [numerosEtapes=[]] Numéros d'étapes à allumer (1 à 20).
 * @param {object|null} [role=null] Rôle sélectionné (`{ id, libelle, couleur }`).
 */
export function surlignerEtapesRoute(conteneur, numerosEtapes = [], role = null) {
  if (!conteneur) return;

  const ensemble = new Set(numerosEtapes.map(Number));
  const actif = Boolean(role) && ensemble.size > 0;
  conteneur.classList.toggle('route-filtree', actif);

  if (actif && role.couleur) {
    conteneur.style.setProperty('--couleur-role-actif', role.couleur);
  } else {
    conteneur.style.removeProperty('--couleur-role-actif');
  }

  conteneur.querySelectorAll('[data-etape]').forEach((element) => {
    const numero = Number(element.dataset.etape);
    element.classList.toggle('est-surlignee', actif && ensemble.has(numero));
  });

  conteneur.querySelectorAll('.route-arret').forEach((carte) => {
    const aUneEtape = Array.from(carte.querySelectorAll('[data-etape]')).some(
      (el) => ensemble.has(Number(el.dataset.etape))
    );
    carte.classList.toggle('est-concernee', actif && aUneEtape);
    definirOuvertureArretMobile(carte, actif && aUneEtape);
  });

  const bandeau = conteneur.querySelector('[data-route-filtre]');
  if (bandeau) {
    if (actif) {
      bandeau.hidden = false;
      bandeau.innerHTML = `
        <span class="badge-role" style="background-color: ${echapperHtml(role.couleur)};">
          ${echapperHtml(role.libelle)}
        </span>
        <span class="route-filtre-texte">
          Vos étapes sont allumées sur l'itinéraire ci-dessous.
        </span>
      `;
    } else {
      bandeau.hidden = true;
      bandeau.innerHTML = '';
    }
  }
}

/**
 * Monte le composant route réutilisable dans un conteneur DOM.
 *
 * @param {HTMLElement|null} conteneur Conteneur cible.
 * @param {object} [options={}] Options d'affichage.
 * @param {string|null} [options.phaseActive=null] Phase active (`cadrer`…).
 * @param {'complete'|'hero'|'entree-phase'} [options.variante='complete'] Variante de présentation.
 * @param {boolean} [options.animer=true] Active l'animation DrawSVG + MotionPath (variante `'hero'`).
 * @returns {{detruire: () => void}|null} Contrôleur d'animation.
 */
export function monterRoute(
  conteneur,
  {
    phaseActive = null,
    variante = 'complete',
    animer = true,
    surClicRolesPhase = null
  } = {}
) {
  if (!conteneur) return null;

  if (variante === 'hero') {
    const modeleHero = construireModeleRoute({ phaseActive, mode: 'hero' });
    rendreVarianteHero(conteneur, modeleHero);
    return animer ? animerRouteSvg(conteneur, { declencheurScroll: false }) : null;
  }

  const modeleHorizontal = construireModeleRoute({ phaseActive, mode: 'horizontale' });
  if (variante === 'entree-phase') {
    rendreVarianteEntreePhase(conteneur, modeleHorizontal);
    return null;
  }

  rendreVarianteComplete(conteneur, modeleHorizontal, { surClicRolesPhase });
  return null;
}
