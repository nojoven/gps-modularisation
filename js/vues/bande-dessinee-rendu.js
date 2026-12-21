/**
 * ============================================================================
 *  GABARITS HTML DE LA BANDE DESSINÉE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures, sans DOM : la bande de quatre cases (texte en HTML posé
 *  sur des images sans texte) et la question qui révèle la quatrième case.
 *  Le contrôleur `js/vues/bande-dessinee.js` branche les interactions.
 */

import { lierPonctuation, sourceLisible } from '../logique/typographie.js?v=9.37';
import { ROLES } from '../../donnees/processus.js?v=9.37';
import { echapperHtml } from './echapper-html.js?v=9.37';

/** Libellé officiel de chaque rôle, pour nommer qui parle dans les bulles. */
const LIBELLES_ROLES = new Map(ROLES.map((role) => [role.id, role.libelle]));

/**
 * Rend une bulle de parole ou de pensée, ouverte par le nom du rôle.
 *
 * @param {{genre: string, role: string, texte: string}} bulle Bulle à afficher.
 * @returns {string} HTML de la bulle.
 */
function rendreBulle({ genre, role, texte }) {
  const estPensee = genre === 'pensee';
  const libelle = LIBELLES_ROLES.get(role) ?? role;
  const annonce = estPensee ? `${libelle} pense` : libelle;
  return `
    <p class="bd-bulle ${estPensee ? 'bd-bulle-pensee' : 'bd-bulle-parole'}">
      <strong>${echapperHtml(annonce)}\u00a0:</strong> ${echapperHtml(lierPonctuation(texte))}
    </p>`;
}

/**
 * Rend l'illustration d'une case, ou un cadre provisoire tant qu'elle manque.
 *
 * @param {object} laCase Case issue de `donnees/bandes-dessinees.js`.
 * @returns {string} HTML de l'image ou du cadre provisoire.
 */
function rendreImage(laCase) {
  if (!laCase.image) {
    return `<div class="bd-image bd-image-provisoire" role="img" aria-label="${echapperHtml(laCase.alt)}">
      <span>Illustration à venir</span>
    </div>`;
  }
  return `<img class="bd-image" src="${echapperHtml(laCase.image)}" alt="${echapperHtml(laCase.alt)}"
    width="600" height="600" loading="lazy" decoding="async">`;
}

/**
 * Rend une case de la bande. La quatrième case reste voilée tant que la
 * réponse n'est pas validée.
 *
 * @param {object} laCase Case à rendre.
 * @param {number} index Position de la case (0 à 3).
 * @param {number} total Nombre de cases.
 * @returns {string} HTML de la diapositive neutre.
 */
function rendreCase(laCase, index, total) {
  const estDenouement = index === total - 1;
  // Dans la case de la question (l'avant-dernière), la réplique de la scène
  // vient d'abord et la légende « À sa place, que faites-vous ? » la clôt,
  // juste avant la question posée sous la bande.
  const estQuestion = index === total - 2;
  const legende = laCase.legende ? `<p class="bd-legende">${echapperHtml(lierPonctuation(laCase.legende))}</p>` : '';
  const bulles = laCase.bulles.map(rendreBulle).join('');
  const contenu = `
    ${rendreImage(laCase)}
    <div class="bd-texte">
      ${estQuestion ? `${bulles}${legende}` : `${legende}${bulles}`}
    </div>`;
  const voile = estDenouement
    ? `<div class="bd-voile" data-zone="voile">
        <p>Votre réponse d'abord</p>
        <p class="bd-voile-detail">Le dénouement s'affiche après « Valider ma réponse ».</p>
      </div>`
    : '';
  return `
    <div class="splide__slide bd-case${estDenouement ? ' bd-case-denouement' : ''}">
      <p class="bd-numero">Case ${index + 1} sur ${total}</p>
      ${voile}
      <div class="bd-contenu"${estDenouement ? ' data-zone="denouement" hidden' : ''}>${contenu}</div>
    </div>`;
}

/**
 * Rend la bande complète : les cases, la question et la zone de retour.
 *
 * @param {object} bande Bande issue de `donnees/bandes-dessinees.js`.
 * @param {object} question Question préparée (`preparerQuestion`).
 * @returns {string} HTML de la bande dessinée.
 */
export function rendreBandeDessineeHtml(bande, question) {
  const total = bande.cases.length;
  const aDesImages = bande.cases.some((laCase) => laCase.image);
  const options = question.choix
    .map((texte, index) => `
      <label class="quiz-option">
        <input type="radio" name="bd-choix-${echapperHtml(question.id)}" value="${index}">
        <span class="quiz-option-texte">${echapperHtml(lierPonctuation(texte))}</span>
      </label>`)
    .join('');

  return `
    <h3 class="bd-titre">${echapperHtml(lierPonctuation(bande.titre))}</h3>
    <div class="splide bd-bande" role="group" aria-label="Bande dessinée en ${total} cases">
      <div class="splide__track">
        <div class="splide__list bd-cases">
          ${bande.cases.map((laCase, index) => rendreCase(laCase, index, total)).join('')}
        </div>
      </div>
    </div>
    ${aDesImages ? '<p class="bd-mention">Illustrations générées par IA.</p>' : ''}
    <div class="quiz-cadre bd-question">
      <fieldset class="quiz-fieldset">
        <legend class="quiz-question">${echapperHtml(lierPonctuation(question.question))}</legend>
        <div class="quiz-options">${options}</div>
      </fieldset>
      <div class="quiz-actions">
        <button type="button" class="bouton bouton-principal" data-action="valider" disabled>
          Valider ma réponse
        </button>
      </div>
      <div data-zone="retour"></div>
    </div>`;
}

/**
 * Rend le retour après validation : juste ou à corriger, avec la bonne
 * réponse, l'explication, la source et le lien vers l'étape.
 *
 * @param {object} correction Résultat de `corrigerReponse`.
 * @returns {string} HTML du retour.
 */
export function rendreRetourBandeHtml(correction) {
  const titre = correction.estJuste ? 'Bonne réponse' : 'Réponse à corriger';
  const bonneReponse = correction.estJuste
    ? ''
    : `<p><strong>Bonne réponse\u00a0:</strong> ${echapperHtml(lierPonctuation(correction.bonneReponse))}</p>`;
  const reessayer = correction.estJuste
    ? ''
    : `<div class="quiz-actions-retour">
        <button type="button" class="bouton bouton-secondaire" data-action="reessayer">Réessayer cette question</button>
      </div>`;
  return `
    <div class="quiz-retour ${correction.estJuste ? 'est-juste' : 'est-a-corriger'}" role="status" aria-live="polite">
      <p class="quiz-retour-titre">
        <span class="quiz-retour-icone" aria-hidden="true">${correction.estJuste ? '✓' : '!'}</span>
        <span>${titre}</span>
      </p>
      ${bonneReponse}
      <p>${echapperHtml(lierPonctuation(correction.explication))}</p>
      <p>Le dénouement de la scène s'affiche maintenant dans la case 4.</p>
      <p class="quiz-source">
        <strong>Source\u00a0:</strong> ${echapperHtml(lierPonctuation(sourceLisible(correction.source)))} ·
        <a href="${echapperHtml(correction.lienEtape.href)}">${echapperHtml(lierPonctuation(correction.lienEtape.libelle))}</a>
      </p>
      ${reessayer}
    </div>`;
}
