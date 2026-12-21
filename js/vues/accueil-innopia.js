/** Assemble les sections de l’accueil et les transitions vers la modularisation et Cadrer. */

import { TITRE_POSTURE } from '../../donnees/page-modularisation.js?v=9.33';
import { GESTE_PROFESSIONNEL, MODULARISATION } from '../../donnees/innopia.js?v=9.33';
import { urlDeLaPhase } from '../logique/navigation.js?v=9.33';
import { pictogrammeSvg } from './pictogrammes.js?v=9.33';
import { rendreSectionEnBref, rendreSectionPourquoi } from './accueil-en-bref.js?v=9.33';
import { rendreSectionReperes } from './accueil-pourquoi.js?v=9.33';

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
 * Le texte HTML peut revenir à la ligne sans réduire le dessin.
 * Les trois groupes animés gardent le même ordre et les mêmes effectifs.
 * @returns {string} Schéma de découpage RNCP.
 */
function rendreSchemaDecoupageRncp() {
  return `
    <figure class="modularisation-schema-visuel" aria-hidden="true">
      <div class="rncp-chaine">
        <div class="rncp-noeud rncp-formation">
          <strong>Formation</strong>
          <span>Référentiel de certification (RNCP)</span>
        </div>
        <span class="rncp-lien rncp-fleche"></span>
        <div class="rncp-noeud rncp-blocs"><strong>Blocs</strong></div>
        <span class="rncp-lien rncp-fleche"></span>
        <div class="rncp-noeud rncp-modules"><strong>Modules</strong></div>
      </div>
      <svg class="rncp-lien rncp-rameau" viewBox="0 0 640 30" preserveAspectRatio="none" focusable="false">
        <path d="M566 0 V16 H90 V30 M320 16 V30 M550 16 V30" fill="none"
          stroke="var(--couleur-lien-sur-sombre)" stroke-width="1.6" vector-effect="non-scaling-stroke" />
      </svg>
      <div class="rncp-attributs">
        <div class="rncp-attribut">Compétences</div>
        <div class="rncp-attribut">Place dans le parcours</div>
        <div class="rncp-attribut rncp-objectifs">Objectifs</div>
        <div class="rncp-attribut rncp-modalites">Modalités de positionnement et d'évaluation</div>
      </div>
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
