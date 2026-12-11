/**
 * ============================================================================
 *  VUE ACCUEIL — SECTION 4 : COMPRENDRE LA MODULARISATION (3 ONGLETS)
 * ============================================================================
 *  Réunit en une seule section à trois onglets accessibles (`role="tablist"`,
 *  navigation clavier flèches / Début / Fin, titres toujours visibles, aucun
 *  carrousel) les trois clés visuelles de la modularisation :
 *  1. Les briques modulaires (monobloc → briques → 3 parcours vers la même
 *     certification) ;
 *  2. La rotation (appelée « Stage » dans le tableau, `donnees/rotations.js`) ;
 *  3. L'exemple concret fictif sans chiffres (`Documentation fonctionnelle.pdf`
 *     §10 : Bloc › Module › Objectif › Activité + contournement d'un bloc acquis).
 *
 *  Chaque animation se joue une seule fois à l'ouverture de son onglet (via
 *  l'événement `gps:onglet-concept-ouvert`).
 */

import { ROTATION } from '../../donnees/rotations.js';
import { NOMS } from '../../donnees/innopia.js';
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
function rendrePanneauBriques() {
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

/**
 * Contenu de l'onglet 2 : la rotation (appelée « Stage » dans le tableau).
 *
 * @returns {string} HTML du panneau 2.
 */
function rendrePanneauRotation() {
  return `
    <div
      id="panneau-rotation"
      class="onglets-panneau"
      role="tabpanel"
      aria-labelledby="onglet-rotation"
      tabindex="0"
      data-anim-onglet="rotation"
      hidden
    >
      <h3 class="onglet-panneau-titre">
        La rotation (appelée « ${echapperHtml(ROTATION.nomDansLeTableau)} » dans le tableau)
      </h3>
      <p class="onglet-panneau-intro">${echapperHtml(ROTATION.definition)}</p>

      <figure class="schema-cadre">
        <svg
          viewBox="0 0 960 285"
          role="img"
          aria-label="Une rotation (appelée Stage dans le tableau) dure trois semaines : une semaine à l'école et deux semaines en entreprise. Elle se répète le long de la route et reçoit les modules génériques A, B, C, D dans l'onglet 4. ORDONNANCEMENT HORAIRE"
          class="schema-svg"
        >
          <text x="24" y="24" font-size="12" font-weight="700" fill="#626274">1. DÉCOMPOSITION D'UNE ROTATION (STAGE)</text>

          <g transform="translate(24, 38)">
            <rect x="0" y="0" width="230" height="58" rx="12" fill="#EFEFFE" stroke="#4F46E5" stroke-width="2" />
            <text x="115" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#191929">1 rotation (Stage)</text>
            <text x="115" y="45" text-anchor="middle" font-size="12" font-weight="600" fill="#3730A3">${ROTATION.dureeEnSemaines} semaines</text>
          </g>

          <g stroke="#4F46E5" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <line x1="270" y1="67" x2="314" y2="67" />
            <polyline points="306 60 314 67 306 74" />
          </g>

          <g transform="translate(330, 38)">
            <g class="rotation-piece" data-piece="ecole">
              <rect x="0" y="0" width="196" height="58" rx="12" fill="#EEF0FF" stroke="#4F46E5" stroke-width="2" />
              <text x="98" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#3730A3">${ROTATION.semainesEcole} semaine</text>
              <text x="98" y="45" text-anchor="middle" font-size="12" font-weight="600" fill="#191929">à l'école</text>
            </g>
          </g>

          <text x="546" y="72" text-anchor="middle" font-size="18" font-weight="700" fill="#626274">+</text>

          <g transform="translate(566, 38)">
            <g class="rotation-piece" data-piece="entreprise">
              <rect x="0" y="0" width="370" height="58" rx="12" fill="#EBFAF8" stroke="#0D9488" stroke-width="2" />
              <text x="185" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0F665E">${ROTATION.semainesEntreprise} semaines</text>
              <text x="185" y="45" text-anchor="middle" font-size="12" font-weight="600" fill="#191929">en entreprise</text>
            </g>
          </g>

          <text x="24" y="136" font-size="12" font-weight="700" fill="#626274">2. RÉPARTITION DES MODULES DANS L'ONGLET « ${echapperHtml(ROTATION.onglet)} »</text>

          <line x1="24" y1="242" x2="936" y2="242" stroke="#E2E2EE" stroke-width="8" stroke-linecap="round" />
          <line class="rotation-route-trace" x1="24" y1="242" x2="900" y2="242" stroke="#4F46E5" stroke-width="4" stroke-linecap="round" />

          <g transform="translate(24, 152)">
            <g class="rotation-stage" data-stage="1">
              <rect x="0" y="46" width="84" height="34" rx="6" fill="#EEF0FF" stroke="#4F46E5" stroke-width="1.6" />
              <text x="42" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#3730A3">École</text>
              <rect x="88" y="46" width="154" height="34" rx="6" fill="#EBFAF8" stroke="#0D9488" stroke-width="1.6" />
              <text x="165" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#0F665E">Entreprise</text>
              <text x="121" y="109" text-anchor="middle" font-size="12" font-weight="700" fill="#191929">Stage 1</text>
            </g>
            <g class="rotation-module" data-module="A">
              <rect x="6" y="0" width="112" height="34" rx="8" fill="#4F46E5" />
              <text x="62" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module A</text>
            </g>
            <g class="rotation-module" data-module="B">
              <rect x="126" y="0" width="110" height="34" rx="8" fill="#0D9488" />
              <text x="181" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module B</text>
            </g>
          </g>

          <g transform="translate(292, 152)">
            <g class="rotation-stage" data-stage="2">
              <rect x="0" y="46" width="84" height="34" rx="6" fill="#EEF0FF" stroke="#4F46E5" stroke-width="1.6" />
              <text x="42" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#3730A3">École</text>
              <rect x="88" y="46" width="154" height="34" rx="6" fill="#EBFAF8" stroke="#0D9488" stroke-width="1.6" />
              <text x="165" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#0F665E">Entreprise</text>
              <text x="121" y="109" text-anchor="middle" font-size="12" font-weight="700" fill="#191929">Stage 2</text>
            </g>
            <g class="rotation-module" data-module="B2">
              <rect x="6" y="0" width="106" height="34" rx="8" fill="#0D9488" />
              <text x="59" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module B</text>
            </g>
            <g class="rotation-module" data-module="C">
              <rect x="120" y="0" width="116" height="34" rx="8" fill="#0284C7" />
              <text x="178" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module C</text>
            </g>
          </g>

          <g transform="translate(560, 152)">
            <g class="rotation-stage" data-stage="3">
              <rect x="0" y="46" width="84" height="34" rx="6" fill="#EEF0FF" stroke="#4F46E5" stroke-width="1.6" />
              <text x="42" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#3730A3">École</text>
              <rect x="88" y="46" width="154" height="34" rx="6" fill="#EBFAF8" stroke="#0D9488" stroke-width="1.6" />
              <text x="165" y="67" text-anchor="middle" font-size="11" font-weight="700" fill="#0F665E">Entreprise</text>
              <text x="121" y="109" text-anchor="middle" font-size="12" font-weight="700" fill="#191929">Stage 3</text>
            </g>
            <g class="rotation-module" data-module="D">
              <rect x="36" y="0" width="166" height="34" rx="8" fill="#9333EA" />
              <text x="119" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Module D</text>
            </g>
          </g>

          <g transform="translate(830, 198)">
            <rect x="0" y="0" width="106" height="34" rx="6" fill="#FFFFFF" stroke="#C7C7DA" stroke-width="1.6" stroke-dasharray="4 4" />
            <text x="53" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#626274">Stage suivant…</text>
          </g>
        </svg>
        <figcaption class="schema-legende">
          Illustration générique sans heures ni nombre figé de rotations : chaque formation définit son propre ordonnancement dans l'onglet « ${echapperHtml(ROTATION.onglet)} ».
        </figcaption>
      </figure>
    </div>
  `;
}

/**
 * Contenu de l'onglet 3 : l'exemple concret fictif (sans chiffres).
 *
 * @returns {string} HTML du panneau 3.
 */
function rendrePanneauExemple() {
  return `
    <div
      id="panneau-exemple"
      class="onglets-panneau"
      role="tabpanel"
      aria-labelledby="onglet-exemple"
      tabindex="0"
      data-anim-onglet="exemple-concret"
      hidden
    >
      <h3 class="onglet-panneau-titre">Ce qui se passe une fois la formation importée (exemple fictif)</h3>
      <p class="onglet-panneau-intro">
        Une fois la modularisation importée dans l'<strong>${echapperHtml(NOMS.applicationApprenants)}</strong>,
        la formation s'organise en quatre niveaux emboîtés. Sur cet exemple fictif (sans chiffres), lorsqu'un bloc
        est reconnu comme déjà acquis après positionnement et validation de l'équipe pédagogique,
        ce bloc s'éteint et le parcours le contourne — l'allègement porte sur le bloc ou le module,
        jamais sur l'examen ni sur la durée de la formation.
      </p>

      <figure class="schema-cadre">
        <svg
          viewBox="0 0 960 285"
          role="img"
          aria-label="Exemple fictif : la formation importée s'organise en Bloc, Module, Objectif et Activité ; un bloc déjà acquis s'éteint pendant que la route du parcours le contourne vers les blocs à travailler"
          class="schema-svg"
        >
          <text x="24" y="24" font-size="12" font-weight="700" fill="#626274">1. STRUCTURE IMPORTÉE DANS L'${echapperHtml(NOMS.applicationApprenants.toUpperCase())}</text>

          <g transform="translate(24, 40)">
            <g class="exemple-niveau" data-niveau="1">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="#EEF0FF" stroke="#4F46E5" stroke-width="2" />
              <text x="97" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#3730A3">Bloc de compétences</text>
              <text x="97" y="44" text-anchor="middle" font-size="11.5" fill="#191929">Ex. fictif : Bloc B</text>
            </g>
          </g>
          <text x="235" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="#4F46E5">›</text>

          <g transform="translate(252, 40)">
            <g class="exemple-niveau" data-niveau="2">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="#EBFAF8" stroke="#0D9488" stroke-width="2" />
              <text x="97" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0F665E">Module</text>
              <text x="97" y="44" text-anchor="middle" font-size="11.5" fill="#191929">Ex. fictif : Module B1</text>
            </g>
          </g>
          <text x="463" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="#0D9488">›</text>

          <g transform="translate(480, 40)">
            <g class="exemple-niveau" data-niveau="3">
              <rect x="0" y="0" width="194" height="58" rx="12" fill="#EDF7FE" stroke="#0284C7" stroke-width="2" />
              <text x="97" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#075985">Objectif</text>
              <text x="97" y="44" text-anchor="middle" font-size="11.5" fill="#191929">Objectif pédagogique</text>
            </g>
          </g>
          <text x="691" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="#0284C7">›</text>

          <g transform="translate(708, 40)">
            <g class="exemple-niveau" data-niveau="4">
              <rect x="0" y="0" width="228" height="58" rx="12" fill="#F6EEFE" stroke="#9333EA" stroke-width="2" />
              <text x="114" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6B21A8">Activité</text>
              <text x="114" y="44" text-anchor="middle" font-size="11.5" fill="#191929">Présentiel ou distanciel</text>
            </g>
          </g>

          <text x="24" y="138" font-size="12" font-weight="700" fill="#626274">2. ADAPTATION VALIDÉE PAR L'ÉQUIPE PÉDAGOGIQUE (EXEMPLE FICTIF)</text>

          <path d="M56 218 L890 218" fill="none" stroke="#E2E2EE" stroke-width="6" stroke-dasharray="6 6" />
          <path
            class="exemple-route-contour"
            d="M56 218 C115 218 145 154 270 154 C395 154 420 218 480 218 L890 218"
            fill="none"
            stroke="#16A34A"
            stroke-width="5"
            stroke-linecap="round"
          />

          <circle cx="56" cy="218" r="10" fill="#191929" />
          <text x="56" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="#191929">Départ</text>

          <g transform="translate(174, 184)">
            <g class="exemple-bloc-acquis">
              <rect x="0" y="0" width="192" height="68" rx="12" fill="#F8F8FC" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 4" />
              <text x="96" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#626274">Bloc A · déjà acquis</text>
              <text x="96" y="49" text-anchor="middle" font-size="11.5" fill="#626274">Contourné (non refait)</text>
            </g>
          </g>

          <g transform="translate(474, 184)">
            <rect x="0" y="0" width="176" height="68" rx="12" fill="#FFFFFF" stroke="#4F46E5" stroke-width="2.2" />
            <text x="88" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#191929">Bloc B</text>
            <text x="88" y="49" text-anchor="middle" font-size="11.5" font-weight="600" fill="#3730A3">À travailler</text>
          </g>

          <g transform="translate(678, 184)">
            <rect x="0" y="0" width="176" height="68" rx="12" fill="#FFFFFF" stroke="#0D9488" stroke-width="2.2" />
            <text x="88" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#191929">Bloc C</text>
            <text x="88" y="49" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0F665E">À travailler</text>
          </g>

          <circle cx="894" cy="218" r="11" fill="#166534" />
          <polyline points="889 218 893 222 900 214" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <text x="894" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Diplôme</text>
        </svg>
        <figcaption class="schema-legende">
          Exemple fictif illustrant le fonctionnement de l'${echapperHtml(NOMS.applicationApprenants)} : un bloc déjà maîtrisé est éteint et contourné après validation humaine.
        </figcaption>
      </figure>
    </div>
  `;
}

/**
 * Monte la section 4 « Comprendre la modularisation » avec trois onglets
 * accessibles (`role="tablist"`, navigation clavier flèches / Début / Fin).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `index.html`.
 */
export function monterSectionsConcepts(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = `
    <section
      id="comprendre-modularisation"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-comprendre-modularisation"
    >
      <div class="conteneur">
        <p class="section-surtitre">Ce que l'on construit</p>
        <h2 id="titre-comprendre-modularisation">Comprendre la modularisation</h2>
        <p class="chapeau section-chapeau">
          Trois vues pour saisir le fonctionnement concret : comment une formation
          se découpe en briques, comment elle se répartit en rotations (« Stages »)
          et ce qui se passe une fois importée dans l'${echapperHtml(NOMS.applicationApprenants)}.
        </p>

        <div class="onglets-concepts">
          <div
            class="onglets-liste"
            role="tablist"
            aria-label="Trois clés pour comprendre la modularisation"
          >
            <button
              type="button"
              id="onglet-briques"
              class="onglet-bouton est-actif"
              role="tab"
              aria-selected="true"
              aria-controls="panneau-briques"
              tabindex="0"
            >
              <span class="onglet-picto" aria-hidden="true">${pictogrammeSvg('phase-2', { taille: 18 })}</span>
              <span>1. Les briques modulaires</span>
            </button>

            <button
              type="button"
              id="onglet-rotation"
              class="onglet-bouton"
              role="tab"
              aria-selected="false"
              aria-controls="panneau-rotation"
              tabindex="-1"
            >
              <span class="onglet-picto" aria-hidden="true">${pictogrammeSvg('phase-1', { taille: 18 })}</span>
              <span>2. La rotation (Stage)</span>
            </button>

            <button
              type="button"
              id="onglet-exemple"
              class="onglet-bouton"
              role="tab"
              aria-selected="false"
              aria-controls="panneau-exemple"
              tabindex="-1"
            >
              <span class="onglet-picto" aria-hidden="true">${pictogrammeSvg('phase-5', { taille: 18 })}</span>
              <span>3. L'exemple concret</span>
            </button>
          </div>

          <div class="onglets-panneaux">
            ${rendrePanneauBriques()}
            ${rendrePanneauRotation()}
            ${rendrePanneauExemple()}
          </div>
        </div>
      </div>
    </section>
  `;

  const onglets = Array.from(conteneur.querySelectorAll('[role="tab"]'));
  const panneaux = Array.from(conteneur.querySelectorAll('[role="tabpanel"]'));

  /**
   * Active l'onglet d'indice donné, met à jour ARIA / `hidden` et notifie le
   * moteur d'animations pour jouer l'animation de l'onglet (une seule fois).
   *
   * @param {number} indice Indice de l'onglet cible (0 à 2).
   * @param {boolean} [deplacerFocus=false] Donne le focus clavier à l'onglet.
   */
  function activerOnglet(indice, deplacerFocus = false) {
    const cible = onglets[indice];
    if (!cible) {
      return;
    }

    const idPanneau = cible.getAttribute('aria-controls');
    let panneauActif = null;

    onglets.forEach((onglet, i) => {
      const actif = i === indice;
      onglet.setAttribute('aria-selected', String(actif));
      onglet.setAttribute('tabindex', actif ? '0' : '-1');
      onglet.classList.toggle('est-actif', actif);
    });

    panneaux.forEach((panneau) => {
      const actif = panneau.id === idPanneau;
      panneau.hidden = !actif;
      if (actif) {
        panneauActif = panneau;
      }
    });

    if (deplacerFocus) {
      cible.focus();
    }

    if (panneauActif) {
      window.dispatchEvent(
        new CustomEvent('gps:onglet-concept-ouvert', {
          detail: {
            type: panneauActif.dataset.animOnglet,
            panneau: panneauActif
          }
        })
      );
    }
  }

  onglets.forEach((onglet, indice) => {
    onglet.addEventListener('click', () => activerOnglet(indice, false));
    onglet.addEventListener('keydown', (evenement) => {
      let prochain = null;
      if (evenement.key === 'ArrowRight' || evenement.key === 'ArrowDown') {
        prochain = (indice + 1) % onglets.length;
      } else if (evenement.key === 'ArrowLeft' || evenement.key === 'ArrowUp') {
        prochain = (indice - 1 + onglets.length) % onglets.length;
      } else if (evenement.key === 'Home') {
        prochain = 0;
      } else if (evenement.key === 'End') {
        prochain = onglets.length - 1;
      }

      if (prochain !== null) {
        evenement.preventDefault();
        activerOnglet(prochain, true);
      }
    });
  });
}
