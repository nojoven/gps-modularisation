/**
 * ============================================================================
 *  GABARITS HTML DU MOTEUR DE QUIZ — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures de rendu HTML utilisées par `js/vues/quiz.js` :
 *  - coquille globale du quiz ;
 *  - question courante (choix radio + retour immédiat icône et texte) ;
 *  - bilan final (réussite ou liste des questions à revoir).
 */

import { sourceLisible } from '../logique/typographie.js?v=9.37';

/**
 * Échappe les caractères spéciaux HTML avant insertion dans le DOM.
 *
 * @param {string} texte Texte brut.
 * @returns {string} Texte sûr pour le HTML.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Construit le squelette HTML du bloc quiz.
 *
 * @param {string} titre Titre affiché en haut du quiz.
 * @param {number|null} phaseNumero Numéro de phase (1 à 5) ou `null`.
 * @returns {string} HTML de la coquille du quiz.
 */
export function construireCoquilleQuiz(titre, phaseNumero = null) {
  const classePhase =
    phaseNumero >= 1 && phaseNumero <= 5 ? ` quiz-phase-${phaseNumero}` : '';

  return `
    <div class="quiz-cadre${classePhase}">
      <div class="quiz-entete">
        <div>
          <h2 class="quiz-titre">${echapperHtml(titre)}</h2>
          <p class="quiz-meta" data-zone="meilleur-score"></p>
        </div>
        <button type="button" class="bouton bouton-secondaire" data-action="recommencer">
          Recommencer le quiz
        </button>
      </div>

      <div class="quiz-bandeau-annuler" data-zone="annuler" role="status" aria-live="polite" hidden>
        <span>La partie a été réinitialisée.</span>
        <button type="button" class="bouton bouton-secondaire bouton-petit" data-action="annuler-reset">
          Annuler
        </button>
      </div>

      <div data-zone="mini-route"></div>
      <div class="quiz-corps" data-zone="corps"></div>
    </div>
  `;
}

/**
 * Construit le HTML de la question courante et, si elle est validée, son retour.
 *
 * @param {object} params Paramètres de rendu de la question.
 * @returns {string} HTML du corps de question.
 */
export function rendreQuestionHtml({
  identifiant,
  question,
  indexCourant,
  totalQuestions,
  choixSelectionne,
  correction
}) {
  const estValidee = correction !== null;
  const estDerniere = indexCourant === totalQuestions - 1;
  const badgeSituation = question.estMiseEnSituation
    ? `<span class="quiz-badge-situation">Mise en situation</span>`
    : '';

  const optionsHtml = question.choix
    .map((texte, index) => {
      const coche =
        (estValidee && correction.indexChoisi === index) ||
        (!estValidee && choixSelectionne === index);
      const desactive = estValidee ? ' disabled' : '';
      let classeEtat = '';
      let marqueEtat = '';
      if (estValidee) {
        if (index === correction.indexBonne) {
          classeEtat = ' est-bonne';
          marqueEtat = '<span class="quiz-marque" aria-hidden="true">✓</span>';
        } else if (index === correction.indexChoisi && !correction.estJuste) {
          classeEtat = ' est-fausse';
          marqueEtat = '<span class="quiz-marque" aria-hidden="true">✕</span>';
        }
      }

      return `
        <label class="quiz-option${classeEtat}${coche ? ' est-selectionnee' : ''}">
          <input
            type="radio"
            name="quiz-choix-${echapperHtml(identifiant)}"
            value="${index}"
            ${coche ? 'checked' : ''}
            ${desactive}
          >
          <span class="quiz-option-texte">${echapperHtml(texte)}</span>
          ${marqueEtat}
        </label>
      `;
    })
    .join('');

  let retourHtml = '';
  if (estValidee) {
    const classeRetour = correction.estJuste ? 'est-juste' : 'est-a-corriger';
    const icone = correction.estJuste ? '✓' : '!';
    const titreRetour = correction.estJuste
      ? 'Bonne réponse'
      : 'Réponse à corriger';
    const blocBonneReponse = correction.estJuste
      ? ''
      : `<p><strong>Bonne réponse :</strong> ${echapperHtml(correction.bonneReponse)}</p>`;
    const boutonReessayer = correction.estJuste
      ? ''
      : `<button type="button" class="bouton bouton-secondaire" data-action="reessayer-question">Réessayer cette question</button>`;

    retourHtml = `
      <div class="quiz-retour ${classeRetour}" role="status" aria-live="polite">
        <p class="quiz-retour-titre">
          <span class="quiz-retour-icone" aria-hidden="true">${icone}</span>
          <span>${titreRetour}</span>
        </p>
        ${blocBonneReponse}
        <p>${echapperHtml(correction.explication)}</p>
        <p class="quiz-source">
          <strong>Source :</strong> ${echapperHtml(sourceLisible(correction.source))} ·
          <a href="${echapperHtml(correction.lienEtape.href)}">${echapperHtml(correction.lienEtape.libelle)}</a>
        </p>
        <div class="quiz-actions-retour">
          ${boutonReessayer}
          <button type="button" class="bouton bouton-principal" data-action="suivante">
            ${estDerniere ? 'Voir mon bilan →' : 'Question suivante →'}
          </button>
        </div>
      </div>
    `;
  }

  const boutonValiderHtml = estValidee
    ? ''
    : `
      <div class="quiz-actions">
        <button
          type="button"
          class="bouton bouton-principal"
          data-action="valider"
          ${choixSelectionne === null ? 'disabled' : ''}
        >
          Valider ma réponse
        </button>
      </div>
    `;

  return `
    <div class="quiz-progression-ligne">
      <span class="quiz-compteur">Question ${indexCourant + 1} sur ${totalQuestions}</span>
      ${badgeSituation}
    </div>

    <fieldset class="quiz-fieldset">
      <legend class="quiz-question">${echapperHtml(question.question)}</legend>
      <div class="quiz-options">${optionsHtml}</div>
    </fieldset>

    ${boutonValiderHtml}
    ${retourHtml}
  `;
}

/**
 * Construit le HTML de l'écran de bilan final (réussi ou à revoir).
 *
 * @param {object} params Résultats calculés du quiz.
 * @returns {string} HTML du bilan.
 */
export function rendreBilanHtml({ identifiant, score, reussi, seuilReussite, aRevoir }) {
  if (reussi) {
    return `
      <div class="quiz-bilan est-reussi" role="status" aria-live="polite">
        <p class="quiz-bilan-badge">
          <span aria-hidden="true">✓</span>
          <span>Arrivée atteinte — Quiz réussi</span>
        </p>
        <p class="quiz-bilan-score">
          <strong>${score.bonnes} bonnes réponses sur ${score.total} (${score.pourcentage} %)</strong>
        </p>
        <p>
          Vous maîtrisez les repères essentiels de ${identifiant === 'toute-la-route' ? 'toute la route' : 'cette phase'}.
          Ce score est mémorisé uniquement dans votre navigateur (sans classement ni certification).
        </p>
        <p>
          <button type="button" class="bouton bouton-secondaire" data-action="recommencer-bilan">
            Recommencer le quiz
          </button>
        </p>
      </div>
    `;
  }

  const itemsRevoirHtml = aRevoir
    .map(
      (item) => `
      <li class="quiz-item-revoir">
        <p class="quiz-item-question"><strong>${echapperHtml(item.question)}</strong></p>
        <p><strong>Bonne réponse :</strong> ${echapperHtml(item.bonneReponse)}</p>
        <p>${echapperHtml(item.explication)}</p>
        <p class="quiz-source">
          Source : ${echapperHtml(sourceLisible(item.source))} ·
          <a href="${echapperHtml(item.lienEtape.href)}">${echapperHtml(item.lienEtape.libelle)}</a>
        </p>
      </li>`
    )
    .join('');

  return `
    <div class="quiz-bilan est-a-revoir" role="status" aria-live="polite">
      <p class="quiz-bilan-badge">
        <span aria-hidden="true">!</span>
        <span>Score en dessous du seuil de ${seuilReussite} %</span>
      </p>
      <p class="quiz-bilan-score">
        <strong>${score.bonnes} bonne${score.bonnes > 1 ? 's' : ''} réponse${score.bonnes > 1 ? 's' : ''} sur ${score.total} (${score.pourcentage} %)</strong>
      </p>
      <p>
        Voici les points à revoir avant de relancer l'itinéraire :
      </p>
      <ul class="quiz-liste-revoir">${itemsRevoirHtml}</ul>
      <p>
        <button type="button" class="bouton bouton-principal" data-action="recommencer-bilan">
          Recommencer le quiz
        </button>
      </p>
    </div>
  `;
}
