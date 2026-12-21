/**
 * ============================================================================
 *  STRUCTURE HTML D'UNE PAGE DE PHASE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Construit le balisage complet des sections d'une page de phase (1 à 5)
 *  en respectant le rythme alterné des fonds (`AGENTS.md § 2`).
 */

import { rendreEntreePhase } from './entree-phase.js?v=9.37';
import { VIDEOS } from '../../donnees/medias.js?v=9.37';
import { rendreVideo } from './video.js?v=9.37';
import { mailsPourPhase } from '../logique/fiches.js?v=9.37';
import { urlDeLaPhase } from '../logique/navigation.js?v=9.37';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=9.37';

import { echapperHtml } from './echapper-html.js?v=9.37';
import { BANDES_DESSINEES } from '../../donnees/bandes-dessinees.js?v=9.37';

/**
 * Construit le HTML complet de la page de phase (sans branchement d'événements).
 *
 * @param {object} params Données structurées de la phase.
 * @returns {string} Balisage HTML des sections de la page de phase.
 */
export function construireStructurePagePhase({
  phase,
  prec,
  suiv,
  chapeau,
  principeARetenir,
  aSectionSpecifique,
  titreSectionSpecifique,
  surtitreSectionSpecifique,
  aExempleConcret = false,
  aSuiteFin,
  video = VIDEOS[phase.id],
  differerVideo = false,
  avecEntree = true
}) {
  const debut = phase.etapes[0];
  const fin = phase.etapes.at(-1);
  const debutChapeauKit = mailsPourPhase(phase.id).length
    ? 'Les modèles de mails prêts à copier, et la liste'
    : 'La liste';

  const sectionSpecifiqueHtml = aSectionSpecifique
    ? `
      <section
        id="section-specifique-phase"
        class="section-bande section-fond-blanc"
        aria-labelledby="titre-section-specifique"
      >
        <div class="conteneur">
          <p class="section-surtitre">${echapperHtml(surtitreSectionSpecifique)}</p>
          <h2 id="titre-section-specifique">${echapperHtml(titreSectionSpecifique)}</h2>
          <div id="hote-section-specifique"></div>
        </div>
      </section>`
    : '';

  const sectionExempleHtml = aExempleConcret
    ? `
      <section
        id="exemple-concret"
        class="section-bande section-fond-teinte"
        aria-labelledby="titre-exemple-concret"
      >
        <div class="conteneur">
          <p class="section-surtitre">Après l'import dans l'espace INNOPIA</p>
          <h2 id="titre-exemple-concret">L'exemple concret : ce qui se passe une fois la formation importée (exemple fictif)</h2>
          <div id="hote-exemple-concret"></div>
        </div>
      </section>`
    : '';

  const lecteurVideo = rendreVideo(video);
  const sectionVideoHtml = lecteurVideo ? `
    <section
      id="video-phase"
      class="section-bande section-fond-teinte"
      aria-labelledby="titre-video-phase"
    >
      <div class="conteneur">
        <p class="section-surtitre">En vidéo</p>
        <h2 id="titre-video-phase">Comprendre la phase ${echapperHtml(phase.nom)} en un coup d'œil</h2>
        ${differerVideo ? `<template>${lecteurVideo}</template>` : lecteurVideo}
      </div>
    </section>` : '';

  return `
    ${avecEntree ? rendreEntreePhase(phase, chapeau) : ''}

    ${sectionVideoHtml}

    <!-- 3. Rangée du logigramme officiel en vue éclatée épinglée -->
    <section
      id="logigramme-phase"
      class="section-bande section-fond-blanc section-logigramme"
      aria-label="Logigramme de la phase ${echapperHtml(phase.nom)}"
    >
      <div class="conteneur" id="hote-logigramme"></div>
    </section>

    <!-- Sommaire fixé en haut au défilement après ouverture du logigramme -->
    <div id="hote-sommaire-fixe" class="logi-sommaire-hote"></div>

    <!-- 4. Vue éclatée de chaque étape + relais de livrable -->
    <section
      id="etapes-phase"
      class="section-bande section-fond-page"
      aria-labelledby="titre-etapes-detail"
    >
      <div class="conteneur">
        <p class="section-surtitre">Vue éclatée étape par étape</p>
        <h2 id="titre-etapes-detail">Qui fait quoi dans ${echapperHtml(phase.nom)}</h2>
        <div id="hote-etapes-eclatees"></div>
      </div>
    </section>

    <!-- 5. Explication propre à la phase, puis exemple concret sur Intégrer -->
    ${sectionSpecifiqueHtml}
    ${sectionExempleHtml}

    <!-- 6. Section sombre : Le principe à retenir -->
    <section
      id="principe-a-retenir"
      class="section-bande section-sombre"
      aria-labelledby="titre-principe-retenir"
    >
      <div class="conteneur principe-grille">
        <div>
          <p class="section-surtitre section-surtitre-sombre">Le principe à retenir</p>
          <h2 id="titre-principe-retenir" class="principe-titre">
            ${echapperHtml(principeARetenir.titre)}
          </h2>
          <p class="principe-texte">${echapperHtml(principeARetenir.texte)}</p>
        </div>
        <div class="principe-visuel" aria-hidden="true">
          <div class="principe-medaillon">
            <span class="principe-medaillon-num">0${phase.numero}</span>
            <span class="principe-medaillon-picto">
              ${pictogrammeSvg(pictoDeLaPhase(phase.numero), { taille: 34 })}
            </span>
            <span class="principe-medaillon-nom">${echapperHtml(phase.nom)}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. Modèles de mails et liste des pièces du kit -->
    <section
      id="pieces-du-kit"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-kit-phase"
    >
      <div class="conteneur">
        <p class="section-surtitre">Boîte à outils de la phase</p>
        <h2 id="titre-kit-phase">Les pièces du kit pour cette phase</h2>
        <p class="chapeau section-chapeau">
          ${debutChapeauKit} des pièces du kit de lancement qui outillent les étapes ${debut} à ${fin}.
        </p>
        <div id="hote-carrousel-kit"></div>
      </div>
    </section>

    <!-- 7b. Bande dessinée : une situation vécue, puis la question au lecteur -->
    ${BANDES_DESSINEES[phase.id] ? `
    <section
      id="bande-dessinee"
      class="section-bande section-fond-page"
      aria-labelledby="titre-bande-dessinee"
    >
      <div class="conteneur">
        <p class="section-surtitre">Mise en situation</p>
        <h2 id="titre-bande-dessinee">À votre place, que feriez-vous&nbsp;?</h2>
        <p class="chapeau section-chapeau">
          Lisez la scène case par case, choisissez votre réponse&nbsp;: le dénouement s'affiche ensuite.
        </p>
        <div id="hote-bande-dessinee"></div>
      </div>
    </section>` : ''}

    <!-- 8. Quiz de la phase -->
    <section
      id="quiz-phase"
      class="section-bande section-fond-teinte"
      aria-label="Quiz de la phase ${echapperHtml(phase.nom)}"
    >
      <div class="conteneur">
        <div id="hote-quiz-phase"></div>
      </div>
    </section>

    <!-- 8b. Section complémentaire de fin (mention DEPLOIEMENT sur Intégrer) -->
    ${aSuiteFin ? '<div id="hote-suite-fin"></div>' : ''}

    <!-- 9. Navigation vers la phase suivante ou la Vue d'ensemble -->
    <section
      class="section-bande section-fond-blanc"
      aria-label="Poursuivre l'itinéraire"
    >
      <div class="conteneur">
        <nav class="nav-phase-bas" aria-label="Navigation entre phases">
          ${
            prec
              ? `<a class="bouton bouton-secondaire" href="${urlDeLaPhase(prec.id)}">← Phase précédente : ${echapperHtml(prec.nom)}</a>`
              : `<a class="bouton bouton-secondaire" href="modularisation.html">← La modularisation</a>`
          }
          ${
            suiv
              ? `<a class="bouton bouton-principal" href="${urlDeLaPhase(suiv.id)}">Phase suivante : ${echapperHtml(suiv.nom)} →</a>`
              : `<a class="bouton bouton-principal" href="vue-ensemble.html">Vue d'ensemble : logigramme et quiz →</a>`
          }
        </nav>
      </div>
    </section>
  `;
}
