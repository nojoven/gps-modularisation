/** Fondu facultatif, sans état d'attente ni style persistant. */

/** Observe une fois les éléments initialement hors écran. */
export function fondreAuDefilement(racine, selecteur) {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const systeme = matchMedia('(prefers-reduced-motion: reduce)');
  const reduit = () => systeme.matches || document.documentElement.classList.contains('animations-reduites');
  const actifs = new Set();
  function interrompre() {
    if (reduit()) actifs.forEach(animation => animation.cancel());
  }
  systeme.addEventListener('change', interrompre);
  window.addEventListener('gps:animations-changees', interrompre);

  let premiereObservation = true;
  const observation = new IntersectionObserver(entrees => {
    for (const { target, isIntersecting } of entrees) {
      if (!isIntersecting) continue;
      observation.unobserve(target);
      if (premiereObservation || reduit()) continue;
      const animation = target.animate(
        [{ opacity: 0.65, transform: 'translateY(8px)' }, {}],
        { duration: 250, easing: 'ease-out' }
      );
      actifs.add(animation);
      animation.onfinish = animation.oncancel = () => actifs.delete(animation);
    }
    premiereObservation = false;
  });
  racine.querySelectorAll(selecteur).forEach(element => observation.observe(element));
}
