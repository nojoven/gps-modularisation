/**
 * ============================================================================
 *  VUES ACCUEIL — SECTIONS 1 À 5 : PRÉSENTATION D'INNOPIA
 * ============================================================================
 *  Rend les cinq premières sections sous le haut de page à partir de
 *  `donnees/innopia.js` uniquement :
 *  1. INNOPIA en bref (EN_BREF, carte stylisée de la Normandie avec les
 *     4 centres CENTRES, TROIS_TEMPS en 3 panneaux éclatés) ;
 *  2. Section sombre (REGLE_IA en grand + TROIS_TEMPS[1]) ;
 *  3. Pourquoi INNOPIA (CONSTAT, RAISON_D_ETRE, AMBITION, frise HISTORIQUE,
 *     LECON_INNOPIA_1) ;
 *  4. Ce qu'INNOPIA n'est pas (CE_QUE_CE_N_EST_PAS, 4 pictogrammes distincts) ;
 *  5. Ce qui change pour vous (GESTE_PROFESSIONNEL + MODULARISATION).
 */

import {
  EN_BREF,
  CENTRES,
  TROIS_TEMPS,
  REGLE_IA,
  RAISON_D_ETRE,
  AMBITION,
  CONSTAT,
  CE_QUE_CE_N_EST_PAS,
  HISTORIQUE,
  LECON_INNOPIA_1,
  GESTE_PROFESSIONNEL,
  MODULARISATION
} from '../../donnees/innopia.js';
import { pictogrammeSvg } from './pictogrammes.js?v=5.2';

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
 * Découpe une phrase de `GESTE_PROFESSIONNEL` en verbes individuels
 * (sans reformuler un seul mot) pour animer le passage d'avant à après.
 *
 * @param {string} phrase Phrase source issue de `donnees/innopia.js`.
 * @returns {Array<string>} Liste ordonnée des expressions verbales.
 */
function decouperVerbes(phrase) {
  return String(phrase)
    .replace(/\.$/, '')
    .split(',')
    .map((segment) => segment.trim())
    .filter(Boolean);
}

/**
 * Coordonnées stylisées des quatre centres normands sur la silhouette SVG
 * de la Normandie (repère `0 0 480 250`, sans fond de carte réel).
 */
const POSITIONS_CENTRES_NORMANDIE = Object.freeze({
  'IFA Campus Marcel Sauvage': {
    x: 344,
    y: 94,
    labelX: 334,
    labelY: 54,
    ancre: 'middle',
    couleur: 'var(--phase-1)'
  },
  ICEP: {
    x: 208,
    y: 138,
    labelX: 208,
    labelY: 168,
    ancre: 'middle',
    couleur: 'var(--phase-2)'
  },
  ESCCI: {
    x: 364,
    y: 170,
    labelX: 364,
    labelY: 199,
    ancre: 'middle',
    couleur: 'var(--phase-3)'
  },
  FIM: {
    x: 112,
    y: 130,
    labelX: 112,
    labelY: 160,
    ancre: 'middle',
    couleur: 'var(--phase-4)'
  }
});

/** Pictogrammes distincts associés dans l'ordre aux 4 cartes `CE_QUE_CE_N_EST_PAS`. */
const PICTOS_MYTHES = Object.freeze([
  'mythe-label',
  'mythe-hybride',
  'mythe-duree',
  'mythe-organisation'
]);

/**
 * Construit la carte stylisée SVG de la Normandie portant les quatre centres
 * issus de `CENTRES` (sans fond de carte réel).
 *
 * @returns {string} Fragment HTML de la figure cartographique stylisée.
 */
function rendreCarteCentresNormandie() {
  const points = CENTRES.map((centre) => {
    const pos = POSITIONS_CENTRES_NORMANDIE[centre.nom] ?? {
      x: 240,
      y: 130,
      labelX: 240,
      labelY: 156,
      ancre: 'middle',
      couleur: 'var(--couleur-indigo)'
    };
    return { ...centre, ...pos };
  });

  // Liaisons en réseau entre les quatre centres normands
  const liaisons = [
    [points[3], points[1]], // FIM - ICEP
    [points[1], points[0]], // ICEP - IFA
    [points[1], points[2]], // ICEP - ESCCI
    [points[0], points[2]]  // IFA - ESCCI
  ]
    .filter(([a, b]) => a && b)
    .map(
      ([a, b]) =>
        `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#4F46E5" stroke-opacity="0.35" stroke-width="1.8" stroke-dasharray="4 4" />`
    )
    .join('');

  const reperePointsSvg = points
    .map((pt) => {
      const estChefDeFile = Boolean(pt.precision);
      const halo = estChefDeFile
        ? `<circle cx="${pt.x}" cy="${pt.y}" r="13" fill="rgba(79, 70, 229, 0.14)" stroke="var(--phase-1)" stroke-width="1.4" />`
        : `<circle cx="${pt.x}" cy="${pt.y}" r="10" fill="rgba(79, 70, 229, 0.08)" />`;

      const precisionSvg = pt.precision
        ? `<rect x="${pt.labelX - 38}" y="${pt.labelY + 7}" width="76" height="18" rx="9" fill="#EEF0FF" stroke="#4F46E5" stroke-width="1" />
           <text x="${pt.labelX}" y="${pt.labelY + 19.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#3730A3">${echapperHtml(pt.precision)}</text>`
        : '';

      return `
        <g class="carte-normandie-point">
          ${halo}
          <circle cx="${pt.x}" cy="${pt.y}" r="${estChefDeFile ? 6.5 : 5.5}" fill="${pt.couleur}" stroke="#FFFFFF" stroke-width="2.2" />
          <text x="${pt.labelX}" y="${pt.labelY}" text-anchor="${pt.ancre}" font-size="${estChefDeFile ? 12.5 : 12}" font-weight="700" fill="#191929">${echapperHtml(pt.nom)}</text>
          ${precisionSvg}
        </g>`;
    })
    .join('');

  const listeAccessible = CENTRES.map(
    (c) => `<li>${echapperHtml(c.nom)}${c.precision ? ` (${echapperHtml(c.precision)})` : ''}</li>`
  ).join('');

  return `
    <figure class="carte-normandie-cadre">
      <svg
        class="carte-normandie-svg"
        viewBox="0 0 480 250"
        role="img"
        aria-label="Carte stylisée de la Normandie situant les quatre centres de la démarche INNOPIA : IFA Campus Marcel Sauvage (chef de file), ICEP, ESCCI et FIM"
      >
        <!-- Silhouette géométrique épurée de la Normandie (sans fond de carte réel) -->
        <path
          class="carte-normandie-silhouette"
          d="M78 72 L106 62 L124 84 L126 112 L160 116 L206 112 L252 108 L286 90 L328 56 L382 40 L420 62 L434 114 L424 166 L396 206 L342 214 L276 226 L198 220 L134 214 L92 198 L76 154 L84 112 Z"
          fill="#F1F3FD"
          stroke="#C7C7DA"
          stroke-width="2"
          stroke-linejoin="round"
        />
        <!-- Courbe stylisée évoquant la vallée de la Seine -->
        <path
          d="M276 106 C306 108 326 96 346 100 C366 104 388 122 426 128"
          fill="none"
          stroke="#CBD5E1"
          stroke-width="2"
          stroke-linecap="round"
        />
        <!-- Liaisons entre les 4 centres -->
        <g aria-hidden="true">${liaisons}</g>
        <!-- Quatre points des centres -->
        ${reperePointsSvg}
      </svg>
      <figcaption class="carte-normandie-legende">
        Quatre centres consulaires normands du réseau CCI Normandie
      </figcaption>
      <ul class="sr-seulement">${listeAccessible}</ul>
    </figure>
  `;
}

/**
 * Construit la section 1 : « INNOPIA en bref ».
 *
 * @returns {string} Fragment HTML de la section 1.
 */
function rendreSectionEnBref() {
  const tempsHtml = TROIS_TEMPS.map(
    (temps, index) => `
      <article class="panneau-eclate" data-panneau-eclate="${index + 1}">
        <div class="panneau-eclate-entete">
          <span class="panneau-eclate-num" aria-hidden="true">0${index + 1}</span>
          <h3 class="panneau-eclate-titre">${echapperHtml(temps.titre)}</h3>
        </div>
        <p class="panneau-eclate-texte">${echapperHtml(temps.texte)}</p>
      </article>`
  ).join('');

  return `
    <section
      id="innopia-en-bref"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-innopia-en-bref"
      data-anim-section="trois-temps"
    >
      <div class="conteneur">
        <div class="bref-haut-grille">
          <div>
            <p class="section-surtitre">La démarche</p>
            <h2 id="titre-innopia-en-bref">INNOPIA en bref</h2>
            <p class="chapeau bref-chapeau">${echapperHtml(EN_BREF)}</p>
          </div>
          ${rendreCarteCentresNormandie()}
        </div>

        <div class="trois-temps-bloc">
          <div class="trois-temps-connecteur" aria-hidden="true">
            <svg viewBox="0 0 900 28" preserveAspectRatio="none" class="trois-temps-ligne-svg">
              <line class="trois-temps-trait" x1="60" y1="14" x2="840" y2="14" stroke="var(--couleur-indigo)" stroke-width="2.5" stroke-dasharray="6 6" />
              <circle cx="150" cy="14" r="5" fill="var(--phase-1)" />
              <circle cx="450" cy="14" r="5" fill="var(--phase-2)" />
              <circle cx="750" cy="14" r="5" fill="var(--phase-5)" />
            </svg>
          </div>
          <div class="trois-temps-grille">
            ${tempsHtml}
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * Construit la section 2 (sombre #191929) : `REGLE_IA` et `TROIS_TEMPS[1]`.
 *
 * @returns {string} Fragment HTML de la section 2.
 */
function rendreSectionRegleIa() {
  const tempsHumain = TROIS_TEMPS[1];

  return `
    <section
      id="regle-ia"
      class="section-bande section-sombre"
      aria-labelledby="titre-regle-ia"
    >
      <div class="conteneur regle-ia-grille">
        <div class="regle-ia-propos">
          <p class="section-surtitre section-surtitre-sombre">
            La place de l'humain et de l'outil
          </p>
          <h2 id="titre-regle-ia" class="regle-ia-citation">
            « ${echapperHtml(REGLE_IA)} »
          </h2>
          <p class="regle-ia-detail">
            <strong>${echapperHtml(tempsHumain.titre)} :</strong>
            ${echapperHtml(tempsHumain.texte)}
          </p>
        </div>

        <figure class="regle-ia-visuel">
          <svg viewBox="0 0 380 210" role="img" aria-label="Schéma : l'outil prépare une proposition, l'équipe pédagogique valide, modifie ou refuse" class="schema-svg">
            <rect x="14" y="42" width="136" height="124" rx="14" fill="rgba(255,255,255,0.05)" stroke="#818CF8" stroke-width="1.6" stroke-dasharray="5 4" />
            <text x="82" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#C7D2FE" letter-spacing="0.06em">OUTIL IA</text>
            <text x="82" y="106" text-anchor="middle" font-size="14" font-weight="600" fill="#F8F8FC">Prépare une</text>
            <text x="82" y="126" text-anchor="middle" font-size="14" font-weight="600" fill="#F8F8FC">proposition</text>

            <line x1="154" y1="104" x2="200" y2="104" stroke="#C7D2FE" stroke-width="2.4" stroke-linecap="round" />
            <polyline points="192 96 202 104 192 112" fill="none" stroke="#C7D2FE" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />

            <rect x="208" y="24" width="158" height="160" rx="16" fill="rgba(79,70,229,0.28)" stroke="#C7D2FE" stroke-width="2.2" />
            <circle cx="287" cy="56" r="16" fill="#4F46E5" stroke="#C7D2FE" stroke-width="1.6" />
            <polyline points="280 56 285 61 295 51" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
            <text x="287" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="#C7D2FE" letter-spacing="0.05em">ÉQUIPE PÉDAGOGIQUE</text>
            <text x="287" y="124" text-anchor="middle" font-size="15" font-weight="700" fill="#FFFFFF">Décide</text>
            <text x="287" y="148" text-anchor="middle" font-size="12" fill="#C9C9DF">Valide · Modifie · Refuse</text>
          </svg>
        </figure>
      </div>
    </section>
  `;
}

/**
 * Construit la section 3 : « Pourquoi INNOPIA » et la frise `HISTORIQUE`.
 *
 * @returns {string} Fragment HTML de la section 3.
 */
function rendreSectionPourquoi() {
  const etapesFriseHtml = HISTORIQUE.map(
    (jalon, index) => `
      <li class="frise-jalon" data-frise-jalon="${index}">
        <span class="frise-point" aria-hidden="true"></span>
        <div class="frise-carte">
          <p class="frise-periode">${echapperHtml(jalon.periode)}</p>
          <p class="frise-etape">${echapperHtml(jalon.etape)}</p>
        </div>
      </li>`
  ).join('');

  return `
    <section
      id="pourquoi-innopia"
      class="section-bande section-fond-page"
      aria-labelledby="titre-pourquoi-innopia"
      data-anim-section="frise-historique"
    >
      <div class="conteneur">
        <div class="pourquoi-haut-grille">
          <div>
            <p class="section-surtitre">Origine et cap</p>
            <h2 id="titre-pourquoi-innopia">Pourquoi INNOPIA</h2>
            <p class="chapeau pourquoi-constat">${echapperHtml(CONSTAT)}</p>
          </div>

          <div class="citations-colonne">
            <blockquote class="citation-carte">
              <span class="citation-etiquette">Raison d'être</span>
              <p class="citation-texte">« ${echapperHtml(RAISON_D_ETRE)} »</p>
            </blockquote>
            <blockquote class="citation-carte citation-carte-ambition">
              <span class="citation-etiquette">Ambition</span>
              <p class="citation-texte">« ${echapperHtml(AMBITION)} »</p>
            </blockquote>
          </div>
        </div>

        <div class="frise-enveloppe">
          <h3 class="frise-titre">De 2022 à 2029 : les repères du projet</h3>
          <div class="frise-rail-svg-wrap" aria-hidden="true">
            <svg viewBox="0 0 1000 16" preserveAspectRatio="none" class="frise-rail-svg">
              <line x1="20" y1="8" x2="980" y2="8" stroke="var(--couleur-bordure-forte)" stroke-width="4" stroke-linecap="round" />
              <line class="frise-rail-trace" x1="20" y1="8" x2="980" y2="8" stroke="var(--couleur-indigo)" stroke-width="4" stroke-linecap="round" />
            </svg>
          </div>
          <ol class="frise-liste" aria-label="Historique de la démarche INNOPIA de 2022 à 2029">
            ${etapesFriseHtml}
          </ol>
        </div>

        <aside class="lecon-encart" aria-label="Enseignement d'INNOP'IA 1">
          <span class="lecon-icone" aria-hidden="true">
            ${pictogrammeSvg('humain', { taille: 22 })}
          </span>
          <div>
            <p class="lecon-titre">Ce qu'INNOP'IA 1 a appris</p>
            <p class="lecon-texte">${echapperHtml(LECON_INNOPIA_1)}</p>
          </div>
        </aside>
      </div>
    </section>
  `;
}

/**
 * Construit la section 4 : « Ce qu'INNOPIA n'est pas » avec un pictogramme
 * distinct par carte.
 *
 * @returns {string} Fragment HTML de la section 4.
 */
function rendreSectionCeQueCeNestPas() {
  const cartesHtml = CE_QUE_CE_N_EST_PAS.map((phrase, index) => {
    const separateur = phrase.indexOf(':');
    const entete =
      separateur !== -1 ? phrase.slice(0, separateur).trim() : phrase;
    const suite = separateur !== -1 ? phrase.slice(separateur + 1).trim() : '';
    const picto = PICTOS_MYTHES[index] ?? 'mythe-label';

    return `
      <li class="carte-mythe">
        <span class="carte-mythe-icone carte-mythe-icone-${index + 1}" aria-hidden="true">
          ${pictogrammeSvg(picto, { taille: 21 })}
        </span>
        <div>
          <h3 class="carte-mythe-titre">${echapperHtml(entete)}</h3>
          ${suite ? `<p class="carte-mythe-texte">${echapperHtml(suite)}</p>` : ''}
        </div>
      </li>`;
  }).join('');

  return `
    <section
      id="ce-que-ce-nest-pas"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-ce-que-ce-nest-pas"
    >
      <div class="conteneur">
        <p class="section-surtitre">Repères sans ambiguïté</p>
        <h2 id="titre-ce-que-ce-nest-pas">Ce qu'INNOPIA n'est pas</h2>
        <ul class="mythes-grille">
          ${cartesHtml}
        </ul>
      </div>
    </section>
  `;
}

/**
 * Construit la section 5 : « Ce qui change pour vous ».
 *
 * @returns {string} Fragment HTML de la section 5.
 */
function rendreSectionCeQuiChange() {
  const verbesAvant = decouperVerbes(GESTE_PROFESSIONNEL.avant)
    .map(
      (verbe) =>
        `<span class="geste-puce geste-puce-avant">${echapperHtml(verbe)}</span>`
    )
    .join('');

  const verbesApres = decouperVerbes(GESTE_PROFESSIONNEL.apres)
    .map(
      (verbe) =>
        `<span class="geste-puce geste-puce-apres">${echapperHtml(verbe)}</span>`
    )
    .join('');

  return `
    <section
      id="ce-qui-change"
      class="section-bande section-fond-teinte"
      aria-labelledby="titre-ce-qui-change"
      data-anim-section="geste-pro"
    >
      <div class="conteneur">
        <p class="section-surtitre">Pratiques et organisation</p>
        <h2 id="titre-ce-qui-change">Ce qui change pour vous</h2>

        <div class="geste-bloc">
          <div class="geste-colonne geste-avant">
            <span class="geste-etiquette">Geste professionnel · avant</span>
            <p class="geste-phrase-complete">${echapperHtml(GESTE_PROFESSIONNEL.avant)}</p>
            <div class="geste-puces" aria-hidden="true">${verbesAvant}</div>
          </div>

          <div class="geste-pivot" aria-hidden="true">
            <span class="geste-fleche">→</span>
          </div>

          <div class="geste-colonne geste-apres">
            <span class="geste-etiquette geste-etiquette-apres">Geste professionnel · après</span>
            <p class="geste-phrase-complete">${echapperHtml(GESTE_PROFESSIONNEL.apres)}</p>
            <div class="geste-puces" aria-hidden="true">${verbesApres}</div>
          </div>
        </div>

        <div class="modularisation-bloc">
          <p class="modularisation-principe">${echapperHtml(MODULARISATION.principe)}</p>

          <div class="modularisation-schema" aria-label="Passage d'un parcours unique à plusieurs combinaisons de modules">
            <div class="modularisation-etape modularisation-avant">
              <span class="modularisation-etiquette">Avant</span>
              <p>${echapperHtml(MODULARISATION.avant)}</p>
            </div>

            <div class="modularisation-etape modularisation-pont">
              <span class="modularisation-etiquette modularisation-etiquette-pont">Le processus commun</span>
              <p>${echapperHtml(MODULARISATION.processus)}</p>
            </div>

            <div class="modularisation-etape modularisation-apres">
              <span class="modularisation-etiquette modularisation-etiquette-apres">Après</span>
              <p>${echapperHtml(MODULARISATION.apres)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * Monte les cinq premières sections INNOPIA dans le conteneur cible de l'accueil.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `index.html`.
 */
export function monterSectionsInnopia(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = [
    rendreSectionEnBref(),
    rendreSectionRegleIa(),
    rendreSectionPourquoi(),
    rendreSectionCeQueCeNestPas(),
    rendreSectionCeQuiChange()
  ].join('');
}
