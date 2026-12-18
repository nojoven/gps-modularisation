/** Assemble les sections de l’accueil et les transitions vers la modularisation et Cadrer. */

import { TITRE_POSTURE } from '../../donnees/page-modularisation.js?v=9.23';
import { GESTE_PROFESSIONNEL, MODULARISATION } from '../../donnees/innopia.js';
import { urlDeLaPhase } from '../logique/navigation.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.23';
import { rendreSectionEnBref, rendreSectionPourquoi } from './accueil-en-bref.js?v=9.23';
import { rendreSectionReperes } from './accueil-pourquoi.js?v=9.23';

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
      <svg viewBox="0 0 640 156" class="schema-svg modularisation-rncp-svg" focusable="false">
        <!-- Ligne 1 : Formation (RNCP) → Blocs → Modules -->
        <g class="rncp-noeud">
          <rect x="4" y="6" width="320" height="48" rx="12" fill="var(--couleur-surface-sombre)" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.8" />
          <text x="164" y="27" text-anchor="middle" font-size="15.5" font-weight="700" fill="#F8F8FC">Formation</text>
          <text x="164" y="45" text-anchor="middle" font-size="13" font-weight="600" fill="var(--couleur-texte-secondaire-sombre)">Référentiel de certification (RNCP)</text>
        </g>

        <g class="rncp-lien">
          <line x1="328" y1="30" x2="346" y2="30" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="2" stroke-linecap="round" />
          <polyline points="341 24 347 30 341 36" fill="none" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </g>

        <g class="rncp-noeud">
          <rect x="352" y="10" width="114" height="40" rx="10" fill="var(--couleur-surface-sombre)" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.8" />
          <text x="409" y="35" text-anchor="middle" font-size="15" font-weight="700" fill="#F8F8FC">Blocs</text>
        </g>

        <g class="rncp-lien">
          <line x1="470" y1="30" x2="488" y2="30" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="2" stroke-linecap="round" />
          <polyline points="483 24 489 30 483 36" fill="none" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </g>

        <g class="rncp-noeud">
          <rect x="494" y="10" width="142" height="40" rx="10" fill="#1E1E34" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.8" />
          <text x="565" y="35" text-anchor="middle" font-size="15" font-weight="700" fill="#F8F8FC">Modules</text>
        </g>

        <!-- Rameau depuis Modules vers les attributs du module -->
        <g class="rncp-lien">
          <line x1="565" y1="50" x2="565" y2="66" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.8" stroke-linecap="round" />
          <line x1="90" y1="66" x2="565" y2="66" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.6" stroke-linecap="round" />
          <line x1="90" y1="66" x2="90" y2="76" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.6" />
          <line x1="326" y1="66" x2="326" y2="76" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.6" />
          <line x1="556" y1="66" x2="556" y2="76" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.6" />
        </g>

        <!-- Attributs du module (termes exacts de MODULARISATION.principe) -->
        <g class="rncp-attribut">
          <rect x="4" y="76" width="172" height="32" rx="16" fill="#1E1E34" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.5" />
          <text x="90" y="97" text-anchor="middle" font-size="13.5" font-weight="600" fill="#F8F8FC">Compétences</text>
        </g>
        <g class="rncp-attribut">
          <rect x="190" y="76" width="272" height="32" rx="16" fill="#1E1E34" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.5" />
          <text x="326" y="97" text-anchor="middle" font-size="13.5" font-weight="600" fill="#F8F8FC">Place dans le parcours</text>
        </g>
        <g class="rncp-attribut">
          <rect x="476" y="76" width="160" height="32" rx="16" fill="#1E1E34" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.5" />
          <text x="556" y="97" text-anchor="middle" font-size="13.5" font-weight="600" fill="#F8F8FC">Objectifs</text>
        </g>
        <g class="rncp-attribut">
          <rect x="64" y="118" width="512" height="32" rx="16" fill="#1E1E34" stroke="var(--couleur-texte-secondaire-sombre)" stroke-width="1.5" />
          <text x="320" y="139" text-anchor="middle" font-size="13.5" font-weight="600" fill="#F8F8FC">Modalités de positionnement et d'évaluation</text>
        </g>
      </svg>
    </figure>
  `;
}

/**
 * Construit la section sombre « Nouvelle posture » (`GESTE_PROFESSIONNEL`
 * et `MODULARISATION.principe` ; les champs `avant`, `processus` et `apres`
 * restent conservés dans `donnees/innopia.js` sans être affichés).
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
        <h2 id="titre-ce-qui-change">${echapperHtml(TITRE_POSTURE)}</h2>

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
  `;
}

/**
 * Construit la section claire de départ vers la phase 1 : Cadrer en pied de
 * `modularisation.html` (fond de page, après `#route-et-role`).
 *
 * @returns {string} Fragment HTML de départ vers Cadrer.
 */
function rendreDepartCadrer() {
  return `
    <section
      id="commencer-itineraire"
      class="section-bande section-fond-page"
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
              Découvrez comment une formation se découpe en blocs et en modules, parcourez la route des cinq phases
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
 * Monte la présentation, les repères puis la section sombre de l’accueil.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `index.html`.
 */
export function monterSectionsInnopia(conteneur) {
  if (!conteneur) return;
  conteneur.innerHTML = [rendreSectionEnBref(), rendreSectionReperes(), rendreSectionPourquoi()].join('');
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
 * Monte la section sombre « Nouvelle posture » sur `modularisation.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `modularisation.html`.
 */
export function monterSectionCeQuiChange(conteneur) {
  if (!conteneur) return;
  conteneur.innerHTML = rendreSectionCeQuiChange();
}

/**
 * Monte la section finale de départ vers Cadrer en bas de `modularisation.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `modularisation.html`.
 */
export function monterDepartCadrer(conteneur) {
  if (!conteneur) return;
  conteneur.innerHTML = rendreDepartCadrer();
}
