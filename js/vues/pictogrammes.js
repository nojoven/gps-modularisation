/**
 * ============================================================================
 *  JEU DE PICTOGRAMMES SVG MAISON — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Pictogrammes au trait uniforme (stroke-width 1.85, extrémités arrondies) :
 *  un par phase (1 à 5), plus le losange de contrôle, le marqueur GPS,
 *  le rôle, l'alerte et l'aide.
 */

/** Tracés internes de chaque pictogramme dans un repère 24×24. */
const TRACES_PICTOGRAMMES = Object.freeze({
  // Phase 1 — Cadrer : boussole / cap
  'phase-1':
    '<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>',
  // Phase 2 — Concevoir : architecture en couches (blocs et modules)
  'phase-2':
    '<polygon points="12 3 21 7.5 12 12 3 7.5 12 3"/><polyline points="3 12 12 16.5 21 12"/><polyline points="3 16.5 12 21 21 16.5"/>',
  // Phase 3 — Identifier : dossier et repérage des ressources existantes
  'phase-3':
    '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/><circle cx="12.5" cy="13" r="2.5"/><line x1="14.3" y1="14.8" x2="16.5" y2="17"/>',
  // Phase 4 — Produire : fabrication et ajustement des ressources numériques
  'phase-4':
    '<rect x="3" y="4" width="18" height="12" rx="2"/><line x1="8" y1="20" x2="16" y2="20"/><line x1="12" y1="16" x2="12" y2="20"/><polyline points="9.5 10 11.2 11.7 14.8 8.3"/>',
  // Phase 5 — Intégrer : connexion et mise en exploitation
  'phase-5':
    '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/><circle cx="5" cy="12" r="2"/>',
  // Losange de poste de contrôle (logigramme officiel)
  controle:
    '<polygon points="12 3 21 12 12 21 3 12 12 3"/><polyline points="9 12 11 14 15.5 9.5"/>',
  // Marqueur GPS
  marqueur:
    '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  // Rôle / membre de l'équipe projet
  role:
    '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  // Alerte trafic / retard / point d'attention
  alerte:
    '<path d="M10.3 4.2L2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9.5" x2="12" y2="13.5"/><circle cx="12" cy="16.8" r="0.7" fill="currentColor"/>',
  // Aide / accompagnement
  aide:
    '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.5a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.3-2.6 3.8"/><circle cx="12" cy="17.2" r="0.7" fill="currentColor"/>'
});

/**
 * Renvoie le code HTML d'un pictogramme SVG maison au trait uniforme.
 *
 * @param {string} nom Identifiant du pictogramme (`phase-1`…`phase-5`, `controle`, `marqueur`, `role`, `alerte`, `aide`).
 * @param {object} [options={}] Dimensions et classe CSS optionnelles.
 * @param {number} [options.taille=20] Largeur et hauteur en pixels.
 * @param {string} [options.classe='picto'] Classe CSS ajoutée au `<svg>`.
 * @returns {string} Balise `<svg>…</svg>` décorative (`aria-hidden="true"`).
 */
export function pictogrammeSvg(nom, { taille = 20, classe = 'picto' } = {}) {
  const trace = TRACES_PICTOGRAMMES[nom] ?? TRACES_PICTOGRAMMES.marqueur;
  return `<svg class="${classe}" width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${trace}</svg>`;
}

/**
 * Renvoie l'identifiant de pictogramme correspondant à un numéro de phase (1 à 5).
 *
 * @param {number} numero Numéro de phase (1 à 5).
 * @returns {string} Clé de pictogramme (`phase-1` à `phase-5`).
 */
export function pictoDeLaPhase(numero) {
  return numero >= 1 && numero <= 5 ? `phase-${numero}` : 'marqueur';
}
