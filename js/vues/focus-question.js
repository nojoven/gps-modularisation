/** Gestion commune du focus des quiz et bandes dessinées. */

/**
 * Rend la question ou le retour accessible sans recentrer toute la page.
 * @param {HTMLElement} cible Message, légende ou bilan à annoncer.
 * @returns {void}
 */
export function annoncerQuestion(cible) {
  cible.tabIndex = -1;
  cible.focus({ preventScroll: true });
  cible.scrollIntoView({ block: 'nearest', behavior: 'auto' });
}
