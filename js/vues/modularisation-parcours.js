/**
 * ============================================================================
 *  VUE — SECTION « DU MÊME PARCOURS POUR TOUS AU PARCOURS DE CHACUN »
 * ============================================================================
 *  Remplace l'ancienne section des briques en conservant l'ancre
 *  `#comprendre-modularisation`. Rend depuis `donnees/page-modularisation.js` :
 *  - l'en-tête éditorial et l'illustration SVG maison avec sa légende ;
 *  - la scène animable (3 apprenants × 6 modules M1 à M6, blocs reliés et
 *    certification commune), dotée des commandes Pause, Rejouer et Passer ;
 *  - la légende des 4 états (pictogramme + motif + couleur) ;
 *  - les 5 temps affichés en entier (équivalent texte complet et interactif) ;
 *  - la note pédagogique sous l'animation.
 */

import { PARCOURS_ADAPTE } from '../../donnees/page-modularisation.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.11';
import { illustrationParcoursHeroSvg } from './modularisation-illustrations.js?v=9.11';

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
 * Construit les pastilles M1 à M6 d'une ligne apprenant (2 blocs de 3 modules).
 *
 * @param {number} indexApprenant Indice 0..2 de l'apprenant.
 * @returns {string} HTML des deux groupes de modules.
 */
function rendreModulesApprenant(indexApprenant) {
  const rendreBloc = (indices, numeroBloc) => {
    const pills = indices
      .map((idxMod) => {
        const code = PARCOURS_ADAPTE.modules[idxMod];
        return `
          <span
            class="parcours-module"
            data-parcours-module
            data-apprenant="${indexApprenant}"
            data-module="${idxMod}"
            data-etat="a-suivre"
          >
            <span class="parcours-module-picto" data-module-picto aria-hidden="true">
              ${pictogrammeSvg('etat-suivre', { taille: 15 })}
            </span>
            <span class="parcours-module-code">${echapperHtml(code)}</span>
            <span class="sr-seulement" data-module-etat-sr>à suivre</span>
          </span>`;
      })
      .join('<span class="parcours-lien-mod" aria-hidden="true"></span>');

    return `
      <span class="parcours-bloc-modules" data-parcours-bloc="${numeroBloc}">
        <span class="parcours-bloc-etiquette" aria-hidden="true">Bloc ${numeroBloc}</span>
        <span class="parcours-bloc-rangee">${pills}</span>
      </span>`;
  };

  return `
    ${rendreBloc([0, 1, 2], 1)}
    <span class="parcours-lien-blocs" aria-hidden="true"></span>
    ${rendreBloc([3, 4, 5], 2)}
  `;
}

/**
 * Monte la section `#comprendre-modularisation` (« Du même parcours pour tous
 * au parcours de chacun ») sur `modularisation.html`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte `#modularisation-parcours`.
 */
export function monterSectionParcoursAdapte(conteneur) {
  if (!conteneur) return;

  const lignesApprenantsHtml = PARCOURS_ADAPTE.apprenants
    .map(
      (nom, index) => `
      <li class="parcours-ligne" data-parcours-ligne="${index}">
        <div class="parcours-apprenant">
          <span class="parcours-apprenant-picto" aria-hidden="true">
            ${pictogrammeSvg('role', { taille: 18 })}
          </span>
          <span class="parcours-apprenant-nom">${echapperHtml(nom)}</span>
        </div>
        <div class="parcours-modules-flux" role="group" aria-label="Modules pour ${echapperHtml(nom)}">
          ${rendreModulesApprenant(index)}
        </div>
        <div class="parcours-arrivee-cellule">
          <span class="parcours-certification-puce" data-parcours-cert>
            ${pictogrammeSvg('etat-acquis', { taille: 16 })}
            <span>Certification</span>
          </span>
        </div>
      </li>`
    )
    .join('');

  const legendeEtatsHtml = PARCOURS_ADAPTE.etats
    .map(
      (etat) => `
      <li class="parcours-legende-item">
        <span class="parcours-legende-temoin parcours-etat-${echapperHtml(etat.id)}" aria-hidden="true">
          ${pictogrammeSvg(etat.picto, { taille: 15 })}
        </span>
        <span class="parcours-legende-libelle">${echapperHtml(etat.libelle)}</span>
      </li>`
    )
    .join('');

  const tempsHtml = PARCOURS_ADAPTE.temps
    .map((phrase, index) => {
      const point = phrase.indexOf('.');
      const amorce = point !== -1 ? phrase.slice(0, point + 1) : phrase;
      const suite = point !== -1 ? phrase.slice(point + 1).trim() : '';
      return `
        <li class="parcours-temps-item" data-parcours-temps="${index}">
          <button
            type="button"
            class="parcours-temps-btn"
            data-parcours-aller="${index}"
            aria-current="${index === 0 ? 'step' : 'false'}"
          >
            <span class="parcours-temps-num" aria-hidden="true">0${index + 1}</span>
            <span class="parcours-temps-texte">
              <strong>${echapperHtml(amorce)}</strong>${suite ? ` ${echapperHtml(suite)}` : ''}
            </span>
          </button>
        </li>`;
    })
    .join('');

  conteneur.innerHTML = `
    <section
      id="comprendre-modularisation"
      class="section-bande section-fond-teinte"
      aria-labelledby="titre-comprendre-modularisation"
    >
      <div class="conteneur">
        <div class="parcours-intro-grille">
          <div class="parcours-intro-texte">
            <p class="section-surtitre">${echapperHtml(PARCOURS_ADAPTE.surtitre)}</p>
            <h2 id="titre-comprendre-modularisation">${echapperHtml(PARCOURS_ADAPTE.titre)}</h2>
            <p class="chapeau parcours-chapeau">${echapperHtml(PARCOURS_ADAPTE.chapeau)}</p>
          </div>

          <figure class="parcours-hero-figure">
            ${illustrationParcoursHeroSvg()}
            <figcaption class="parcours-hero-legende">
              ${echapperHtml(PARCOURS_ADAPTE.legendeVisuel)}
            </figcaption>
          </figure>
        </div>

        <div class="parcours-scene" data-parcours-scene data-etape-active="0">
          <div class="parcours-scene-entete">
            <div class="parcours-scene-titres">
              <p class="parcours-scene-surtitre">
                ${pictogrammeSvg('raison-pratiques', { taille: 17 })}
                <span>${echapperHtml(PARCOURS_ADAPTE.titreAnimation)}</span>
              </p>
              <div class="parcours-badges-ligne">
                <span class="parcours-badge-initial">${echapperHtml(PARCOURS_ADAPTE.badgeInitial)}</span>
                <span class="parcours-badge-temps" data-parcours-indicateur aria-live="polite">
                  Temps 1 sur 5
                </span>
              </div>
            </div>

            <div class="parcours-commandes" role="group" aria-label="Commandes de l'animation">
              <button
                type="button"
                class="bouton bouton-secondaire bouton-petit parcours-cmd-btn"
                data-parcours-action="pause"
                aria-pressed="false"
              >
                ${pictogrammeSvg('pause', { taille: 16 })}
                <span>Pause</span>
              </button>
              <button
                type="button"
                class="bouton bouton-secondaire bouton-petit parcours-cmd-btn"
                data-parcours-action="rejouer"
              >
                ${pictogrammeSvg('rejouer', { taille: 16 })}
                <span>Rejouer</span>
              </button>
              <button
                type="button"
                class="bouton bouton-secondaire bouton-petit parcours-cmd-btn"
                data-parcours-action="passer"
              >
                ${pictogrammeSvg('passer', { taille: 16 })}
                <span>Passer</span>
              </button>
            </div>
          </div>

          <ul class="parcours-matrice" aria-label="Évolution des parcours des trois apprenants fictifs sur les modules M1 à M6">
            ${lignesApprenantsHtml}
          </ul>

          <ul class="parcours-legende-etats" aria-label="Légende des états de module">
            ${legendeEtatsHtml}
          </ul>

          <ol class="parcours-temps-liste" aria-label="Les cinq temps de l'animation">
            ${tempsHtml}
          </ol>

          <p class="parcours-note">${echapperHtml(PARCOURS_ADAPTE.note)}</p>
        </div>
      </div>
    </section>
  `;
}
