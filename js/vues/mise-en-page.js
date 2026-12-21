/**
 * ============================================================================
 *  ASSEMBLAGE DE LA MISE EN PAGE COMMUNE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Point d'entrée unique appelé par les huit pages pour monter l'en-tête fixe,
 *  le fil d'Ariane (hors accueil), le pied de page sombre, les boutons
 *  haut/bas de page et le sommaire latéral.
 */

import { monterEnteteEtAriane } from './entete.js?v=9.37';

/**
 * Affiche immédiatement l'en-tête et prépare le reste de la navigation.
 * @returns {Promise<Function>} Actualisation du sommaire après montage des sections.
 *
 * @param {{pageCourante: string}} options `'accueil'`, `'modularisation'`, `'vue-ensemble'` ou id de phase (`cadrer`…).
 */
export function initialiserMiseEnPage({ pageCourante }) {
  if (location.hash) surveillerGestes();
  document.addEventListener('keydown', suivreTabulation);
  document.body.classList.toggle('page-phase', pageCourante !== 'accueil');
  monterEnteteEtAriane({ pageCourante });
  const barre = document.createElement('div');
  barre.className = 'commandes-page';
  document.getElementById('entete-site').after(barre);
  return completerMiseEnPage(pageCourante, barre);
}

// L'en-tête et le contenu d'entrée peuvent déjà être lus pendant ces imports.
async function completerMiseEnPage(pageCourante, barre) {
  const [{ monterSommairePage }, { monterNavigationDefilement }, { monterPiedDePage }] = await Promise.all([
    import('./sommaire.js?v=9.37'),
    import('./defilement.js?v=9.37'),
    import('./pied-page.js?v=9.37')
  ]);
  monterPiedDePage({ pageCourante });
  // Une seule barre dans le flux sur écran étroit. Sur ordinateur ses
  // commandes occupent les deux marges, hors du contenu de lecture.
  const sommaire = monterSommairePage({ pageCourante, barre });
  monterNavigationDefilement(barre);
  return sommaire.rafraichir;
}

/**
 * Retrouve les ancres que le navigateur a cherchées avant le montage des sections.
 * @param {Promise<Function>} navigation Montage du sommaire qui règle les marges de défilement.
 */
export async function rejoindreAncre(navigation) {
  if (!location.hash || !attente) return;
  const initiale = attente;
  const rafraichir = await navigation;
  await document.fonts.ready;
  // La barre des étapes peut être apparue après le premier calcul du sommaire.
  rafraichir();
  const cible = document.getElementById(location.hash.slice(1));
  if (cible && attente === initiale) viserAncre(cible, 'instant');
}

let attente;

// Un nouveau geste du lecteur l'emporte toujours, même pendant un import.
function surveillerGestes() {
  attente?.abort();
  attente = new AbortController();
  const { signal } = attente;
  const annuler = () => {
    attente.abort();
    attente = null;
  };
  for (const type of ['wheel', 'pointerdown', 'touchstart', 'keydown', 'hashchange', 'pagehide']) {
    window.addEventListener(type, annuler, { signal, passive: true });
  }
  return signal;
}

/**
 * Suit le titre demandé tant que les montages différés déplacent sa section.
 * @param {HTMLElement} cible Titre du sommaire ou destination du lien direct.
 * @param {ScrollBehavior} comportement Défilement initial demandé.
 * @returns {void}
 */
export function viserAncre(cible, comportement) {
  const signal = surveillerGestes();
  const id = cible.id;
  const main = document.querySelector('main');
  const hauteur = () => main.getBoundingClientRect().height;
  let precedente = hauteur();
  cible.scrollIntoView({ behavior: comportement, block: 'start' });
  // Un montage peut aussi libérer de la place sous une cible en fin de page.
  const observation = new ResizeObserver(() => {
    const actuelle = hauteur();
    if (actuelle === precedente) return;
    precedente = actuelle;
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  observation.observe(main);
  signal.addEventListener('abort', () => observation.disconnect());
}

/** La tabulation native peut laisser un contrôle partiellement sous une barre. */
function suivreTabulation(evenement) {
  if (evenement.key !== 'Tab') return;
  requestAnimationFrame(() => {
    const cible = document.activeElement;
    if (!cible.closest('main, footer') || cible.closest('.logi-sommaire-hote')) return;
    const signal = surveillerGestes();
    const degager = () => {
      if (cible !== document.activeElement) return;
      const boite = cible.getBoundingClientRect();
      const marge = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 6;
      if (boite.top < marge || boite.top >= innerHeight) {
        window.scrollBy({ top: boite.top - marge, behavior: 'instant' });
      }
    };
    // Le kit et le quiz peuvent encore repousser le lien ciblé en pied de page.
    const observation = new ResizeObserver(degager);
    observation.observe(document.querySelector('main'));
    signal.addEventListener('abort', () => observation.disconnect());
    degager();
  });
}
