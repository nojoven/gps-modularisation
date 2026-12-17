/**
 * ============================================================================
 *  VUE ACCUEIL — SECTIONS 2 ET 3 : INNOPIA EN BREF & BLOC SOMBRE POURQUOI
 * ============================================================================
 *  Construit deux sections distinctes depuis `donnees/innopia.js` :
 *  - `#innopia-en-bref` (fond blanc) : `EN_BREF`, carte officielle de la
 *    Normandie (`CARTE_NORMANDIE_SVG`), quatre centres (`CENTRES`) et
 *    `TROIS_TEMPS` en trois panneaux éclatés ;
 *  - `#pourquoi-innopia-cap` (section sombre autonome) : surtitre « Origine et
 *    cap », titre `<h2>` « Pourquoi INNOPIA », `CONSTAT`, citations
 *    `RAISON_D_ETRE` et `AMBITION` face au schéma Outil IA → Équipe pédagogique.
 */

import {
  EN_BREF,
  CENTRES,
  TROIS_TEMPS,
  CONSTAT,
  RAISON_D_ETRE,
  AMBITION
} from '../../donnees/innopia.js';
import { CARTE_NORMANDIE_SVG } from './carte-normandie.js?v=9.13';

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
 * Construit la section « INNOPIA en bref » (fond blanc) suivie de la section
 * sombre autonome « Pourquoi INNOPIA » (constat, raison d'être, ambition et
 * schéma Outil IA → Équipe pédagogique).
 *
 * @returns {string} Fragment HTML des sections 2 et 3.
 */
export function rendreSectionEnBref() {
  const centresListeHtml = CENTRES.map(
    (centre) => `
      <li class="centre-item">
        <span class="centre-point" aria-hidden="true"></span>
        <span class="centre-texte">
          <strong class="centre-nom">${echapperHtml(centre.nom)}</strong>
          <span class="centre-ville">${echapperHtml(centre.ville)}</span>
        </span>
      </li>`
  ).join('');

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
        <p class="section-surtitre">La démarche</p>
        <h2 id="titre-innopia-en-bref">INNOPIA en bref</h2>
        <p class="chapeau section-chapeau">${echapperHtml(EN_BREF)}</p>

        <div class="centres-ensemble">
          <figure class="carte-normandie-cadre">
            <div class="carte-normandie-svg-wrap">
              ${CARTE_NORMANDIE_SVG}
            </div>
            <figcaption class="carte-normandie-legende">
              Limites simplifiées d'après © les contributeurs d'OpenStreetMap
            </figcaption>
          </figure>

          <ul class="centres-liste-texte" aria-label="Les quatre centres de la démarche INNOPIA">
            ${centresListeHtml}
          </ul>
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

    <section
      id="pourquoi-innopia-cap"
      class="section-bande section-sombre"
      aria-labelledby="titre-bloc-pourquoi"
    >
      <div class="conteneur">
        <div class="bloc-pourquoi-grille">
          <div class="bloc-pourquoi-propos">
            <p class="section-surtitre section-surtitre-sombre">Origine et cap</p>
            <h2 id="titre-bloc-pourquoi" class="bloc-pourquoi-titre">Pourquoi INNOPIA</h2>
            <p class="bloc-pourquoi-constat">${echapperHtml(CONSTAT)}</p>

            <div class="citations-sombres-grille">
              <blockquote class="citation-carte-sombre">
                <span class="citation-etiquette-sombre">Raison d'être</span>
                <p class="citation-texte-sombre">« ${echapperHtml(RAISON_D_ETRE)} »</p>
              </blockquote>
              <blockquote class="citation-carte-sombre citation-carte-sombre-ambition">
                <span class="citation-etiquette-sombre">Ambition</span>
                <p class="citation-texte-sombre">« ${echapperHtml(AMBITION)} »</p>
              </blockquote>
            </div>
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
      </div>
    </section>
  `;
}
