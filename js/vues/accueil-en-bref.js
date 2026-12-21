/** Accueil, présentation des centres et section sombre qui suit la frise. */

import {
  EN_BREF,
  CENTRES,
  SCHEMA_IA,
  CONSTAT,
  RAISON_D_ETRE,
  AMBITION
} from '../../donnees/innopia.js?v=9.37';
import { CARTE_NORMANDIE_SVG } from './carte-normandie.js?v=9.37';

import { echapperHtml } from './echapper-html.js?v=9.37';

/**
 * Présente la démarche et les quatre centres normands.
 * @returns {string} Section « INNOPIA en bref ».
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

  return `
    <section
      id="innopia-en-bref"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-innopia-en-bref"
      data-anim-section="centres"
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
      </div>
    </section>
  `;
}

/**
 * Présente le constat, les citations et le schéma de décision pédagogique.
 * @returns {string} Section sombre « Pourquoi INNOPIA ».
 */
export function rendreSectionPourquoi() {
  return `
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
            ${schemaIa(false)}
            ${schemaIa(true)}
          </figure>
        </div>
      </div>
    </section>
  `;
}

/** Une seule source pour les deux dispositions du schéma de décision. */
function schemaIa(vertical) {
  const cadre = vertical ? '0 0 208 360' : '0 0 380 210';
  const position = transformation => vertical ? `transform="${transformation}"` : '';
  return `
    <svg viewBox="${cadre}" role="img" aria-label="${echapperHtml(SCHEMA_IA.description)}"
         class="schema-svg ${vertical ? 'ia-vertical' : 'ia-horizontal'}">
      <g ${position('translate(22 -30)')}>
        <rect x="14" y="42" width="136" height="124" rx="14" fill="rgba(255,255,255,0.05)" stroke="var(--couleur-lien-sur-sombre)" stroke-width="1.6" stroke-dasharray="5 4" />
        <text x="82" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--couleur-lien-sur-sombre)" letter-spacing="0.06em">OUTIL IA</text>
        <text x="82" y="106" text-anchor="middle" font-size="14" font-weight="600" fill="#F8F8FC">Prépare une</text>
        <text x="82" y="126" text-anchor="middle" font-size="14" font-weight="600" fill="#F8F8FC">proposition</text>
      </g>
      <g ${position('translate(104 142) rotate(90) translate(-154 -104)')}>
        <line x1="154" y1="104" x2="200" y2="104" stroke="var(--couleur-lien-sur-sombre)" stroke-width="2.4" stroke-linecap="round" />
        <polyline points="192 96 202 104 192 112" fill="none" stroke="var(--couleur-lien-sur-sombre)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <g ${position('translate(-183 170)')}>
        <rect x="208" y="24" width="158" height="160" rx="16" fill="var(--role-equipe-trait)" stroke="var(--couleur-lien-sur-sombre)" stroke-width="2.2" />
        <circle cx="287" cy="56" r="16" fill="var(--role-equipe-trait)" stroke="var(--couleur-lien-sur-sombre)" stroke-width="1.6" />
        <polyline points="280 56 285 61 295 51" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
        <text x="287" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="var(--couleur-lien-sur-sombre)" letter-spacing="0.05em">ÉQUIPE PÉDAGOGIQUE</text>
        <text x="287" y="124" text-anchor="middle" font-size="15" font-weight="700" fill="#FFFFFF">Décide</text>
        <text x="287" y="148" text-anchor="middle" font-size="12" fill="var(--couleur-texte-sur-sombre)">${echapperHtml(SCHEMA_IA.actions)}</text>
      </g>
    </svg>`;
}
