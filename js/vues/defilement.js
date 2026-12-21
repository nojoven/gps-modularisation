/**
 * ============================================================================
 *  NAVIGATION RAPIDE HAUT / BAS DE PAGE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Monte deux boutons ronds empilés (44 × 44 px) dans la marge ou la barre sur
 *  les huit pages :
 *  - « Haut de page » : n'apparaît qu'après un écran de défilement ;
 *  - « Bas de page » : disparaît à l'approche du bas de la page.
 *  Défilement doux en mode normal, instantané si les animations sont réduites.
 */

import { pictogrammeSvg } from './pictogrammes.js?v=9.37';

/**
 * Indique si les animations sont réduites (interrupteur global ou système).
 *
 * @returns {boolean} `true` si le défilement doit être instantané.
 */
function estAnimationReduite() {
  return (
    document.documentElement.classList.contains('animations-reduites') ||
    Boolean(
      window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  );
}

/**
 * Monte les commandes de défilement une seule fois par page.
 * @param {HTMLElement} barre Conteneur commun avec le sommaire.
 *
 * @returns {{detruire: () => void}} Contrôleur de nettoyage.
 */
export function monterNavigationDefilement(barre = document.body) {
  if (document.getElementById('nav-defilement-flottante')) {
    return { detruire() {} };
  }

  const conteneur = document.createElement('div');
  conteneur.id = 'nav-defilement-flottante';
  conteneur.className = 'nav-defilement-flottante';
  conteneur.setAttribute('role', 'navigation');
  conteneur.setAttribute('aria-label', 'Défilement rapide dans la page');

  conteneur.innerHTML = `
    <button
      type="button"
      class="bouton-flottant-rond est-masque"
      data-action="haut-page"
      aria-label="Haut de page"
      data-infobulle="Haut de page"
      tabindex="-1"
      aria-hidden="true"
    >
      ${pictogrammeSvg('fleche-haut', { taille: 20 })}
    </button>
    <button
      type="button"
      class="bouton-flottant-rond"
      data-action="bas-page"
      aria-label="Bas de page"
      data-infobulle="Bas de page"
    >
      ${pictogrammeSvg('fleche-bas', { taille: 20 })}
    </button>
  `;

  barre.appendChild(conteneur);

  const boutonHaut = conteneur.querySelector('[data-action="haut-page"]');
  const boutonBas = conteneur.querySelector('[data-action="bas-page"]');

  // Dans le flux, le retour en haut doit rester accessible au bout de la page.
  const etroit = window.matchMedia('(width < 1025px)');
  const placerRetour = () => {
    if (etroit.matches) document.body.append(boutonHaut);
    else conteneur.prepend(boutonHaut);
  };
  placerRetour();
  etroit.addEventListener('change', placerRetour);

  /** Met à jour la visibilité des deux boutons selon la position de défilement. */
  const actualiserVisibilite = () => {
    const defilement = window.scrollY;
    const hauteurFenetre = window.innerHeight;
    const hauteurDocument = document.documentElement.scrollHeight;

    const afficherHaut = defilement >= hauteurFenetre;
    const afficherBas = defilement + hauteurFenetre < hauteurDocument - 80;

    if (boutonHaut) {
      boutonHaut.classList.toggle('est-masque', !afficherHaut);
      boutonHaut.setAttribute('aria-hidden', String(!afficherHaut));
      boutonHaut.tabIndex = afficherHaut ? 0 : -1;
    }

    if (boutonBas) {
      boutonBas.classList.toggle('est-masque', !afficherBas);
      boutonBas.setAttribute('aria-hidden', String(!afficherBas));
      boutonBas.tabIndex = afficherBas ? 0 : -1;
    }
  };

  boutonHaut?.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: estAnimationReduite() ? 'auto' : 'smooth'
    });
  });

  boutonBas?.addEventListener('click', () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: estAnimationReduite() ? 'auto' : 'smooth'
    });
  });

  const taille = new ResizeObserver(actualiserVisibilite);
  taille.observe(document.body);
  actualiserVisibilite();
  window.addEventListener('scroll', actualiserVisibilite, { passive: true });
  window.addEventListener('resize', actualiserVisibilite, { passive: true });

  return {
    detruire() {
      window.removeEventListener('scroll', actualiserVisibilite);
      window.removeEventListener('resize', actualiserVisibilite);
      taille.disconnect();
      etroit.removeEventListener('change', placerRetour);
      boutonHaut.remove();
      conteneur.remove();
    }
  };
}
