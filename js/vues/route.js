/**
 * ============================================================================
 *  VUE DU COMPOSANT ROUTE GPS RÉUTILISABLE — INNOPIA
 * ============================================================================
 *  Deux variantes complémentaires :
 *  - `'hero'` : la route SVG du haut de l'accueil posée directement sur le
 *    paysage de carte (sans boîte blanche), avec 5 tronçons colorés, 20 points
 *    de passage, 6 losanges de contrôle, marqueur GPS qui parcourt la route,
 *    5 étiquettes reliées à leur tronçon sans coupure, et un unique bouton
 *    pause discret visible au survol et au focus clavier ;
 *  - `'complete'` : les cinq cartes de phase posées le long d'un axe de route
 *    continu (horizontal > 1024 px, vertical ≤ 1024 px), avec surlignage
 *    dynamique des étapes d'un rôle sélectionné.
 */

import { construireModeleRoute } from '../logique/route.js';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=8.3';
import { animerRouteSvg } from '../animations/route.js?v=8.3';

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
 * Placement calibré des cinq étiquettes de phase dans le viewBox `0 0 560 420`
 * de la variante `'hero'` : chacune dispose d'une marge confortable (jamais
 * coupée) et se relie à l'ancre de son tronçon par un trait de rappel.
 */
const POSITIONS_ETIQUETTES_HERO = Object.freeze([
  { x: 119, y: 386, largeur: 122, attacheX: 148, attacheY: 371 }, // 1. Cadrer
  { x: 24, y: 224, largeur: 136, attacheX: 138, attacheY: 239 },  // 2. Concevoir
  { x: 364, y: 248, largeur: 132, attacheX: 364, attacheY: 246 }, // 3. Identifier
  { x: 158, y: 112, largeur: 128, attacheX: 286, attacheY: 118 }, // 4. Produire
  { x: 298, y: 40, largeur: 128, attacheX: 426, attacheY: 44 }    // 5. Intégrer
]);

/**
 * Génère le SVG des tronçons colorés, des 20 points de passage (cercles et
 * losanges orange pour les 6 postes de contrôle) et du marqueur GPS.
 *
 * @param {object} modele Modèle renvoyé par `construireModeleRoute`.
 * @returns {string} Fragments SVG internes.
 */
function rendreSvgRouteInterne(modele) {
  const tronconsHtml = modele.troncons
    .map(
      (troncon) => `
      <path
        class="route-troncon-chemin"
        data-phase="${troncon.numero}"
        d="${troncon.chemin}"
        fill="none"
        stroke="${troncon.couleurs.couleur}"
        stroke-width="9.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />`
    )
    .join('');

  const pointsHtml = modele.points
    .map((pt) => {
      if (pt.estPointDeControle) {
        const taille = 9.5;
        return `
          <g class="route-point-etape route-point-controle" data-etape="${pt.numero}">
            <title>Étape ${pt.numero} (Poste de contrôle) : ${echapperHtml(pt.intitule)}</title>
            <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="14.5" fill="none" stroke="var(--couleur-encre)" stroke-width="2.5" opacity="0" />
            <polygon
              points="${pt.x},${pt.y - taille} ${pt.x + taille},${pt.y} ${pt.x},${pt.y + taille} ${pt.x - taille},${pt.y}"
              fill="var(--couleur-orange-picto)"
              stroke="#FFFFFF"
              stroke-width="2.2"
            />
          </g>`;
      }

      const couleurPhase = `var(--phase-${pt.phaseNumero})`;
      return `
        <g class="route-point-etape" data-etape="${pt.numero}">
          <title>Étape ${pt.numero} : ${echapperHtml(pt.intitule)}</title>
          <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="12.5" fill="none" stroke="var(--couleur-encre)" stroke-width="2.5" opacity="0" />
          <circle cx="${pt.x}" cy="${pt.y}" r="5.8" fill="#FFFFFF" stroke="${couleurPhase}" stroke-width="2.4" />
        </g>`;
    })
    .join('');

  // Marqueur GPS mobile qui parcourt la route via MotionPathPlugin (position initiale au départ)
  const mx = modele.marqueur.x;
  const my = modele.marqueur.y;
  const marqueurHtml = `
    <g class="route-marqueur-gps" transform="translate(${mx}, ${my})">
      <title>${echapperHtml(modele.marqueur.libelle)}</title>
      <circle class="route-marqueur-onde" cx="0" cy="-18" r="14" fill="rgba(79, 70, 229, 0.18)" />
      <path d="M0 -4 C-8.5 -13 -12 -18 -12 -23 A12 12 0 1 1 12 -23 C12 -18 8.5 -13 0 -4 Z" fill="var(--couleur-encre)" stroke="#FFFFFF" stroke-width="2.2" />
      <circle cx="0" cy="-23" r="4.2" fill="#FFFFFF" />
    </g>
  `;

  return `
    <path class="route-chemin-global" d="${modele.cheminGlobal}" fill="none" stroke="rgba(255, 255, 255, 0.9)" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" />
    <path d="${modele.cheminGlobal}" fill="none" stroke="var(--couleur-bordure-forte)" stroke-width="13.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" />
    <g class="route-troncons-groupe">${tronconsHtml}</g>
    <g class="route-points-groupe">${pointsHtml}</g>
    ${marqueurHtml}
  `;
}

/**
 * Rend la variante « hero » : posée directement sur le paysage de carte
 * (sans boîte blanche), avec les cinq étiquettes reliées à leur tronçon et
 * un unique bouton pause discret visible au survol et au focus clavier.
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle en mode `'hero'`.
 */
function rendreVarianteHero(conteneur, modele) {
  const etiquettesHtml = modele.troncons
    .map((troncon, idx) => {
      const pos = POSITIONS_ETIQUETTES_HERO[idx] ?? {
        x: 20,
        y: 40 + idx * 70,
        largeur: 128,
        attacheX: 84,
        attacheY: 40 + idx * 70
      };
      return `
        <g class="route-etiquette-hero">
          <line
            x1="${troncon.ancre.x}"
            y1="${troncon.ancre.y}"
            x2="${pos.attacheX}"
            y2="${pos.attacheY}"
            stroke="${troncon.couleurs.couleur}"
            stroke-width="1.8"
            stroke-dasharray="3 3"
            opacity="0.9"
          />
          <circle
            cx="${troncon.ancre.x}"
            cy="${troncon.ancre.y}"
            r="3.5"
            fill="${troncon.couleurs.couleur}"
          />
          <a
            href="${troncon.href}"
            class="route-etiquette-lien"
            aria-label="Phase ${troncon.numero} : ${echapperHtml(troncon.nom)} (étapes ${troncon.debut} à ${troncon.fin})"
          >
            <g transform="translate(${pos.x}, ${pos.y})">
              <rect
                x="0"
                y="-16"
                width="${pos.largeur}"
                height="32"
                rx="16"
                fill="rgba(255, 255, 255, 0.96)"
                stroke="${troncon.couleurs.couleur}"
                stroke-width="2"
              />
              <circle cx="16" cy="0" r="10" fill="${troncon.couleurs.texte}" />
              <text x="16" y="3.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">${troncon.numero}</text>
              <text x="32" y="4" font-size="12.5" font-weight="700" fill="#191929">${echapperHtml(troncon.nom)}</text>
            </g>
          </a>
        </g>`;
    })
    .join('');

  conteneur.innerHTML = `
    <div class="route-hero-zone">
      <svg class="route-svg-hero" viewBox="${modele.viewBox}" role="img" aria-label="Route des cinq phases du processus INNOPIA : 20 étapes numérotées et 6 postes de contrôle en losange">
        ${rendreSvgRouteInterne(modele)}
        <g class="route-etiquettes-groupe">${etiquettesHtml}</g>
      </svg>

      <button
        type="button"
        class="bouton-icone route-hero-pause"
        data-action="pause-route"
        aria-pressed="false"
        aria-label="Mettre en pause l'animation de la route"
        title="Mettre en pause l'animation"
        data-infobulle="Mettre en pause"
        hidden
      >
        ${pictogrammeSvg('pause', { taille: 15 })}
      </button>
    </div>
  `;
}

/**
 * Rend la variante « complete » : cinq cartes de phase posées le long d'une
 * ligne de route continue (horizontale > 1024 px, verticale ≤ 1024 px), sans
 * deuxième route SVG redondante.
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle issu de `construireModeleRoute`.
 */
function rendreVarianteComplete(conteneur, modele) {
  const arretsHtml = modele.troncons
    .map((troncon) => {
      const etapesTroncon = modele.points.filter(
        (pt) => pt.phaseId === troncon.id
      );
      const nbEtapes = etapesTroncon.length;
      const numeroGrand = String(troncon.numero).padStart(2, '0');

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
              <h3 class="route-arret-nom">
                <span class="sr-seulement">Phase ${troncon.numero} : </span>${echapperHtml(troncon.nom)}
              </h3>
              <button
                type="button"
                class="route-arret-toggle"
                data-route-toggle="${troncon.id}"
                aria-expanded="false"
                aria-controls="route-arret-corps-${troncon.numero}"
              >
                <span class="route-arret-toggle-texte">Voir les ${nbEtapes} étapes</span>
                <span class="route-arret-toggle-chevron" aria-hidden="true">▾</span>
              </button>
            </div>

            <div id="route-arret-corps-${troncon.numero}" class="route-arret-corps">
              <p class="route-arret-resume">
                <strong>${nbEtapes} étapes</strong> (étapes ${troncon.debut} à ${troncon.fin})
              </p>
              <div class="route-arret-badge-ligne">
                ${infoControles}
              </div>

              <ul class="route-arret-etapes" aria-label="Numéros des étapes de la phase ${echapperHtml(troncon.nom)}">
                ${pastillesEtapes}
              </ul>

              <div class="route-arret-pied">
                <a class="route-arret-action" href="${troncon.href}"${ariaCourant}>
                  <span>Voir la phase</span>
                  <span class="route-arret-fleche" aria-hidden="true">→</span>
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

  // Dépliage / repliage individuel de chaque phase sur mobile (≤ 640 px)
  conteneur.querySelectorAll('[data-route-toggle]').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const arret = bouton.closest('.route-arret');
      if (!arret) return;
      const ouvert = bouton.getAttribute('aria-expanded') === 'true';
      definirOuvertureArretMobile(arret, !ouvert);
    });
  });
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
 * Surligne sur une route montée (variante `'hero'` ou `'complete'`) les étapes
 * portées par un rôle choisi, ou réinitialise l'affichage complet si `role`
 * est `null` ou si `numerosEtapes` est vide.
 *
 * @param {HTMLElement|null} conteneur Conteneur racine où la route est montée.
 * @param {Array<number>} [numerosEtapes=[]] Numéros d'étapes à allumer (1 à 24).
 * @param {object|null} [role=null] Rôle sélectionné (`{ id, libelle, couleur }`).
 */
export function surlignerEtapesRoute(
  conteneur,
  numerosEtapes = [],
  role = null
) {
  if (!conteneur) {
    return;
  }

  const ensemble = new Set(numerosEtapes.map(Number));
  const actif = Boolean(role) && ensemble.size > 0;
  conteneur.classList.toggle('route-filtree', actif);

  if (actif && role.couleur) {
    conteneur.style.setProperty('--couleur-role-actif', role.couleur);
  } else {
    conteneur.style.removeProperty('--couleur-role-actif');
  }

  // Points SVG (hero) et pastilles HTML (variante complète)
  conteneur.querySelectorAll('[data-etape]').forEach((element) => {
    const numero = Number(element.dataset.etape);
    const estSurlignee = actif && ensemble.has(numero);
    element.classList.toggle('est-surlignee', estSurlignee);
  });

  // Cartes de phase concernées (et ouverture automatique sur mobile si rôle actif)
  conteneur.querySelectorAll('.route-arret').forEach((carte) => {
    const aUneEtape = Array.from(carte.querySelectorAll('[data-etape]')).some(
      (el) => ensemble.has(Number(el.dataset.etape))
    );
    carte.classList.toggle('est-concernee', actif && aUneEtape);
    definirOuvertureArretMobile(carte, actif && aUneEtape);
  });

  // Bandeau discret de rappel au-dessus des cinq cartes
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
 * Rend la variante `'entree-phase'` : route horizontale compacte des 5 phases
 * en tête d'une page de phase, où la phase courante s'allume et reçoit le
 * marqueur GPS (animation unique < 5 s pilotée par `js/animations/phase.js`).
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle en mode `'horizontale'`.
 */
function rendreVarianteEntreePhase(conteneur, modele) {
  const tronconsHtml = modele.troncons
    .map(
      (troncon) => `
      <path
        class="route-entree-troncon${troncon.estActive ? ' est-phase-active' : ''}"
        data-phase="${troncon.numero}"
        d="${troncon.chemin}"
        fill="none"
        stroke="${troncon.couleurs.couleur}"
        stroke-width="${troncon.estActive ? 11 : 7}"
        stroke-linecap="round"
        stroke-linejoin="round"
        opacity="${troncon.estActive ? 1 : 0.45}"
      />`
    )
    .join('');

  const pointsHtml = modele.points
    .map((pt) => {
      if (pt.estPointDeControle) {
        const taille = 8;
        return `
          <g class="route-point-etape route-point-controle" data-etape="${pt.numero}">
            <title>Étape ${pt.numero} (Poste de contrôle) : ${echapperHtml(pt.intitule)}</title>
            <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="13" fill="none" stroke="var(--couleur-encre)" stroke-width="2.2" opacity="0" />
            <polygon
              points="${pt.x},${pt.y - taille} ${pt.x + taille},${pt.y} ${pt.x},${pt.y + taille} ${pt.x - taille},${pt.y}"
              fill="var(--couleur-orange-picto)"
              stroke="#FFFFFF"
              stroke-width="2"
            />
          </g>`;
      }
      return `
        <g class="route-point-etape" data-etape="${pt.numero}">
          <title>Étape ${pt.numero} : ${echapperHtml(pt.intitule)}</title>
          <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="11" fill="none" stroke="var(--couleur-encre)" stroke-width="2.2" opacity="0" />
          <circle cx="${pt.x}" cy="${pt.y}" r="4.8" fill="#FFFFFF" stroke="var(--phase-${pt.phaseNumero})" stroke-width="2.2" />
        </g>`;
    })
    .join('');

  const etiquettesHtml = modele.troncons
    .map(
      (troncon) => `
      <a
        href="${troncon.href}"
        class="route-entree-etiquette${troncon.estActive ? ' est-phase-active' : ''}"
        data-entree-etiquette="${troncon.numero}"
        aria-label="Phase ${troncon.numero} : ${echapperHtml(troncon.nom)}"
      >
        <g transform="translate(${troncon.ancre.x}, 148)">
          <rect
            x="-58"
            y="-14"
            width="116"
            height="28"
            rx="14"
            fill="${troncon.estActive ? troncon.couleurs.texte : '#FFFFFF'}"
            stroke="${troncon.couleurs.couleur}"
            stroke-width="${troncon.estActive ? 2.2 : 1.5}"
          />
          <text
            x="0"
            y="4.5"
            text-anchor="middle"
            font-size="12"
            font-weight="700"
            fill="${troncon.estActive ? '#FFFFFF' : '#191929'}"
          >${troncon.numero}. ${echapperHtml(troncon.nom)}</text>
        </g>
      </a>`
    )
    .join('');

  const mx = modele.marqueur.x;
  const my = modele.marqueur.y;

  conteneur.innerHTML = `
    <div class="route-entree-cadre">
      <svg class="route-entree-svg" viewBox="0 28 1160 150" role="img" aria-label="Route des cinq phases : vous êtes sur la phase sélectionnée">
        <path class="route-entree-chemin-global" d="${modele.cheminGlobal}" fill="none" stroke="var(--couleur-bordure-forte)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0.45" />
        <g>${tronconsHtml}</g>
        <g>${pointsHtml}</g>
        <g class="route-entree-marqueur" data-cible-x="${mx}" data-cible-y="${my}" transform="translate(${mx}, ${my})">
          <path d="M0 -4 C-8 -13 -11 -17 -11 -22 A11 11 0 1 1 11 -22 C11 -17 8 -13 0 -4 Z" fill="var(--couleur-encre)" stroke="#FFFFFF" stroke-width="2" />
          <circle cx="0" cy="-22" r="3.8" fill="#FFFFFF" />
        </g>
        <g>${etiquettesHtml}</g>
      </svg>
    </div>
  `;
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
    animer = true
  } = {}
) {
  if (!conteneur) {
    return null;
  }

  if (variante === 'hero') {
    const modeleHero = construireModeleRoute({ phaseActive, mode: 'hero' });
    rendreVarianteHero(conteneur, modeleHero);
    return animer ? animerRouteSvg(conteneur, { declencheurScroll: false }) : null;
  }

  const modeleHorizontal = construireModeleRoute({
    phaseActive,
    mode: 'horizontale'
  });

  if (variante === 'entree-phase') {
    rendreVarianteEntreePhase(conteneur, modeleHorizontal);
    return null;
  }

  rendreVarianteComplete(conteneur, modeleHorizontal);
  return null;
}
