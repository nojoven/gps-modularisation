/**
 * ============================================================================
 *  VUES ACCUEIL — PRÉSENTATION D'INNOPIA (SECTIONS 2, 3 ET 6)
 * ============================================================================
 *  Rend les sections éditoriales de `index.html` depuis `donnees/innopia.js` :
 *  - Section 2 (`#innopia-en-bref`) : `EN_BREF`, carte officielle de la
 *    Normandie + 4 centres (`CENTRES`), `TROIS_TEMPS` en 3 panneaux éclatés,
 *    et bandeau sombre intégré portant `REGLE_IA` et `TROIS_TEMPS[1]` ;
 *  - Section 3 (`#pourquoi-innopia`) : `CONSTAT`, citations `RAISON_D_ETRE`
 *    et `AMBITION`, frise `HISTORIQUE`, `LECON_INNOPIA_1`, puis rangée
 *    compacte de 4 pictogrammes `CE_QUE_CE_N_EST_PAS` sous la frise ;
 *  - Section 6 (`#ce-qui-change`) : `GESTE_PROFESSIONNEL`, `MODULARISATION`
 *    et bloc final « Commencer l'itinéraire → » vers la phase Cadrer.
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
import { urlDeLaPhase } from '../logique/navigation.js';
import { pictogrammeSvg } from './pictogrammes.js?v=8.1';
import { CARTE_NORMANDIE_SVG } from './carte-normandie.js?v=8.1';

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

/** Pictogrammes distincts associés dans l'ordre aux 4 cartes `CE_QUE_CE_N_EST_PAS`. */
const PICTOS_MYTHES = Object.freeze([
  'mythe-label',
  'mythe-hybride',
  'mythe-duree',
  'mythe-organisation'
]);

/**
 * Construit la section 2 : « INNOPIA en bref », incluant la carte des centres,
 * les trois temps et le bandeau sombre dédié à `REGLE_IA`.
 *
 * @returns {string} Fragment HTML de la section 2.
 */
function rendreSectionEnBref() {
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

/**
 * Construit la section 3 : « Pourquoi INNOPIA », la frise `HISTORIQUE`,
 * `LECON_INNOPIA_1` et la rangée compacte de quatre pictogrammes
 * « Ce qu'INNOPIA n'est pas ».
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

  const mythesHtml = CE_QUE_CE_N_EST_PAS.map((phrase, index) => {
    const separateur = phrase.indexOf(':');
    const entete =
      separateur !== -1 ? phrase.slice(0, separateur).trim() : phrase;
    const suite = separateur !== -1 ? phrase.slice(separateur + 1).trim() : '';
    const picto = PICTOS_MYTHES[index] ?? 'mythe-label';

    return `
      <li class="mythe-compact-item">
        <span class="carte-mythe-icone carte-mythe-icone-${index + 1}" aria-hidden="true">
          ${pictogrammeSvg(picto, { taille: 20 })}
        </span>
        <h4 class="mythe-compact-titre">${echapperHtml(entete)}</h4>
        ${suite ? `<p class="mythe-compact-texte">${echapperHtml(suite)}</p>` : ''}
      </li>`;
  }).join('');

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

        <!-- Rangée compacte « Ce qu'INNOPIA n'est pas » intégrée sous la frise -->
        <div id="ce-que-ce-nest-pas" class="mythes-rangee-bloc">
          <h3 class="mythes-rangee-titre">Ce qu'INNOPIA n'est pas</h3>
          <ul class="mythes-rangee-compacte">
            ${mythesHtml}
          </ul>
        </div>
      </div>
    </section>
  `;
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
