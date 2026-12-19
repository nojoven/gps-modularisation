/**
 * ============================================================================
 *  ILLUSTRATIONS SVG MAISON — PAGE « LA MODULARISATION »
 * ============================================================================
 *  Dessins vectoriels originaux au trait uniforme (stroke-width 1.75–1.9,
 *  extrémités arrondies) dans la palette INNOPIA :
 *  - carte GPS miniature d'en-tête pour la « Fiche de route » ;
 *  - schéma d'ouverture « Comprendre en une animation » ;
 *  - cinq vignettes de phase pour enrichir les cartes de la route ;
 *  - « Carte de formation » et « Carte de parcours » de « Votre mission ».
 *  L'orange (var(--couleur-orange-picto)) reste strictement réservé aux postes de contrôle.
 */

/**
 * Carte topographique miniature de la « Fiche de route » (entrée de page).
 * Départ indigo, poste de contrôle en losange orange, arrivée verte.
 *
 * @returns {string} Balisage SVG décoratif.
 */
export function illustrationEntreeRouteSvg() {
  return `
    <svg viewBox="0 0 380 124" class="fiche-route-carte-svg" aria-hidden="true" focusable="false">
      <rect width="380" height="124" fill="#F4F5FB" />
      <g fill="none" stroke="var(--phase-1)" stroke-opacity="0.14" stroke-width="1.2">
        <path d="M-10 98 C65 68 135 112 215 80 C285 52 330 74 395 44" />
        <path d="M-10 66 C70 38 145 78 225 48 C295 22 335 42 395 16" />
        <ellipse cx="322" cy="24" rx="54" ry="30" />
        <ellipse cx="64" cy="108" rx="64" ry="32" />
      </g>
      <!-- Tracé d'itinéraire continu passant par un poste de contrôle en losange -->
      <path d="M58 76 C104 76 116 42 162 46 C206 50 220 82 264 70 C294 62 304 44 324 44" fill="none" stroke="#C7C7DA" stroke-width="6" stroke-linecap="round" />
      <path d="M58 76 C104 76 116 42 162 46 C206 50 220 82 264 70 C294 62 304 44 324 44" fill="none" stroke="var(--phase-1)" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round" />
      <!-- Points d'étape intermédiaires -->
      <circle cx="118" cy="54" r="4.5" fill="#FFFFFF" stroke="var(--phase-2)" stroke-width="2" />
      <circle cx="246" cy="73" r="4.5" fill="#FFFFFF" stroke="var(--phase-4)" stroke-width="2" />
      <!-- Poste de contrôle en losange orange -->
      <polygon points="186,44 196,54 186,64 176,54" fill="var(--couleur-orange-picto)" stroke="#FFFFFF" stroke-width="2" />
      <!-- Marqueur Départ (indigo) -->
      <g transform="translate(58, 76)">
        <path d="M0 0 C-9 -10 -12 -16 -12 -22 A12 12 0 1 1 12 -22 C12 -16 9 -10 0 0 Z" fill="var(--phase-1)" stroke="#FFFFFF" stroke-width="2" />
        <circle cx="0" cy="-22" r="4.2" fill="#FFFFFF" />
      </g>
      <!-- Marqueur Arrivée (vert phase 5) -->
      <g transform="translate(324, 44)">
        <path d="M0 0 C-9 -10 -12 -16 -12 -22 A12 12 0 1 1 12 -22 C12 -16 9 -10 0 0 Z" fill="var(--phase-5)" stroke="#FFFFFF" stroke-width="2" />
        <polyline points="-4 -22 -1 -19 4.5 -24.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </svg>
  `;
}

/**
 * Illustration d'ouverture de « Comprendre en une animation » :
 * une même formation, trois itinéraires différenciés vers la même certification.
 *
 * @returns {string} Balisage SVG décoratif.
 */
export function illustrationParcoursHeroSvg() {
  return `
    <svg viewBox="0 0 460 258" class="schema-svg parcours-hero-svg" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="460" height="258" rx="16" fill="#FFFFFF" />
      <g fill="none" stroke="var(--phase-1)" stroke-opacity="0.08" stroke-width="1.2">
        <line x1="20" y1="54" x2="440" y2="54" />
        <line x1="20" y1="110" x2="440" y2="110" />
        <line x1="20" y1="166" x2="440" y2="166" />
      </g>
      <!-- Nœud Formation -->
      <rect x="20" y="72" width="96" height="84" rx="12" fill="var(--phase-1-fond)" stroke="var(--phase-1)" stroke-width="1.9" />
      <rect x="34" y="92" width="28" height="10" rx="3" fill="var(--phase-1)" />
      <rect x="68" y="92" width="34" height="10" rx="3" fill="var(--phase-2)" />
      <rect x="34" y="108" width="40" height="10" rx="3" fill="var(--phase-3)" />
      <rect x="78" y="108" width="24" height="10" rx="3" fill="var(--phase-4)" />
      <text x="68" y="141" text-anchor="middle" font-size="16.5" font-weight="700" fill="var(--phase-1-texte)">Formation</text>

      <!-- Trois parcours différenciés qui convergent -->
      <path d="M116 96 C158 96 164 46 210 46 L296 46 C322 46 330 92 350 98" fill="none" stroke="var(--itineraire-1)" stroke-width="3.5" stroke-linecap="round" />
      <path d="M116 110 L350 110" fill="none" stroke="var(--itineraire-2)" stroke-width="3.5" stroke-linecap="round" />
      <path d="M116 124 C158 124 164 174 210 174 L296 174 C322 174 330 128 350 122" fill="none" stroke="var(--itineraire-3)" stroke-width="3.5" stroke-linecap="round" />

      <circle cx="160" cy="72" r="6" fill="var(--itineraire-1)" />
      <rect x="154" y="104" width="12" height="12" fill="var(--itineraire-2)" />
      <polygon points="160,141 167,154 153,154" fill="var(--itineraire-3)" />

      <!-- Jalons Parcours 1 (contournement acquis + renforcement) -->
      <circle cx="198" cy="46" r="10" fill="var(--couleur-surface)" stroke="var(--couleur-bordure-forte)" stroke-width="1.6" stroke-dasharray="3 2" />
      <circle cx="242" cy="46" r="10" fill="var(--couleur-erreur-fond)" stroke="var(--couleur-erreur-texte)" stroke-width="1.9" />
      <polyline points="239 48 242 44 245 48" fill="none" stroke="var(--couleur-erreur-texte)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="286" cy="46" r="10" fill="var(--couleur-surface)" stroke="var(--itineraire-1)" stroke-width="1.9" />

      <!-- Jalons Parcours 2 (acquis + modules à suivre) -->
      <circle cx="198" cy="110" r="10" fill="var(--couleur-succes-fond)" stroke="var(--couleur-succes-texte)" stroke-width="1.9" />
      <polyline points="194 110 197 113 202 107" fill="none" stroke="var(--couleur-succes-texte)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="242" cy="110" r="10" fill="var(--couleur-surface)" stroke="var(--itineraire-2)" stroke-width="1.9" />
      <circle cx="286" cy="110" r="10" fill="var(--couleur-surface)" stroke="var(--couleur-bordure-forte)" stroke-width="1.6" stroke-dasharray="3 2" />

      <!-- Jalons Parcours 3 (plusieurs acquis validés + modules ciblés) -->
      <circle cx="198" cy="174" r="10" fill="var(--couleur-surface)" stroke="var(--couleur-bordure-forte)" stroke-width="1.6" stroke-dasharray="3 2" />
      <circle cx="242" cy="174" r="10" fill="var(--couleur-surface)" stroke="var(--couleur-bordure-forte)" stroke-width="1.6" stroke-dasharray="3 2" />
      <circle cx="286" cy="174" r="10" fill="var(--couleur-erreur-fond)" stroke="var(--couleur-erreur-texte)" stroke-width="1.9" />

      <!-- Nœud Certification unique -->
      <rect x="339" y="58" width="112" height="118" rx="14" fill="var(--couleur-succes-fond)" stroke="var(--couleur-succes-texte)" stroke-width="2" />
      <circle cx="395" cy="86" r="13" fill="var(--couleur-succes-texte)" />
      <polyline points="389 86 393 90 401 81" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
      <text x="395" y="126" text-anchor="middle" font-size="16.5" font-weight="700" fill="var(--couleur-succes-texte)">Même</text>
      <text x="395" y="154" text-anchor="middle" font-size="16.5" font-weight="700" fill="var(--couleur-succes-texte)">certification</text>
    </svg>
  `;
}

/**
 * Petit dessin SVG maison propre à chacune des cinq phases de la route.
 *
 * @param {string} idPhase Identifiant (`cadrer`, `concevoir`, `identifier`, `produire`, `integrer`).
 * @returns {string} Balisage SVG compact (`viewBox="0 0 220 76"`).
 */
export function illustrationPhaseSvg(idPhase) {
  const contenus = {
    cadrer: `
      <rect width="220" height="76" rx="10" fill="var(--phase-1-fond)" />
      <circle cx="52" cy="38" r="19" fill="#FFFFFF" stroke="var(--phase-1)" stroke-width="1.8" />
      <polygon points="59,31 54,41 45,45 50,35" fill="var(--phase-1)" />
      <line x1="84" y1="38" x2="108" y2="38" stroke="var(--phase-1)" stroke-width="1.8" stroke-dasharray="4 3" />
      <rect x="112" y="18" width="44" height="40" rx="7" fill="#FFFFFF" stroke="var(--phase-1)" stroke-width="1.8" />
      <line x1="121" y1="30" x2="147" y2="30" stroke="var(--phase-1-texte)" stroke-width="1.8" />
      <line x1="121" y1="39" x2="143" y2="39" stroke="#C7C7DA" stroke-width="1.8" />
      <line x1="121" y1="48" x2="138" y2="48" stroke="#C7C7DA" stroke-width="1.8" />
      <circle cx="178" cy="28" r="7" fill="#FFFFFF" stroke="var(--phase-1)" stroke-width="1.8" />
      <circle cx="196" cy="40" r="7" fill="#FFFFFF" stroke="var(--phase-1-texte)" stroke-width="1.8" />
      <circle cx="178" cy="52" r="7" fill="#FFFFFF" stroke="var(--phase-1)" stroke-width="1.8" />
    `,
    concevoir: `
      <rect width="220" height="76" rx="10" fill="var(--phase-2-fond)" />
      <rect x="18" y="24" width="46" height="28" rx="7" fill="#FFFFFF" stroke="var(--phase-2)" stroke-width="1.8" />
      <line x1="27" y1="38" x2="55" y2="38" stroke="var(--phase-2-texte)" stroke-width="2" />
      <path d="M64 38 L86 24 M64 38 L86 52" fill="none" stroke="var(--phase-2)" stroke-width="1.8" />
      <rect x="86" y="14" width="44" height="20" rx="5" fill="#FFFFFF" stroke="var(--phase-2)" stroke-width="1.8" />
      <rect x="86" y="42" width="44" height="20" rx="5" fill="#FFFFFF" stroke="var(--phase-2)" stroke-width="1.8" />
      <path d="M130 24 L154 24 M130 52 L154 52 M154 24 L154 52 L178 38" fill="none" stroke="var(--phase-2)" stroke-width="1.8" />
      <polygon points="188,26 200,38 188,50 176,38" fill="var(--couleur-orange-picto)" stroke="#FFFFFF" stroke-width="1.8" />
    `,
    identifier: `
      <rect width="220" height="76" rx="10" fill="var(--phase-3-fond)" />
      <path d="M26 24a5 5 0 0 1 5-5h18l6 6h30a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H31a5 5 0 0 1-5-5V24z" fill="#FFFFFF" stroke="var(--phase-3)" stroke-width="1.8" />
      <circle cx="58" cy="40" r="9" fill="var(--phase-3-fond)" stroke="var(--phase-3-texte)" stroke-width="1.8" />
      <line x1="65" y1="47" x2="72" y2="54" stroke="var(--phase-3-texte)" stroke-width="2" />
      <line x1="94" y1="38" x2="114" y2="38" stroke="var(--phase-3)" stroke-width="1.8" stroke-dasharray="4 3" />
      <rect x="118" y="17" width="38" height="17" rx="5" fill="#FFFFFF" stroke="var(--phase-5)" stroke-width="1.8" />
      <polyline points="131 25 135 29 143 22" fill="none" stroke="var(--phase-5-texte)" stroke-width="1.8" />
      <rect x="118" y="42" width="38" height="17" rx="5" fill="#FFFFFF" stroke="var(--phase-3)" stroke-width="1.8" stroke-dasharray="4 3" />
      <polygon points="186,26 198,38 186,50 174,38" fill="var(--couleur-orange-picto)" stroke="#FFFFFF" stroke-width="1.8" />
    `,
    produire: `
      <rect width="220" height="76" rx="10" fill="var(--phase-4-fond)" />
      <rect x="22" y="15" width="66" height="40" rx="7" fill="#FFFFFF" stroke="var(--phase-4)" stroke-width="1.8" />
      <line x1="38" y1="62" x2="72" y2="62" stroke="var(--phase-4-texte)" stroke-width="2" />
      <line x1="55" y1="55" x2="55" y2="62" stroke="var(--phase-4-texte)" stroke-width="2" />
      <polygon points="48,28 63,35 48,42" fill="var(--phase-4)" />
      <path d="M96 35 L118 35" stroke="var(--phase-4)" stroke-width="1.8" />
      <circle cx="136" cy="35" r="14" fill="#FFFFFF" stroke="var(--phase-4)" stroke-width="1.8" />
      <polyline points="130 35 134 39 142 31" fill="none" stroke="var(--phase-4-texte)" stroke-width="2" />
      <path d="M152 35 L172 35" stroke="var(--phase-4)" stroke-width="1.8" />
      <polygon points="186,23 198,35 186,47 174,35" fill="var(--couleur-orange-picto)" stroke="#FFFFFF" stroke-width="1.8" />
    `,
    integrer: `
      <rect width="220" height="76" rx="10" fill="var(--phase-5-fond)" />
      <rect x="22" y="20" width="36" height="16" rx="4" fill="#FFFFFF" stroke="var(--phase-5)" stroke-width="1.8" />
      <rect x="22" y="42" width="36" height="16" rx="4" fill="#FFFFFF" stroke="var(--phase-2)" stroke-width="1.8" />
      <path d="M62 28 L86 38 M62 50 L86 38" fill="none" stroke="var(--phase-5)" stroke-width="1.8" />
      <rect x="88" y="18" width="52" height="40" rx="8" fill="#FFFFFF" stroke="var(--phase-5-texte)" stroke-width="1.9" />
      <polyline points="104 38 111 45 124 31" fill="none" stroke="var(--phase-5-texte)" stroke-width="2.2" />
      <line x1="142" y1="38" x2="164" y2="38" stroke="var(--phase-5)" stroke-width="1.8" />
      <polygon points="178,26 190,38 178,50 166,38" fill="var(--couleur-orange-picto)" stroke="#FFFFFF" stroke-width="1.8" />
      <circle cx="204" cy="38" r="6" fill="var(--phase-5-texte)" />
    `
  };
  const trace = contenus[idPhase] ?? contenus.cadrer;
  return `<svg viewBox="0 0 220 76" class="route-arret-visuel-svg" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${trace}</svg>`;
}

/**
 * Visuel SVG maison « Carte de formation » (section « Votre mission ») :
 * formation découpée en blocs et modules reliés.
 *
 * @returns {string} Balisage SVG décoratif.
 */
export function illustrationCarteFormationSvg() {
  return `
    <svg viewBox="0 0 280 184" class="mission-visuel-svg" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <rect width="280" height="184" rx="12" fill="#F8F8FC" />
      <!-- Bloc 1 -->
      <rect x="16" y="6" width="118" height="172" rx="10" fill="var(--phase-1-fond)" stroke="var(--phase-1)" stroke-width="1.7" />
      <text x="75" y="33" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--phase-1-texte)">Bloc 1</text>
      <rect x="22" y="43" width="106" height="34" rx="6" fill="var(--phase-2-fond)" stroke="var(--phase-2)" stroke-width="1.6" />
      <text x="75" y="66" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--schema-module)">Module M1</text>
      <line x1="75" y1="77" x2="75" y2="87" stroke="var(--phase-2)" stroke-width="1.6" />
      <rect x="22" y="87" width="106" height="34" rx="6" fill="var(--phase-2-fond)" stroke="var(--phase-2)" stroke-width="1.6" />
      <text x="75" y="110" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--schema-module)">Module M2</text>
      <line x1="75" y1="121" x2="75" y2="131" stroke="var(--phase-2)" stroke-width="1.6" />
      <rect x="22" y="131" width="106" height="34" rx="6" fill="var(--phase-2-fond)" stroke="var(--phase-2)" stroke-width="1.6" />
      <text x="75" y="154" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--schema-module)">Module M3</text>

      <!-- Lien inter-blocs -->
      <line x1="134" y1="92" x2="146" y2="92" stroke="var(--phase-2)" stroke-width="2" />

      <!-- Bloc 2 -->
      <rect x="146" y="6" width="118" height="172" rx="10" fill="var(--phase-1-fond)" stroke="var(--phase-1)" stroke-width="1.7" />
      <text x="205" y="33" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--phase-1-texte)">Bloc 2</text>
      <rect x="152" y="43" width="106" height="34" rx="6" fill="var(--phase-2-fond)" stroke="var(--phase-2)" stroke-width="1.6" />
      <text x="205" y="66" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--schema-module)">Module M4</text>
      <line x1="205" y1="77" x2="205" y2="87" stroke="var(--phase-2)" stroke-width="1.6" />
      <rect x="152" y="87" width="106" height="34" rx="6" fill="var(--phase-2-fond)" stroke="var(--phase-2)" stroke-width="1.6" />
      <text x="205" y="110" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--schema-module)">Module M5</text>
      <line x1="205" y1="121" x2="205" y2="131" stroke="var(--phase-2)" stroke-width="1.6" />
      <rect x="152" y="131" width="106" height="34" rx="6" fill="var(--phase-2-fond)" stroke="var(--phase-2)" stroke-width="1.6" />
      <text x="205" y="154" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--schema-module)">Module M6</text>
    </svg>
  `;
}

/**
 * Visuel SVG maison « Carte de parcours » (section « Votre mission ») :
 * itinéraires différents convergeant vers la même certification.
 *
 * @returns {string} Balisage SVG décoratif.
 */
export function illustrationCarteParcoursSvg() {
  return `
    <svg viewBox="0 0 280 154" class="mission-visuel-svg" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <rect width="280" height="154" rx="12" fill="#F8F8FC" />
      <!-- Trois lignes d'itinéraire convergeant -->
      <path d="M28 40 L108 40 C142 40 162 66 210 74" fill="none" stroke="var(--itineraire-1)" stroke-width="2.6" />
      <path d="M28 77 L210 77" fill="none" stroke="var(--itineraire-2)" stroke-width="2.6" />
      <path d="M28 114 L108 114 C142 114 162 88 210 80" fill="none" stroke="var(--itineraire-3)" stroke-width="2.6" />
      <!-- Stations de départ -->
      <circle cx="28" cy="40" r="6" fill="var(--itineraire-1)" />
      <rect x="22" y="71" width="12" height="12" fill="var(--itineraire-2)" />
      <polygon points="28,106 35,119 21,119" fill="var(--itineraire-3)" />
      <!-- Stations intermédiaires (modules suivis / contournés) -->
      <circle cx="80" cy="40" r="6.5" fill="var(--couleur-surface)" stroke="var(--couleur-bordure-forte)" stroke-width="1.8" stroke-dasharray="3 2" />
      <circle cx="128" cy="48" r="6.5" fill="#FFFFFF" stroke="var(--itineraire-1)" stroke-width="2" />
      <circle cx="88" cy="77" r="6.5" fill="#FFFFFF" stroke="var(--itineraire-2)" stroke-width="2" />
      <circle cx="146" cy="77" r="6.5" fill="var(--couleur-succes-fond)" stroke="var(--couleur-succes-texte)" stroke-width="2" />
      <circle cx="80" cy="114" r="6.5" fill="var(--couleur-surface)" stroke="var(--couleur-bordure-forte)" stroke-width="1.8" stroke-dasharray="3 2" />
      <circle cx="128" cy="106" r="6.5" fill="#FFFFFF" stroke="var(--itineraire-3)" stroke-width="2" />
      <!-- Arrivée certification commune -->
      <circle cx="228" cy="77" r="22" fill="var(--couleur-succes-fond)" stroke="var(--couleur-succes-texte)" stroke-width="2.2" />
      <circle cx="228" cy="77" r="13" fill="var(--couleur-succes-texte)" />
      <polyline points="222 77 226 81 234 72" fill="none" stroke="#FFFFFF" stroke-width="2.2" />
      <text x="222" y="127" text-anchor="middle" font-size="18.5" font-weight="700" fill="var(--couleur-succes-texte)">Certification</text>
    </svg>
  `;
}
