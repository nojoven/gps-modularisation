/**
 * ============================================================================
 *  ASSEMBLAGE DE LA MISE EN PAGE COMMUNE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Point d'entrée unique appelé par les huit pages pour monter l'en-tête fixe,
 *  le fil d'Ariane (hors accueil), le pied de page sombre, les boutons
 *  haut/bas de page et le sommaire latéral.
 */

import { monterEnteteEtAriane } from './entete.js?v=9.33';

/**
 * Affiche immédiatement l'en-tête et prépare le reste de la navigation.
 * @returns {Promise<void>} Résolue après le montage du sommaire et du pied de page.
 *
 * @param {{pageCourante: string}} options `'accueil'`, `'modularisation'`, `'vue-ensemble'` ou id de phase (`cadrer`…).
 */
export function initialiserMiseEnPage({ pageCourante }) {
  document.body.classList.toggle('page-phase', pageCourante !== 'accueil');
  monterEnteteEtAriane({ pageCourante });
  return completerMiseEnPage(pageCourante);
}

// L'en-tête et le contenu d'entrée peuvent déjà être lus pendant ces imports.
async function completerMiseEnPage(pageCourante) {
  const [{ monterSommairePage }, { monterNavigationDefilement }, { monterPiedDePage }] = await Promise.all([
    import('./sommaire.js?v=9.33'),
    import('./defilement.js?v=9.33'),
    import('./pied-page.js?v=9.33')
  ]);
  monterPiedDePage({ pageCourante });
  // Une seule barre dans le flux sur écran étroit. Sur ordinateur ses
  // commandes occupent les deux marges, hors du contenu de lecture.
  const barre = document.createElement('div');
  barre.className = 'commandes-page';
  document.getElementById('entete-site').after(barre);
  monterSommairePage({ pageCourante, barre });
  monterNavigationDefilement(barre);
}

/**
 * Retrouve les ancres que le navigateur a cherchées avant le montage des sections.
 * @param {Promise<void>} navigation Montage du sommaire qui règle les marges de défilement.
 */
export async function rejoindreAncre(navigation) {
  if (!location.hash) return;
  await navigation;
  await document.fonts.ready;
  const cible = document.getElementById(location.hash.slice(1));
  if (cible && !window.scrollY) cible.scrollIntoView({ behavior: 'instant' });
}
