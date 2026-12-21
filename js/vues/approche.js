/** Montage unique des composants hors écran, y compris en accès direct par ancre. */

/** @param {Element|null} cible Section à surveiller. @param {Function} monter Montage à déclencher. */
export function aApproche(cible, monter) {
  if (!cible) return;
  if (!window.IntersectionObserver) return monter();
  const observation = new IntersectionObserver(entrees => {
    if (!entrees.some(entree => entree.isIntersecting)) return;
    observation.disconnect();
    monter();
  }, { rootMargin: '600px 0px' });
  observation.observe(cible);
}

/** @param {HTMLElement} hote Conteneur du quiz. @param {object} options Configuration de la page. */
export function preparerQuiz(hote, options) {
  const section = hote.closest('section');
  aApproche(section, async () => {
    const position = scrollY;
    const { monterQuiz } = await import('./quiz.js?v=9.35');
    monterQuiz(hote, options);
    // Avant le montage, la fin de page peut limiter le déplacement vers le quiz.
    const cible = document.getElementById(location.hash.slice(1));
    if (cible && section.contains(cible) && scrollY === position) {
      cible.scrollIntoView({ behavior: 'instant' });
    }
  });
}
