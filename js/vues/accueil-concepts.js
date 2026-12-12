/**
 * ============================================================================
 *  VUE — SECTION « COMPRENDRE LA MODULARISATION » (BRIQUES MODULAIRES)
 * ============================================================================
 *  Affiche directement sur `modularisation.html` la vue éclatée des briques
 *  génériques (`accueil-briques.js`), sans système d'onglets (la rotation a
 *  été retirée et l'exemple concret vit désormais sur `phase-5-integrer.html`).
 */

import { rendrePanneauBriques } from './accueil-briques.js?v=9.0';

/**
 * Monte la section « Comprendre la modularisation » dans `conteneur`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `modularisation.html`.
 */
export function monterSectionsConcepts(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = `
    <section
      id="comprendre-modularisation"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-comprendre-modularisation"
      data-anim-section="lego"
    >
      <div class="conteneur">
        <p class="section-surtitre">Ce que l'on construit</p>
        <h2 id="titre-comprendre-modularisation">Comprendre la modularisation</h2>
        <p class="chapeau section-chapeau">
          Une formation conçue d'un seul tenant se décompose en briques autonomes :
          selon les acquis de chacun, des parcours différents assemblent les briques
          nécessaires pour atteindre la <strong>même certification</strong>.
        </p>

        ${rendrePanneauBriques()}
      </div>
    </section>
  `;
}
