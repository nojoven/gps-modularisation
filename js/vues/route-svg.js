/**
 * ============================================================================
 *  RENDU SVG DES ROUTES GPS (HAUT D'ACCUEIL & ENTRÉE DE PHASE) — INNOPIA
 * ============================================================================
 *  Génère les deux variantes SVG du composant route :
 *  - `rendreVarianteHero` : route du haut de page d'accueil avec étiquettes
 *    reliées à leur tronçon et bouton pause discret ;
 *  - `rendreVarianteEntreePhase` : route horizontale d'entrée sur les cinq
 *    pages de phase.
 */

import { rendrePastilles } from './route-puces.js?v=9.26';
import { pictogrammeSvg } from './pictogrammes.js?v=9.26';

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
 * de la variante `'hero'`.
 */
const POSITIONS_ETIQUETTES_HERO = Object.freeze([
  { x: 119, y: 386, largeur: 122, attacheX: 148, attacheY: 371 },
  { x: 24, y: 224, largeur: 136, attacheX: 138, attacheY: 239 },
  { x: 364, y: 248, largeur: 132, attacheX: 364, attacheY: 246 },
  { x: 158, y: 112, largeur: 128, attacheX: 286, attacheY: 118 },
  { x: 298, y: 40, largeur: 128, attacheX: 426, attacheY: 44 }
]);

/**
 * Génère le SVG interne commun (tronçons colorés, 20 points, 6 losanges, marqueur GPS).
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
            <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="14.5" fill="none" stroke="var(--trait-role, var(--couleur-texte-secondaire))" stroke-width="2.5" opacity="0" />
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
          <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="12.5" fill="none" stroke="var(--trait-role, var(--couleur-texte-secondaire))" stroke-width="2.5" opacity="0" />
          <circle cx="${pt.x}" cy="${pt.y}" r="5.8" fill="#FFFFFF" stroke="${couleurPhase}" stroke-width="2.4" />
        </g>`;
    })
    .join('');

  const mx = modele.marqueur.x;
  const my = modele.marqueur.y;
  const marqueurHtml = `
    <g class="route-marqueur-gps" transform="translate(${mx}, ${my})">
      <title>${echapperHtml(modele.marqueur.libelle)}</title>
      <circle class="route-marqueur-onde" cx="0" cy="-18" r="14" fill="var(--couleur-indigo)" fill-opacity="0.18" />
      <path d="M0 -4 C-8.5 -13 -12 -18 -12 -23 A12 12 0 1 1 12 -23 C12 -18 8.5 -13 0 -4 Z" fill="var(--couleur-indigo)" stroke="#FFFFFF" stroke-width="2.2" />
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
 * Rend la variante « hero » posée directement sur le paysage de carte.
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle en mode `'hero'`.
 */
export function rendreVarianteHero(conteneur, modele) {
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
          <circle cx="${troncon.ancre.x}" cy="${troncon.ancre.y}" r="3.5" fill="${troncon.couleurs.couleur}" />
          <a
            href="${troncon.href}"
            class="route-etiquette-lien"
            aria-label="Phase ${troncon.numero} : ${echapperHtml(troncon.nom)} (étapes ${troncon.debut} à ${troncon.fin})"
          >
            <g transform="translate(${pos.x}, ${pos.y})">
              <rect class="route-cible" x="0" y="-35" width="${pos.largeur}" height="70" fill="transparent" />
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
              <circle cx="17" cy="0" r="12" fill="${troncon.couleurs.texte}" />
              <text x="17" y="5" text-anchor="middle" font-size="16" font-weight="700" fill="#FFFFFF">${troncon.numero}</text>
              <text x="34" y="5.5" font-size="16.5" font-weight="700" fill="#191929">${echapperHtml(troncon.nom)}</text>
            </g>
          </a>
        </g>`;
    })
    .join('');

  conteneur.innerHTML = `
    <div class="route-hero-zone">
      <svg class="route-svg-hero" viewBox="${modele.viewBox}" role="group">
        <title>Route des cinq phases du processus INNOPIA</title>
        <desc>20 étapes numérotées et 6 postes de contrôle en losange</desc>
        ${rendreSvgRouteInterne(modele)}
        <g class="route-etiquettes-groupe">${etiquettesHtml}</g>
      </svg>
      ${rendrePastilles(modele.troncons)}

      <button
        type="button"
        class="bouton-icone route-hero-pause"
        data-action="pause-route"
        aria-pressed="false"
        aria-label="Mettre en pause l'animation"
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
 * Rend la variante `'entree-phase'` en tête des cinq pages de phase.
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle en mode `'horizontale'`.
 */
export function rendreVarianteEntreePhase(conteneur, modele) {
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
            <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="13" fill="none" stroke="var(--trait-role, var(--couleur-texte-secondaire))" stroke-width="2.2" opacity="0" />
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
          <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="11" fill="none" stroke="var(--trait-role, var(--couleur-texte-secondaire))" stroke-width="2.2" opacity="0" />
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
        data-entree-etiquette="${troncon.numero}"${troncon.estActive ? ' aria-current="page"' : ''}
        aria-label="Phase ${troncon.numero} : ${echapperHtml(troncon.nom)}"
      >
        <g transform="translate(${troncon.ancre.x}, 148)">
          <rect class="route-cible" x="-74" y="-26" width="148" height="52" fill="transparent" />
          <rect
            x="-72"
            y="-17"
            width="144"
            height="34"
            rx="17"
            fill="${troncon.estActive ? troncon.couleurs.texte : '#FFFFFF'}"
            stroke="${troncon.couleurs.couleur}"
            stroke-width="${troncon.estActive ? 2.2 : 1.5}"
          />
          ${troncon.estActive ? '<circle cx="-61" cy="0" r="4" fill="#FFFFFF" />' : ''}
          <text
            x="0"
            y="6"
            text-anchor="middle"
            font-size="18.5"
            font-weight="700"
            fill="${troncon.estActive ? '#FFFFFF' : troncon.couleurs.texte}"
          >${troncon.numero}. ${echapperHtml(troncon.nom)}</text>
        </g>
      </a>`
    )
    .join('');

  const mx = modele.marqueur.x;
  const my = modele.marqueur.y;

  conteneur.innerHTML = `
    <div class="route-entree-cadre">
      <svg class="route-entree-svg" viewBox="0 28 1160 150" role="group">
        <title>Route des cinq phases</title>
        <desc>vous êtes sur la phase sélectionnée</desc>
        <path class="route-entree-chemin-global" d="${modele.cheminGlobal}" fill="none" stroke="var(--couleur-bordure-forte)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0.45" />
        <g>${tronconsHtml}</g>
        <g>${pointsHtml}</g>
        <g class="route-entree-marqueur" data-cible-x="${mx}" data-cible-y="${my}" transform="translate(${mx}, ${my})">
          <path d="M0 -4 C-8 -13 -11 -17 -11 -22 A11 11 0 1 1 11 -22 C11 -17 8 -13 0 -4 Z" fill="var(--couleur-indigo)" stroke="#FFFFFF" stroke-width="2" />
          <circle cx="0" cy="-22" r="3.8" fill="#FFFFFF" />
        </g>
        <g>${etiquettesHtml}</g>
      </svg>
      ${rendrePastilles(modele.troncons)}
    </div>
  `;
}
