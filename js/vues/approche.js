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
  // Le sommaire et les liens directs connaissent le titre avant le chargement du jeu.
  const titre = document.createElement('h2');
  titre.textContent = options.titre;
  hote.append(titre);
  aApproche(section, async () => {
    const { monterQuiz } = await import('./quiz.js?v=9.36');
    const actif = document.activeElement === titre;
    monterQuiz(hote, options);
    const nouveauTitre = hote.querySelector('h2');
    // Le sommaire attribue le même identifiant au titre provisoire ou définitif.
    if (titre.id) nouveauTitre.id = titre.id;
    if (actif) {
      nouveauTitre.tabIndex = -1;
      nouveauTitre.focus({ preventScroll: true });
    }
  });
}
