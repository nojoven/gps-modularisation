/**
 * ============================================================================
 *  VUES ÉDITORIALES INNOPIA & TRANSITIONS — ACCUEIL ET LA MODULARISATION
 * ============================================================================
 *  Orchestre les sections éditoriales issues de `donnees/innopia.js` :
 *  - sur `index.html` : INNOPIA en bref (`accueil-en-bref.js`), Pourquoi
 *    INNOPIA (`accueil-pourquoi.js`) et l'appel final vers `modularisation.html` ;
 *  - sur `modularisation.html` : la section sombre « Ce qui change pour vous »
 *    (`GESTE_PROFESSIONNEL`, `MODULARISATION`) suivie de sa section claire de
 *    départ vers la phase 1 : Cadrer.
 */

import { GESTE_PROFESSIONNEL, MODULARISATION } from '../../donnees/innopia.js';
import { urlDeLaPhase } from '../logique/navigation.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.0';
import { rendreSectionEnBref } from './accueil-en-bref.js?v=9.0';
import { rendreSectionPourquoi } from './accueil-pourquoi.js?v=9.0';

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
 * Construit la section sombre « Ce qui change pour vous » (`GESTE_PROFESSIONNEL`
 * et `MODULARISATION`), suivie de la section claire de départ vers `1. Cadrer`
 * afin que deux fonds sombres ne se touchent jamais au-dessus du pied de page.
 *
 * @returns {string} Fragment HTML pour `modularisation.html`.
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
      class="section-bande section-sombre"
      aria-labelledby="titre-ce-qui-change"
      data-anim-section="geste-pro"
    >
      <div class="conteneur">
        <p class="section-surtitre section-surtitre-sombre">Pratiques et organisation</p>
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

    <section
      id="commencer-itineraire"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-commencer-itineraire"
    >
      <div class="conteneur">
        <div class="depart-carte">
          <div class="depart-visuel" aria-hidden="true">
            <span class="depart-picto">
              ${pictogrammeSvg('phase-1', { taille: 26 })}
            </span>
            <span class="depart-badge-phase">Phase 1 · Étapes 1 à 3</span>
          </div>
          <div class="depart-contenu">
            <h2 id="titre-commencer-itineraire" class="depart-titre">Prêt à suivre l'itinéraire ?</h2>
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
 * Construit le bloc d'appel final sur `index.html` qui mène vers la page
 * « La modularisation » et invite le responsable de filière à situer son rôle.
 *
 * @returns {string} Fragment HTML de fin d'accueil.
 */
function rendreAppelModularisation() {
  return `
    <section
      id="vers-modularisation"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-vers-modularisation"
    >
      <div class="conteneur">
        <div class="depart-carte appel-modularisation-carte">
          <div class="depart-visuel" aria-hidden="true">
            <span class="depart-picto">
              ${pictogrammeSvg('role', { taille: 26 })}
            </span>
            <span class="depart-badge-phase">Étape suivante · Votre rôle</span>
          </div>
          <div class="depart-contenu">
            <h2 id="titre-vers-modularisation" class="depart-titre">
              Concrètement, comment fonctionne la modularisation et quel est votre rôle ?
            </h2>
            <p class="depart-texte">
              Découvrez comment une formation se découpe en briques, parcourez la route des cinq phases
              et situez immédiatement les étapes qui relèvent de votre responsabilité.
            </p>
          </div>
          <div class="appel-modularisation-actions">
            <a class="bouton bouton-principal depart-bouton" href="modularisation.html">
              Découvrir la modularisation →
            </a>
            <a class="bouton bouton-secondaire" href="modularisation.html#route-et-role">
              Trouver mon rôle
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * Monte les sections « INNOPIA en bref » (avec le bloc sombre `REGLE_IA`) et
 * « Pourquoi INNOPIA » (avec la rangée « Ce qu'INNOPIA n'est pas ») sur `index.html`.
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
 * Monte la section d'appel final vers `modularisation.html` en bas de `index.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte en bas de `index.html`.
 */
export function monterAppelModularisation(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = rendreAppelModularisation();
}

/**
 * Monte la section sombre « Ce qui change pour vous » et la section claire de
 * départ vers Cadrer sur `modularisation.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `modularisation.html`.
 */
export function monterSectionCeQuiChange(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = rendreSectionCeQuiChange();
}
