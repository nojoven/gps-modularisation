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
import { pictogrammeSvg } from './pictogrammes.js?v=9.1';
import { rendreSectionEnBref } from './accueil-en-bref.js?v=9.1';
import { rendreSectionPourquoi } from './accueil-pourquoi.js?v=9.1';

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
 * Construit le schéma SVG de découpage RNCP illustrant mot pour mot
 * `MODULARISATION.principe` (équivalent texte assuré par le paragraphe voisin).
 *
 * @returns {string} Balisage SVG décoratif et animable au défilement.
 */
function rendreSchemaDecoupageRncp() {
  return `
    <figure class="modularisation-schema-visuel" aria-hidden="true">
      <svg viewBox="0 0 480 264" class="schema-svg modularisation-rncp-svg" focusable="false">
        <!-- Niveau 1 : Formation / Référentiel de certification (RNCP) -->
        <g class="rncp-noeud">
          <rect x="64" y="8" width="352" height="52" rx="12" fill="#262547" stroke="#818CF8" stroke-width="1.8" />
          <text x="240" y="30" text-anchor="middle" font-size="15" font-weight="700" fill="#F8F8FC">Formation</text>
          <text x="240" y="49" text-anchor="middle" font-size="12.5" font-weight="600" fill="#C7D2FE">Référentiel de certification (RNCP)</text>
        </g>

        <!-- Liaison 1 -->
        <g class="rncp-lien">
          <line x1="240" y1="60" x2="240" y2="75" stroke="#818CF8" stroke-width="2" stroke-linecap="round" />
          <polyline points="234 70 240 76 246 70" fill="none" stroke="#818CF8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </g>

        <!-- Niveau 2 : Blocs -->
        <g class="rncp-noeud">
          <rect x="128" y="82" width="236" height="34" rx="10" fill="none" stroke="#2DD4BF" stroke-opacity="0.38" stroke-width="1.4" />
          <rect x="122" y="78" width="236" height="36" rx="10" fill="#1A3133" stroke="#2DD4BF" stroke-width="1.8" />
          <text x="240" y="101" text-anchor="middle" font-size="14.5" font-weight="700" fill="#F8F8FC">Blocs</text>
        </g>

        <!-- Liaison 2 -->
        <g class="rncp-lien">
          <line x1="240" y1="114" x2="240" y2="129" stroke="#2DD4BF" stroke-width="2" stroke-linecap="round" />
          <polyline points="234 124 240 130 246 124" fill="none" stroke="#2DD4BF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </g>

        <!-- Niveau 3 : Modules -->
        <g class="rncp-noeud">
          <rect x="128" y="136" width="236" height="34" rx="10" fill="none" stroke="#7DD3FC" stroke-opacity="0.38" stroke-width="1.4" />
          <rect x="122" y="132" width="236" height="36" rx="10" fill="#1A2D42" stroke="#7DD3FC" stroke-width="1.8" />
          <text x="240" y="155" text-anchor="middle" font-size="14.5" font-weight="700" fill="#F8F8FC">Modules</text>
        </g>

        <!-- Rameau vers les attributs d'un module -->
        <g class="rncp-lien">
          <line x1="240" y1="168" x2="240" y2="178" stroke="#818CF8" stroke-width="1.8" stroke-linecap="round" />
          <line x1="72" y1="178" x2="416" y2="178" stroke="#818CF8" stroke-width="1.6" stroke-linecap="round" />
          <line x1="72" y1="178" x2="72" y2="188" stroke="#818CF8" stroke-width="1.6" />
          <line x1="248" y1="178" x2="248" y2="188" stroke="#818CF8" stroke-width="1.6" />
          <line x1="416" y1="178" x2="416" y2="188" stroke="#818CF8" stroke-width="1.6" />
        </g>

        <!-- Attributs du module (termes exacts de MODULARISATION.principe) -->
        <g class="rncp-attribut">
          <rect x="8" y="188" width="128" height="30" rx="15" fill="#1E1E34" stroke="#818CF8" stroke-width="1.5" />
          <text x="72" y="207.5" text-anchor="middle" font-size="12.5" font-weight="600" fill="#F8F8FC">Compétences</text>
        </g>
        <g class="rncp-attribut">
          <rect x="146" y="188" width="204" height="30" rx="15" fill="#1E1E34" stroke="#818CF8" stroke-width="1.5" />
          <text x="248" y="207.5" text-anchor="middle" font-size="12.5" font-weight="600" fill="#F8F8FC">Place dans le parcours</text>
        </g>
        <g class="rncp-attribut">
          <rect x="360" y="188" width="112" height="30" rx="15" fill="#1E1E34" stroke="#818CF8" stroke-width="1.5" />
          <text x="416" y="207.5" text-anchor="middle" font-size="12.5" font-weight="600" fill="#F8F8FC">Objectifs</text>
        </g>
        <g class="rncp-attribut">
          <rect x="46" y="226" width="388" height="30" rx="15" fill="#1E1E34" stroke="#818CF8" stroke-width="1.5" />
          <text x="240" y="245.5" text-anchor="middle" font-size="12.5" font-weight="600" fill="#F8F8FC">Modalités de positionnement et d'évaluation</text>
        </g>
      </svg>
    </figure>
  `;
}

/**
 * Construit la section sombre « Ce qui change pour vous » (`GESTE_PROFESSIONNEL`
 * et `MODULARISATION.principe` ; les champs `avant`, `processus` et `apres`
 * restent conservés dans `donnees/innopia.js` sans être affichés), suivie de
 * la section claire de départ vers `1. Cadrer`.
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
          <div class="modularisation-principe-colonne">
            <p class="modularisation-principe">${echapperHtml(MODULARISATION.principe)}</p>
          </div>
          ${rendreSchemaDecoupageRncp()}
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
 * Monte les sections « INNOPIA en bref », la section sombre « Pourquoi INNOPIA »
 * et « De 2022 à 2029 : les repères du projet » sur `index.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `index.html`.
 */
export function monterSectionsInnopia(conteneur) {
  if (!conteneur) return;
  conteneur.innerHTML = [rendreSectionEnBref(), rendreSectionPourquoi()].join('');
}

/**
 * Monte la section d'appel final vers `modularisation.html` en bas de `index.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte en bas de `index.html`.
 */
export function monterAppelModularisation(conteneur) {
  if (!conteneur) return;
  conteneur.innerHTML = rendreAppelModularisation();
}

/**
 * Monte la section sombre « Ce qui change pour vous » et la section claire de
 * départ vers Cadrer sur `modularisation.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `modularisation.html`.
 */
export function monterSectionCeQuiChange(conteneur) {
  if (!conteneur) return;
  conteneur.innerHTML = rendreSectionCeQuiChange();
}
