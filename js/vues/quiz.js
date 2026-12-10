/**
 * ============================================================================
 *  VUE DU MOTEUR DE QUIZ — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Gère l'affichage d'un quiz (par phase ou sur toute la route) selon les
 *  critères ergonomiques de Bastien et Scapin :
 *  - une question à la fois (« Question n sur N ») ;
 *  - choix modifiable avant clic explicite sur « Valider ma réponse » ;
 *  - retour immédiat (icône + texte neutre, jamais la couleur seule) avec
 *    bonne réponse, explication, source et lien vers l'étape ;
 *  - « Réessayer cette question » après erreur ;
 *  - « Recommencer le quiz » en un clic avec bandeau « Annuler » de 8 s.
 */

import {
  DUREE_ANNULATION_MS,
  preparerPartie,
  corrigerReponse,
  calculerScore,
  estReussi,
  listerQuestionsARevoir,
  lireMeilleurScore,
  enregistrerMeilleurScore
} from '../logique/quiz.js';
import { creerControleurRouteQuiz } from '../animations/reussite.js?v=5.3';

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
 * Monte un quiz complet dans un conteneur HTML donné.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte du quiz.
 * @param {object} options Configuration du quiz.
 * @param {string} options.identifiant Id de phase (`cadrer`, etc.) ou `'toute-la-route'`.
 * @param {string} [options.titre='Testez vos repères'] Titre de la section quiz.
 * @param {number|null} [options.phaseNumero=null] Numéro de phase (1 à 5) pour l'accent.
 */
export function monterQuiz(
  conteneur,
  { identifiant, titre = 'Testez vos repères', phaseNumero = null }
) {
  if (!conteneur) {
    return;
  }

  let etat = {
    partie: preparerPartie(identifiant),
    indexCourant: 0,
    choixSelectionne: null,
    reponses: {},
    estTermine: false,
    meilleurScore: lireMeilleurScore(identifiant)
  };

  let sauvegardeAvantReset = null;
  let minuteurAnnulation = null;
  let controleurRoute = null;

  const classePhase =
    phaseNumero >= 1 && phaseNumero <= 5 ? ` quiz-phase-${phaseNumero}` : '';

  conteneur.innerHTML = `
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

  const zoneScore = conteneur.querySelector('[data-zone="meilleur-score"]');
  const zoneAnnuler = conteneur.querySelector('[data-zone="annuler"]');
  const zoneRoute = conteneur.querySelector('[data-zone="mini-route"]');
  const zoneCorps = conteneur.querySelector('[data-zone="corps"]');
  const boutonRecommencer = conteneur.querySelector('[data-action="recommencer"]');
  const boutonAnnuler = conteneur.querySelector('[data-action="annuler-reset"]');

  /** Initialise ou recrée la mini-route SVG pour le nombre de questions courant. */
  function monterRoute() {
    if (controleurRoute) {
      controleurRoute.detruire();
    }
    controleurRoute = creerControleurRouteQuiz(zoneRoute, {
      totalEtapes: etat.partie.questions.length
    });
  }

  /** Met à jour la ligne de meilleur score en haut du quiz. */
  function afficherMeilleurScore() {
    if (!zoneScore) {
      return;
    }
    const seuil = etat.partie.seuilReussite;
    if (etat.meilleurScore !== null) {
      zoneScore.textContent = `Seuil de réussite : ${seuil} % · Meilleur score enregistré sur cet appareil : ${etat.meilleurScore} %`;
    } else {
      zoneScore.textContent = `Seuil de réussite : ${seuil} % · Aucun classement, entraînement libre`;
    }
  }

  /** Masque le bandeau « Annuler » et nettoie son minuteur. */
  function fermerBandeauAnnuler() {
    if (minuteurAnnulation) {
      window.clearTimeout(minuteurAnnulation);
      minuteurAnnulation = null;
    }
    sauvegardeAvantReset = null;
    if (zoneAnnuler) {
      zoneAnnuler.hidden = true;
    }
  }

  /** Rend la question courante (avec ou sans retour immédiat après validation). */
  function rendreQuestion() {
    const questions = etat.partie.questions;
    if (questions.length === 0) {
      zoneCorps.innerHTML = `<p>Aucune question n'est disponible pour cette section.</p>`;
      return;
    }

    const question = questions[etat.indexCourant];
    const correction = etat.reponses[question.id] ?? null;
    const estValidee = correction !== null;
    const estDerniere = etat.indexCourant === questions.length - 1;
    const badgeSituation = question.estMiseEnSituation
      ? `<span class="quiz-badge-situation">Mise en situation</span>`
      : '';

    const optionsHtml = question.choix
      .map((texte, index) => {
        const coche =
          (estValidee && correction.indexChoisi === index) ||
          (!estValidee && etat.choixSelectionne === index);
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
            <strong>Source :</strong> ${echapperHtml(correction.source)} ·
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
            ${etat.choixSelectionne === null ? 'disabled' : ''}
          >
            Valider ma réponse
          </button>
        </div>
      `;

    zoneCorps.innerHTML = `
      <div class="quiz-progression-ligne">
        <span class="quiz-compteur">Question ${etat.indexCourant + 1} sur ${questions.length}</span>
        ${badgeSituation}
      </div>

      <fieldset class="quiz-fieldset">
        <legend class="quiz-question">${echapperHtml(question.question)}</legend>
        <div class="quiz-options">${optionsHtml}</div>
      </fieldset>

      ${boutonValiderHtml}
      ${retourHtml}
    `;

    // Sélection modifiable avant validation explicite
    zoneCorps.querySelectorAll('input[type="radio"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        etat.choixSelectionne = Number(radio.value);
        zoneCorps.querySelectorAll('.quiz-option').forEach((label) => {
          const input = label.querySelector('input');
          label.classList.toggle('est-selectionnee', Boolean(input?.checked));
        });
        const boutonValider = zoneCorps.querySelector('[data-action="valider"]');
        if (boutonValider) {
          boutonValider.disabled = false;
        }
      });
    });

    zoneCorps.querySelector('[data-action="valider"]')?.addEventListener('click', () => {
      if (etat.choixSelectionne === null) {
        return;
      }
      const resultat = corrigerReponse(question, etat.choixSelectionne);
      etat.reponses[question.id] = resultat;
      const scoreActuel = calculerScore(etat.reponses, questions.length);
      controleurRoute?.avancer(scoreActuel.bonnes);
      rendreQuestion();
    });

    zoneCorps
      .querySelector('[data-action="reessayer-question"]')
      ?.addEventListener('click', () => {
        delete etat.reponses[question.id];
        etat.choixSelectionne = null;
        const scoreActuel = calculerScore(etat.reponses, questions.length);
        controleurRoute?.avancer(scoreActuel.bonnes);
        rendreQuestion();
      });

    zoneCorps.querySelector('[data-action="suivante"]')?.addEventListener('click', () => {
      if (estDerniere) {
        terminerPartie();
      } else {
        etat.indexCourant += 1;
        etat.choixSelectionne = null;
        rendreQuestion();
      }
    });
  }

  /** Affiche l'écran final : célébration si ≥ seuil, sinon liste des questions à revoir. */
  function rendreBilan() {
    const questions = etat.partie.questions;
    const score = calculerScore(etat.reponses, questions.length);
    const reussi = estReussi(score.pourcentage, etat.partie.seuilReussite);
    const aRevoir = listerQuestionsARevoir(questions, etat.reponses);

    if (reussi) {
      controleurRoute?.celebrerReussite();
      zoneCorps.innerHTML = `
        <div class="quiz-bilan est-reussi" role="status" aria-live="polite">
          <p class="quiz-bilan-badge">
            <span aria-hidden="true">✓</span>
            <span>Arrivée atteinte — Quiz réussi</span>
          </p>
          <p class="quiz-bilan-score">
            <strong>${score.bonnes} bonnes réponses sur ${score.total} (${score.pourcentage} %)</strong>
          </p>
          <p>
            Vous maîtrisez les repères essentiels de cette étape de l'itinéraire.
            Ce score est mémorisé uniquement dans votre navigateur (sans classement ni certification).
          </p>
          <p>
            <button type="button" class="bouton bouton-secondaire" data-action="recommencer-bilan">
              Recommencer le quiz
            </button>
          </p>
        </div>
      `;
    } else {
      const itemsRevoirHtml = aRevoir
        .map(
          (item) => `
          <li class="quiz-item-revoir">
            <p class="quiz-item-question"><strong>${echapperHtml(item.question)}</strong></p>
            <p><strong>Bonne réponse :</strong> ${echapperHtml(item.bonneReponse)}</p>
            <p>${echapperHtml(item.explication)}</p>
            <p class="quiz-source">
              Source : ${echapperHtml(item.source)} ·
              <a href="${echapperHtml(item.lienEtape.href)}">${echapperHtml(item.lienEtape.libelle)}</a>
            </p>
          </li>`
        )
        .join('');

      zoneCorps.innerHTML = `
        <div class="quiz-bilan est-a-revoir" role="status" aria-live="polite">
          <p class="quiz-bilan-badge">
            <span aria-hidden="true">!</span>
            <span>Score en dessous du seuil de ${etat.partie.seuilReussite} %</span>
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

    zoneCorps
      .querySelector('[data-action="recommencer-bilan"]')
      ?.addEventListener('click', () => recommencerAvecAnnulation());
  }

  /** Clôture la partie, enregistre le meilleur score et affiche le bilan. */
  function terminerPartie() {
    etat.estTermine = true;
    const score = calculerScore(etat.reponses, etat.partie.questions.length);
    const maj = enregistrerMeilleurScore(identifiant, score.pourcentage);
    etat.meilleurScore = maj.meilleurScore;
    afficherMeilleurScore();
    rendreBilan();
  }

  /**
   * Recommence la partie en un clic et ouvre le bandeau « Annuler » pendant 8 s
   * afin de protéger l'utilisateur contre un clic accidentel (Bastien & Scapin 5.1).
   */
  function recommencerAvecAnnulation() {
    sauvegardeAvantReset = {
      partie: etat.partie,
      indexCourant: etat.indexCourant,
      choixSelectionne: etat.choixSelectionne,
      reponses: { ...etat.reponses },
      estTermine: etat.estTermine,
      meilleurScore: etat.meilleurScore
    };

    etat = {
      partie: preparerPartie(identifiant),
      indexCourant: 0,
      choixSelectionne: null,
      reponses: {},
      estTermine: false,
      meilleurScore: lireMeilleurScore(identifiant)
    };

    monterRoute();
    afficherMeilleurScore();
    rendreQuestion();

    if (zoneAnnuler) {
      zoneAnnuler.hidden = false;
    }
    if (minuteurAnnulation) {
      window.clearTimeout(minuteurAnnulation);
    }
    minuteurAnnulation = window.setTimeout(() => {
      fermerBandeauAnnuler();
    }, DUREE_ANNULATION_MS);
  }

  boutonRecommencer?.addEventListener('click', () => recommencerAvecAnnulation());

  boutonAnnuler?.addEventListener('click', () => {
    if (!sauvegardeAvantReset) {
      return;
    }
    etat = sauvegardeAvantReset;
    fermerBandeauAnnuler();
    monterRoute();
    const scoreRestaure = calculerScore(etat.reponses, etat.partie.questions.length);
    controleurRoute?.avancer(scoreRestaure.bonnes);
    afficherMeilleurScore();
    if (etat.estTermine) {
      rendreBilan();
    } else {
      rendreQuestion();
    }
  });

  // Montage initial
  monterRoute();
  afficherMeilleurScore();
  rendreQuestion();
}
