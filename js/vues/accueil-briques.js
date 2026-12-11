/**
 * ============================================================================
 *  VUE ACCUEIL — ONGLET 1 : LES BRIQUES MODULAIRES
 * ============================================================================
 *  Rend le schéma SVG de la décomposition d'une formation monobloc en briques
 *  génériques assemblées en trois parcours vers la même certification.
 */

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
 * Dessine une brique générique SVG à deux tenons (sans marque ni logo) dans
 * un groupe positionné autour de `(0, 0)`.
 *
 * @param {object} config Paramètres de la brique.
 * @returns {string} Fragment SVG de la brique.
 */
function briqueSvg({
  etiquette,
  couleur,
  couleurTexte = '#FFFFFF',
  largeur = 92,
  pointille = false
}) {
  const remplissage = pointille ? '#F8F8FC' : couleur;
  const contour = pointille ? '#94A3B8' : couleur;
  const texteFill = pointille ? '#626274' : couleurTexte;
  const tirets = pointille ? ' stroke-dasharray="4 3"' : '';
  const tenon1 = Math.round(largeur * 0.24);
  const tenon2 = Math.round(largeur * 0.62);

  return `
    <rect x="${tenon1}" y="-7" width="16" height="7" rx="2" fill="${remplissage}" stroke="${contour}" stroke-width="1.5"${tirets} />
    <rect x="${tenon2}" y="-7" width="16" height="7" rx="2" fill="${remplissage}" stroke="${contour}" stroke-width="1.5"${tirets} />
    <rect x="0" y="0" width="${largeur}" height="32" rx="6" fill="${remplissage}" stroke="${contour}" stroke-width="1.8"${tirets} />
    <text x="${largeur / 2}" y="20.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="${texteFill}">${echapperHtml(etiquette)}</text>
  `;
}

/**
 * Contenu de l'onglet 1 : briques génériques (monobloc → briques → 3 parcours).
 *
 * @returns {string} HTML du panneau 1.
 */
export function rendrePanneauBriques() {
  const briques = [
    { etiquette: 'Brique A', couleur: '#4F46E5', x: 256, y: 58 },
    { etiquette: 'Brique B', couleur: '#0D9488', x: 362, y: 58 },
    { etiquette: 'Brique C', couleur: '#0284C7', x: 256, y: 118 },
    { etiquette: 'Brique D', couleur: '#9333EA', x: 362, y: 118 },
    { etiquette: 'Brique E', couleur: '#16A34A', x: 256, y: 178 },
    { etiquette: 'Brique F', couleur: '#3730A3', x: 362, y: 178 }
  ];

  const briquesEclateesSvg = briques
    .map(
      (brique, i) => `
      <g transform="translate(${brique.x}, ${brique.y})">
        <g class="lego-brique" data-brique="${i}">
          ${briqueSvg({ etiquette: brique.etiquette, couleur: brique.couleur })}
        </g>
      </g>`
    )
    .join('');

  return `
    <div
      id="panneau-briques"
      class="onglets-panneau"
      role="tabpanel"
      aria-labelledby="onglet-briques"
      tabindex="0"
      data-anim-onglet="lego"
    >
      <h3 class="onglet-panneau-titre">D'une formation monobloc à des briques assemblables</h3>
      <p class="onglet-panneau-intro">
        Une formation conçue d'un seul tenant se décompose en briques autonomes :
        selon les acquis de chacun, des parcours différents assemblent les briques
        nécessaires pour atteindre la <strong>même certification</strong>.
      </p>

      <figure class="schema-cadre">
        <svg
          viewBox="0 0 960 270"
          role="img"
          aria-label="Vue éclatée : une formation monobloc se décompose en six briques génériques A à F, puis trois parcours différents assemblent des combinaisons adaptées vers la même certification"
          class="schema-svg"
        >
          <text x="98" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#626274">1. FORMATION MONOBLOC</text>
          <text x="355" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#626274">2. BRIQUES MODULAIRES</text>
          <text x="658" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#626274">3. TROIS PARCOURS ADAPTÉS</text>
          <text x="886" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#166534">MÊME DIPLÔME</text>

          <g class="lego-monobloc" transform="translate(24, 52)">
            <rect x="0" y="0" width="148" height="162" rx="12" fill="#EFEFFE" stroke="#4F46E5" stroke-width="2" />
            <line x1="18" y1="54" x2="130" y2="54" stroke="#C7C7DA" stroke-width="1.5" stroke-dasharray="4 4" />
            <line x1="18" y1="108" x2="130" y2="108" stroke="#C7C7DA" stroke-width="1.5" stroke-dasharray="4 4" />
            <text x="74" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#191929">Programme</text>
            <text x="74" y="84" text-anchor="middle" font-size="13" font-weight="700" fill="#191929">unique</text>
            <text x="74" y="138" text-anchor="middle" font-size="12" fill="#626274">pour tout le groupe</text>
          </g>

          <g class="lego-fleche" stroke="#4F46E5" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <line x1="188" y1="133" x2="236" y2="133" />
            <polyline points="228 126 236 133 228 140" />
          </g>

          ${briquesEclateesSvg}

          <g class="lego-fleche" stroke="#4F46E5" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <line x1="472" y1="133" x2="516" y2="133" />
            <polyline points="508 126 516 133 508 140" />
          </g>

          <g transform="translate(534, 46)">
            <g class="lego-parcours" data-parcours="1">
              <text x="0" y="14" font-size="11.5" font-weight="700" fill="#191929">Parcours 1 · complet</text>
              <g transform="translate(0, 24)">${briqueSvg({ etiquette: 'A', couleur: '#4F46E5', largeur: 38 })}</g>
              <g transform="translate(42, 24)">${briqueSvg({ etiquette: 'B', couleur: '#0D9488', largeur: 38 })}</g>
              <g transform="translate(84, 24)">${briqueSvg({ etiquette: 'C', couleur: '#0284C7', largeur: 38 })}</g>
              <g transform="translate(126, 24)">${briqueSvg({ etiquette: 'D', couleur: '#9333EA', largeur: 38 })}</g>
              <g transform="translate(168, 24)">${briqueSvg({ etiquette: 'E', couleur: '#16A34A', largeur: 38 })}</g>
              <g transform="translate(210, 24)">${briqueSvg({ etiquette: 'F', couleur: '#3730A3', largeur: 38 })}</g>
            </g>
          </g>

          <g transform="translate(534, 114)">
            <g class="lego-parcours" data-parcours="2">
              <text x="0" y="14" font-size="11.5" font-weight="700" fill="#191929">Parcours 2 · acquis en A et B</text>
              <g transform="translate(0, 24)">${briqueSvg({ etiquette: 'A', couleur: '#4F46E5', largeur: 38, pointille: true })}</g>
              <g transform="translate(42, 24)">${briqueSvg({ etiquette: 'B', couleur: '#0D9488', largeur: 38, pointille: true })}</g>
              <g transform="translate(84, 24)">${briqueSvg({ etiquette: 'C', couleur: '#0284C7', largeur: 38 })}</g>
              <g transform="translate(126, 24)">${briqueSvg({ etiquette: 'D', couleur: '#9333EA', largeur: 38 })}</g>
              <g transform="translate(168, 24)">${briqueSvg({ etiquette: 'E', couleur: '#16A34A', largeur: 38 })}</g>
              <g transform="translate(210, 24)">${briqueSvg({ etiquette: 'F', couleur: '#3730A3', largeur: 38 })}</g>
            </g>
          </g>

          <g transform="translate(534, 182)">
            <g class="lego-parcours" data-parcours="3">
              <text x="0" y="14" font-size="11.5" font-weight="700" fill="#191929">Parcours 3 · acquis en C, enrichi</text>
              <g transform="translate(0, 24)">${briqueSvg({ etiquette: 'A', couleur: '#4F46E5', largeur: 38 })}</g>
              <g transform="translate(42, 24)">${briqueSvg({ etiquette: 'B', couleur: '#0D9488', largeur: 38 })}</g>
              <g transform="translate(84, 24)">${briqueSvg({ etiquette: 'C', couleur: '#0284C7', largeur: 38, pointille: true })}</g>
              <g transform="translate(126, 24)">${briqueSvg({ etiquette: 'D', couleur: '#9333EA', largeur: 38 })}</g>
              <g transform="translate(168, 24)">${briqueSvg({ etiquette: 'E', couleur: '#16A34A', largeur: 38 })}</g>
              <g transform="translate(210, 24)">${briqueSvg({ etiquette: '+', couleur: '#3730A3', largeur: 38 })}</g>
            </g>
          </g>

          <g stroke="#16A34A" stroke-width="2" fill="none">
            <path d="M788 86 C810 86 808 134 830 134" />
            <path d="M788 154 C810 154 808 134 830 134" />
            <path d="M788 222 C810 222 808 134 830 134" />
          </g>

          <g class="lego-certification" transform="translate(832, 92)">
            <rect x="0" y="0" width="110" height="84" rx="14" fill="#EDFDF3" stroke="#16A34A" stroke-width="2.2" />
            <circle cx="55" cy="28" r="14" fill="#166534" />
            <polyline points="49 28 53 32 62 23" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
            <text x="55" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Même</text>
            <text x="55" y="73" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">certification</text>
          </g>
        </svg>
        <figcaption class="schema-legende">
          Les briques en pointillé représentent des acquis déjà reconnus ; les briques pleines, ce qui est travaillé. Tous les parcours mènent à la même certification.
        </figcaption>
      </figure>
    </div>
  `;
}
