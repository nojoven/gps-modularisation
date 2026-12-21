/**
 * ============================================================================
 *  BANDE DESSINÉE INTERACTIVE D'UNE PAGE DE PHASE — GPS INNOPIA
 * ============================================================================
 *  Monte la bande de quatre cases : côte à côte sur grand écran, une case par
 *  vue dans un carrousel Splide jusqu'à 640 px. Le lecteur choisit, peut
 *  changer d'avis, puis valide : la quatrième case se révèle alors et reste
 *  affichée, que la réponse soit juste ou non.
 */

import { annoncerQuestion } from './focus-question.js?v=9.37';
import Splide from '../../vendor/splide/splide.esm.js';
import { BANDES_DESSINEES } from '../../donnees/bandes-dessinees.js?v=9.37';
import { preparerQuestion, corrigerReponse } from '../logique/quiz.js?v=9.37';
import { rendreBandeDessineeHtml, rendreRetourBandeHtml } from './bande-dessinee-rendu.js?v=9.37';

/**
 * Ouvre le carrousel jusqu'à 640 px et le détruit au-delà, où les quatre
 * cases tiennent côte à côte sans rien masquer.
 *
 * @param {HTMLElement} racine Élément `.splide` de la bande.
 * @returns {Splide} Instance montée.
 */
function monterCarrousel(racine) {
  const carrousel = new Splide(racine, {
    type: 'slide',
    mediaQuery: 'min',
    perPage: 1,
    perMove: 1,
    gap: '1rem',
    pagination: true,
    arrows: true,
    reducedMotion: { speed: 0, rewindSpeed: 0 },
    breakpoints: { 641: { destroy: true } },
    i18n: {
      prev: 'Case précédente',
      next: 'Case suivante',
      first: 'Aller à la première case',
      last: 'Aller à la dernière case',
      slideX: 'Aller à la case %s',
      pageX: 'Aller à la case %s',
      carousel: 'carrousel',
      slide: 'case',
      select: 'Choisir une case à afficher',
      slideLabel: '%s sur %s'
    }
  });
  return carrousel.mount();
}

/**
 * Monte la bande dessinée de la phase dans son hôte.
 *
 * @param {HTMLElement} hote Conteneur de la section.
 * @param {string} idPhase Identifiant de la phase.
 * @returns {boolean} `true` si une bande existe pour cette phase.
 */
export function monterBandeDessinee(hote, idPhase) {
  const bande = BANDES_DESSINEES[idPhase];
  if (!hote || !bande) return false;

  const question = preparerQuestion({ ...bande.question, phase: idPhase });
  hote.innerHTML = rendreBandeDessineeHtml(bande, question);

  const carrousel = monterCarrousel(hote.querySelector('.bd-bande'));
  const options = Array.from(hote.querySelectorAll('.bd-question input[type="radio"]'));
  const boutonValider = hote.querySelector('[data-action="valider"]');
  const zoneRetour = hote.querySelector('[data-zone="retour"]');

  /** Marque l'option cochée et autorise la validation. */
  const surChoix = () => {
    for (const option of options) {
      option.closest('.quiz-option').classList.toggle('est-selectionnee', option.checked);
    }
    boutonValider.disabled = !options.some((option) => option.checked);
  };

  /** Révèle la case du dénouement, qui reste affichée ensuite. */
  const reveler = () => {
    hote.querySelector('[data-zone="voile"]')?.remove();
    const denouement = hote.querySelector('[data-zone="denouement"]');
    if (!denouement || !denouement.hidden) return;
    denouement.hidden = false;
    denouement.classList.add('est-revelee');
    // Sur mobile, le carrousel amène la dernière case à l'écran.
    if (carrousel.state.is(Splide.STATES.IDLE)) carrousel.go(carrousel.length - 1);
  };

  /** Corrige la réponse, affiche le retour et fige les options. */
  const valider = () => {
    const choisie = options.find((option) => option.checked);
    if (!choisie) return;
    const correction = corrigerReponse(question, Number(choisie.value));
    for (const option of options) {
      option.disabled = true;
      const index = Number(option.value);
      const etiquette = option.closest('.quiz-option');
      etiquette.classList.toggle('est-bonne', index === correction.indexBonne);
      etiquette.classList.toggle('est-fausse', index === correction.indexChoisi && !correction.estJuste);
    }
    boutonValider.hidden = true;
    zoneRetour.innerHTML = rendreRetourBandeHtml(correction);
    reveler();
    annoncerQuestion(zoneRetour.querySelector('.quiz-retour'));
  };

  /** Rouvre la question sans masquer le dénouement déjà vu. */
  const reessayer = () => {
    for (const option of options) {
      option.disabled = false;
      option.checked = false;
      option.closest('.quiz-option').classList.remove('est-bonne', 'est-fausse', 'est-selectionnee');
    }
    zoneRetour.innerHTML = '';
    boutonValider.hidden = false;
    boutonValider.disabled = true;
    annoncerQuestion(hote.querySelector('.quiz-question'));
  };

  hote.addEventListener('change', (evenement) => {
    if (evenement.target.matches('.bd-question input[type="radio"]')) surChoix();
  });
  hote.addEventListener('click', (evenement) => {
    const action = evenement.target.closest('[data-action]')?.dataset.action;
    if (action === 'valider') valider();
    if (action === 'reessayer') reessayer();
  });
  return true;
}
