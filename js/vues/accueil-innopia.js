/**
 * ============================================================================
 *  VUES ACCUEIL — PRÉSENTATION D'INNOPIA (SECTIONS 2, 3 ET 6)
 * ============================================================================
 *  Orchestre les sections éditoriales de `index.html` depuis `donnees/innopia.js` :
 *  - Section 2 (`accueil-en-bref.js`) et Section 3 (`accueil-pourquoi.js`) ;
 *  - Section 6 (`#ce-qui-change`) : `GESTE_PROFESSIONNEL`, `MODULARISATION`
 *    et bloc final « Commencer l'itinéraire → » vers la phase Cadrer.
 */

import { GESTE_PROFESSIONNEL, MODULARISATION } from '../../donnees/innopia.js';
import { urlDeLaPhase } from '../logique/navigation.js';
import { pictogrammeSvg } from './pictogrammes.js?v=8.4';
import { rendreSectionEnBref } from './accueil-en-bref.js?v=8.4';
import { rendreSectionPourquoi } from './accueil-pourquoi.js?v=8.4';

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
 * Construit la section 6 : « Ce qui change pour vous » (`GESTE_PROFESSIONNEL`
 * et `MODULARISATION`), terminée par le bloc « Commencer l'itinéraire → ».
 *
 * @returns {string} Fragment HTML de la section 6.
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
      class="section-bande section-fond-blanc"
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

        <div id="commencer-itineraire" class="depart-carte depart-carte-integree">
          <div class="depart-visuel" aria-hidden="true">
            <span class="depart-picto">
              ${pictogrammeSvg('phase-1', { taille: 26 })}
            </span>
            <span class="depart-badge-phase">Phase 1 · Étapes 1 à 3</span>
          </div>
          <div class="depart-contenu">
            <h3>Prêt à suivre l'itinéraire ?</h3>
            <p class="depart-texte">
              Entrez dans la première région de la route : <strong>Cadrer</strong>
              (décision d'ouverture, préparation du dossier et réunion de lancement).
            </p>
          </div>
          <a class="bouton bouton-principal depart-bouton" href="${urlDeLaPhase('cadrer')}">
            Commencer l'itinéraire →
          </a>
        </div>
      </div>
    </section>
  `;
}

/**
 * Monte les sections 2 (« INNOPIA en bref » + bandeau sombre `REGLE_IA`) et 3
 * (« Pourquoi INNOPIA » + rangée « Ce qu'INNOPIA n'est pas »).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `index.html`.
 */
export function monterSectionsInnopia(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = [
    rendreSectionEnBref(),
    rendreSectionPourquoi()
  ].join('');
}

/**
 * Monte la section 6 (« Ce qui change pour vous » + bouton « Commencer l'itinéraire »).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte en bas de `index.html`.
 */
export function monterSectionCeQuiChange(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = rendreSectionCeQuiChange();
}
