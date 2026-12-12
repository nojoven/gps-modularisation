/**
 * ============================================================================
 *  VUE ACCUEIL — SECTION 2 : INNOPIA EN BREF & BANDEAU RÈGLE IA
 * ============================================================================
 *  Construit la section `#innopia-en-bref` depuis `donnees/innopia.js` :
 *  - `EN_BREF`, carte officielle de la Normandie (`CARTE_NORMANDIE_SVG`) et
 *    liste des quatre centres (`CENTRES`) ;
 *  - `TROIS_TEMPS` en trois panneaux éclatés ;
 *  - bandeau sombre intégré portant `REGLE_IA` et `TROIS_TEMPS[1]`.
 */

import {
  EN_BREF,
  CENTRES,
  TROIS_TEMPS,
  REGLE_IA
} from '../../donnees/innopia.js';
import { CARTE_NORMANDIE_SVG } from './carte-normandie.js?v=9.0';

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
 * Construit la section 2 : « INNOPIA en bref », incluant la carte des centres,
 * les trois temps et le bandeau sombre dédié à `REGLE_IA`.
 *
 * @returns {string} Fragment HTML de la section 2.
 */
export function rendreSectionEnBref() {
  const tempsHumain = TROIS_TEMPS[1];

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

        <!-- Bandeau sombre intégré pour la règle sur l'IA -->
        <div id="regle-ia" class="bandeau-regle-ia section-sombre" role="region" aria-labelledby="titre-regle-ia">
          <div class="regle-ia-grille">
            <div class="regle-ia-propos">
              <p class="section-surtitre section-surtitre-sombre">
                La place de l'humain et de l'outil
              </p>
              <h3 id="titre-regle-ia" class="regle-ia-citation">
                « ${echapperHtml(REGLE_IA)} »
              </h3>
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
        </div>
      </div>
    </section>
  `;
}
