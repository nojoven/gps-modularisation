/**
 * ============================================================================
 *  JEU DE PICTOGRAMMES SVG MAISON — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Pictogrammes au trait uniforme (stroke-width 1.85, extrémités arrondies) :
 *  un par phase (1 à 5), losange de contrôle, marqueur GPS, rôle, alerte,
 *  aide, notions clés de l'accueil et commandes d'interface.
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
    '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.5a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.3-2.6 3.8"/><circle cx="12" cy="17.2" r="0.7" fill="currentColor"/>',
  // Centre de formation / campus
  centre:
    '<path d="M4 20h16"/><path d="M6 20V8l6-4 6 4v12"/><path d="M10 20v-5h4v5"/><line x1="9.5" y1="10.5" x2="9.5" y2="10.6"/><line x1="14.5" y1="10.5" x2="14.5" y2="10.6"/>',
  // Ce que ce n'est pas (précision factuelle, neutre)
  non:
    '<circle cx="12" cy="12" r="9"/><line x1="7.5" y1="7.5" x2="16.5" y2="16.5"/>',
  // Validation humaine / décision pédagogique
  humain:
    '<path d="M12 3l7 3v5c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V6l7-3z"/><polyline points="9 12.2 11.2 14.4 15.5 9.8"/>',
  // Support / guide documentaire
  guide:
    '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',
  // Commandes d'animation et de navigation
  animations:
    '<path d="M3 12c2.5-4 5.5-4 8 0s5.5 4 8 0"/><path d="M3 7c2.5-3 5.5-3 8 0"/><path d="M11 17c2.5 3 5.5 3 8 0"/>',
  'animations-reduites':
    '<path d="M3 12c2.5-4 5.5-4 8 0s5.5 4 8 0" opacity="0.4"/><line x1="4" y1="4" x2="20" y2="20"/>',
  pause:
    '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  lecture:
    '<polygon points="7 5 19 12 7 19 7 5"/>',
  rejouer:
    '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/>',
  passer:
    '<polygon points="5 5 14 12 5 19 5 5"/><line x1="18" y1="5" x2="18" y2="19"/>',
  menu:
    '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
  fermer:
    '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>'
});

/**
 * Renvoie le code HTML d'un pictogramme SVG maison au trait uniforme.
 *
 * @param {string} nom Identifiant du pictogramme.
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

/**
 * Rend une barre discrète et homogène de trois commandes d'animation
 * (pause/reprendre, rejouer, passer) avec infobulles et noms accessibles.
 *
 * @param {string} nomSection Libellé court pour l'accessibilité (ex. `"la frise historique"`).
 * @param {string} [classeSupplementaire=''] Classe CSS additionnelle.
 * @returns {string} Fragment HTML de la barre de commandes.
 */
export function barreCommandesAnimation(nomSection, classeSupplementaire = '') {
  const libelle = String(nomSection).replaceAll('"', '&quot;');
  const classe = classeSupplementaire ? ` ${classeSupplementaire}` : '';
  return `
    <div class="controles-animation${classe}" role="group" aria-label="Commandes de l'animation de ${libelle}" hidden>
      <button
        type="button"
        class="bouton-icone bouton-icone-discret"
        data-controle-anim="pause"
        aria-label="Mettre en pause l'animation de ${libelle}"
        title="Mettre en pause l'animation"
        data-infobulle="Mettre en pause"
      >
        ${pictogrammeSvg('pause', { taille: 15 })}
      </button>
      <button
        type="button"
        class="bouton-icone bouton-icone-discret"
        data-controle-anim="rejouer"
        aria-label="Rejouer l'animation de ${libelle}"
        title="Rejouer l'animation"
        data-infobulle="Rejouer"
      >
        ${pictogrammeSvg('rejouer', { taille: 15 })}
      </button>
      <button
        type="button"
        class="bouton-icone bouton-icone-discret"
        data-controle-anim="passer"
        aria-label="Passer l'animation de ${libelle}"
        title="Passer l'animation"
        data-infobulle="Passer"
      >
        ${pictogrammeSvg('passer', { taille: 15 })}
      </button>
    </div>
  `;
}
