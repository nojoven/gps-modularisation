/**
 * ============================================================================
 *  VUE DU MOTEUR DE QUIZ — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Pilote l'état interactif d'un quiz (par phase ou sur toute la route) selon
 *  les critères ergonomiques de Bastien et Scapin :
 *  - une question à la fois (« Question n sur N ») ;
 *  - choix modifiable avant clic explicite sur « Valider ma réponse » ;
 *  - retour immédiat (icône + texte neutre), « Réessayer cette question » ;
 *  - « Recommencer le quiz » en un clic avec bandeau « Annuler » de 8 s.
 *  Le rendu HTML pur est délégué à `js/vues/quiz-rendu.js`.
 */

import { annoncerQuestion } from './focus-question.js?v=9.37';
import {
  DUREE_ANNULATION_MS,
  preparerPartie,
  corrigerReponse,
  calculerScore,
  estReussi,
  listerQuestionsARevoir,
  lireMeilleurScore,
  enregistrerMeilleurScore
} from '../logique/quiz.js?v=9.37';
import { creerControleurRouteQuiz } from '../animations/reussite.js?v=9.37';
import {
  construireCoquilleQuiz,
  rendreQuestionHtml,
  rendreBilanHtml
} from './quiz-rendu.js?v=9.37';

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

  conteneur.innerHTML = construireCoquilleQuiz(titre, phaseNumero);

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
      totalEtapes: etat.partie.questions.length,
      phaseNumero: identifiant === 'toute-la-route' ? null : phaseNumero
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
  function rendreQuestion(annoncer = true) {
    const questions = etat.partie.questions;
    if (questions.length === 0) {
      zoneCorps.innerHTML = `<p>Aucune question n'est disponible pour cette section.</p>`;
      return;
    }

    const question = questions[etat.indexCourant];
    const correction = etat.reponses[question.id] ?? null;
    const estDerniere = etat.indexCourant === questions.length - 1;

    zoneCorps.innerHTML = rendreQuestionHtml({
      identifiant,
      question,
      indexCourant: etat.indexCourant,
      totalQuestions: questions.length,
      choixSelectionne: etat.choixSelectionne,
      correction
    });

    if (annoncer) {
      annoncerQuestion(zoneCorps.querySelector(correction ? '.quiz-retour' : '.quiz-question'));
    }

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
    }

    zoneCorps.innerHTML = rendreBilanHtml({
      identifiant,
      score,
      reussi,
      seuilReussite: etat.partie.seuilReussite,
      aRevoir
    });

    annoncerQuestion(zoneCorps.querySelector('.quiz-bilan'));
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
  rendreQuestion(false);
}
