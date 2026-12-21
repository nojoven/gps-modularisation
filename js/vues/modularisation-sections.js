/**
 * ============================================================================
 *  VUES DE LA PAGE « LA MODULARISATION » — ENTRÉE, RAISONS & VOTRE MISSION
 * ============================================================================
 *  Monte depuis `donnees/page-modularisation.js` :
 *  - l'entrée de page et la carte « Fiche de route » (`monterEntreeModularisation`) ;
 *  - la section « Quatre raisons de transformer une formation » (`monterQuatreRaisons`) ;
 *  - la section « Votre mission », ses deux visuels SVG et, juste avant les
 *    cinq phases, la vidéo « La modularisation » (`monterVotreMission`).
 */

import {
  ENTREE_MODULARISATION,
  QUATRE_RAISONS,
  MISSION_MODULARISATION
} from '../../donnees/page-modularisation.js?v=9.36';
import { VIDEO_MODULARISATION } from '../../donnees/medias.js?v=9.36';
import { pictogrammeSvg } from './pictogrammes.js?v=9.36';
import { rendreEncartVideo } from './video.js?v=9.36';
import {
  illustrationEntreeRouteSvg,
  illustrationCarteFormationSvg,
  illustrationCarteParcoursSvg
} from './modularisation-illustrations.js?v=9.36';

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
 * Monte l'entrée de `modularisation.html` (« Votre destination » + « Fiche de route »).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte `#modularisation-entree`.
 */
export function monterEntreeModularisation(conteneur) {
  if (!conteneur) return;

  const { surtitre, titre, chapeau, actionPrincipale, actionSecondaire, ficheRoute } =
    ENTREE_MODULARISATION;

  const etapesHtml = ficheRoute.etapes
    .map(
      (etape) => `
      <li class="fiche-route-etape fiche-route-etape-${echapperHtml(etape.type)}">
        <span class="fiche-route-jalon" aria-hidden="true"></span>
        <span class="fiche-route-corps">
          <span class="fiche-route-etiquette">${echapperHtml(etape.etiquette)}</span>
          <span class="fiche-route-valeur">${echapperHtml(etape.valeur)}</span>
        </span>
      </li>`
    )
    .join('');

  conteneur.innerHTML = `
    <section
      class="section-bande section-entree-modularisation"
      aria-labelledby="titre-modularisation"
    >
      <svg
        class="entree-mod-paysage-svg"
        viewBox="0 0 1440 460"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <g fill="none" stroke-linecap="round">
          <path d="M-60 390 C210 310 430 420 710 330 C980 245 1190 320 1500 215" stroke="var(--phase-1)" stroke-opacity="0.13" stroke-width="1.5" />
          <path d="M-60 280 C230 210 450 305 735 220 C1000 140 1210 210 1500 110" stroke="var(--phase-2)" stroke-opacity="0.12" stroke-width="1.3" />
          <path d="M-60 165 C250 110 480 185 760 112 C1025 44 1230 100 1500 15" stroke="var(--phase-3)" stroke-opacity="0.11" stroke-width="1.2" />
          <ellipse cx="1230" cy="110" rx="185" ry="96" stroke="var(--phase-5)" stroke-opacity="0.11" stroke-width="1.2" />
          <ellipse cx="170" cy="390" rx="165" ry="84" stroke="var(--phase-1)" stroke-opacity="0.10" stroke-width="1.2" />
        </g>
      </svg>

      <div class="conteneur entree-mod-contenu">
        <div class="entree-mod-grille">
          <div class="entree-mod-texte">
            <p class="hero-surtitre entree-mod-surtitre">
              ${pictogrammeSvg('marqueur', { taille: 16 })}
              <span>${echapperHtml(surtitre)}</span>
            </p>
            <h1 id="titre-modularisation" class="entree-mod-titre">
              ${echapperHtml(titre)}
            </h1>
            <p class="chapeau entree-mod-chapeau">
              ${echapperHtml(chapeau)}
            </p>
            <div class="entree-mod-actions">
              <a class="bouton bouton-principal" href="${echapperHtml(actionPrincipale.href)}">
                ${echapperHtml(actionPrincipale.libelle)}
              </a>
              <a class="bouton bouton-secondaire" href="${echapperHtml(actionSecondaire.href)}">
                ${pictogrammeSvg('marqueur', { taille: 18 })}
                <span>${echapperHtml(actionSecondaire.libelle)}</span>
              </a>
            </div>
          </div>

          <div role="note" class="fiche-route-carte" aria-label="${echapperHtml(ficheRoute.titre)}">
            <div class="fiche-route-carte-visuel">
              ${illustrationEntreeRouteSvg()}
            </div>
            <div class="fiche-route-corps-bloc">
              <p class="fiche-route-titre">${echapperHtml(ficheRoute.titre)}</p>
              <ol class="fiche-route-liste">
                ${etapesHtml}
              </ol>
              <p class="fiche-route-regle">
                <span class="losange" aria-hidden="true"></span>
                <span>${echapperHtml(ficheRoute.regleControle)}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * Monte la section « Quatre raisons de transformer une formation » (fond blanc).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte `#modularisation-raisons`.
 */
export function monterQuatreRaisons(conteneur) {
  if (!conteneur) return;

  const cartesHtml = QUATRE_RAISONS.cartes
    .map(
      (carte) => `
      <li class="raison-carte raison-carte-teinte-${carte.teinte}">
        <span class="raison-carte-icone raison-icone-${carte.teinte}" aria-hidden="true">
          ${pictogrammeSvg(carte.picto, { taille: 24 })}
        </span>
        <div class="raison-carte-corps">
          <h3 class="raison-carte-titre">${echapperHtml(carte.titre)}</h3>
          <p class="raison-carte-texte">${echapperHtml(carte.texte)}</p>
        </div>
      </li>`
    )
    .join('');

  conteneur.innerHTML = `
    <section
      id="quatre-raisons"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-quatre-raisons"
    >
      <div class="conteneur">
        <p class="section-surtitre">${echapperHtml(QUATRE_RAISONS.surtitre)}</p>
        <h2 id="titre-quatre-raisons">${echapperHtml(QUATRE_RAISONS.titre)}</h2>
        <ul class="raisons-grille">
          ${cartesHtml}
        </ul>
      </div>
    </section>
  `;
}

/**
 * Monte la section « Votre mission » (fond blanc, avant la route et les rôles).
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte `#modularisation-mission`.
 */
export function monterVotreMission(conteneur) {
  if (!conteneur) return;

  const { surtitre, titre, paragraphe, encartEtiquette, encartTexte, lienRoles, visuels } =
    MISSION_MODULARISATION;

  const svgsVisuels = {
    'carte-formation': illustrationCarteFormationSvg(),
    'carte-parcours': illustrationCarteParcoursSvg()
  };

  const visuelsHtml = visuels
    .map(
      (visuel) => `
      <figure class="mission-visuel-carte">
        <div class="mission-visuel-cadre">
          ${svgsVisuels[visuel.id] ?? ''}
        </div>
        <figcaption class="mission-visuel-legende">
          <strong class="mission-visuel-titre">${echapperHtml(visuel.titre)}</strong>
          <span class="mission-visuel-desc">${echapperHtml(visuel.description)}</span>
        </figcaption>
      </figure>`
    )
    .join('');

  conteneur.innerHTML = `
    <section
      id="votre-mission"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-votre-mission"
    >
      <div class="conteneur">
        <div class="mission-grille">
          <div class="mission-texte-colonne">
            <p class="section-surtitre">${echapperHtml(surtitre)}</p>
            <h2 id="titre-votre-mission">${echapperHtml(titre)}</h2>
            <p class="mission-paragraphe">${echapperHtml(paragraphe)}</p>

            <div role="note" class="mission-encart" aria-label="Information importante sur l'étape 1">
              <span class="mission-encart-icone" aria-hidden="true">
                ${pictogrammeSvg('role', { taille: 20 })}
              </span>
              <p>
                <strong>${echapperHtml(encartEtiquette)}</strong>
                ${echapperHtml(encartTexte)}
              </p>
            </div>

            <div class="mission-actions">
              <a class="bouton bouton-secondaire" href="${echapperHtml(lienRoles.href)}">
                ${echapperHtml(lienRoles.libelle)}
              </a>
            </div>
          </div>

          <div class="mission-visuels-grille">
            ${visuelsHtml}
          </div>
        </div>
        ${rendreEncartVideo(VIDEO_MODULARISATION)}
      </div>
    </section>
  `;
}
