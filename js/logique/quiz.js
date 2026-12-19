/**
 * ============================================================================
 *  LOGIQUE PURE DU MOTEUR DE QUIZ — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures (sans DOM) pour préparer une partie, mélanger questions et
 *  propositions en préservant la bonne réponse, corriger une réponse, calculer
 *  un score, décider de la réussite, lister les questions à revoir et mémoriser
 *  le meilleur score.
 */

import { QUESTIONS, QUIZ_TOUTE_LA_ROUTE } from '../../donnees/quiz.js?v=9.27';
import {
  phasesPrincipales,
  phaseParId,
  phaseDeLEtape,
  urlDeLaPhase
} from './navigation.js?v=9.27';
import { CLES_STOCKAGE, lireJSON, ecrireJSON } from './stockage.js?v=9.27';

/** Seuil unique de réussite d'un quiz (en pourcentage), réglable ici. */
export const SEUIL_REUSSITE_DEFAUT = 80;

/** Durée d'affichage du bandeau « Annuler » après un redémarrage en un clic. */
export const DUREE_ANNULATION_MS = 8000;

/**
 * Mélange une copie d'un tableau selon l'algorithme de Fisher-Yates,
 * sans modifier le tableau d'origine.
 *
 * @template T
 * @param {Array<T>} tableau Liste à mélanger.
 * @param {() => number} [alea=Math.random] Générateur aléatoire injectable (0 <= x < 1).
 * @returns {Array<T>} Nouvelle liste mélangée.
 */
export function melanger(tableau, alea = Math.random) {
  const copie = [...tableau];
  for (let i = copie.length - 1; i > 0; i -= 1) {
    const j = Math.floor(alea() * (i + 1));
    const temporaire = copie[i];
    copie[i] = copie[j];
    copie[j] = temporaire;
  }
  return copie;
}

/**
 * Déduit un lien utile vers l'étape ou la phase concernée par une question,
 * à partir de sa source, de son énoncé ou de son identifiant de phase.
 *
 * @param {object} question Question issue de `donnees/quiz.js`.
 * @returns {{href: string, libelle: string, numeroEtape: number|null}} Lien cliquable.
 */
export function extraireLienEtape(question) {
  const textes = [question.source, question.question, question.explication]
    .filter(Boolean)
    .join(' ');

  // Repère la première mention d'une étape officielle (ex. « étape 5 », « étapes 9 à 12 »)
  const correspondance = textes.match(/étapes?\s+(\d{1,2})/i);
  if (correspondance) {
    const numero = Number(correspondance[1]);
    const phase = phaseDeLEtape(numero);
    if (phase) {
      const href = urlDeLaPhase(phase.id, numero);
      if (href) {
        return {
          href,
          libelle: `Revoir l'étape ${numero} (${phase.nom})`,
          numeroEtape: numero
        };
      }
    }
  }

  // Sinon renvoie vers la page de la phase de la question
  const phaseQuestion = phaseParId(question.phase);
  if (phaseQuestion) {
    return {
      href: urlDeLaPhase(phaseQuestion.id),
      libelle: `Revoir la phase ${phaseQuestion.nom}`,
      numeroEtape: null
    };
  }

  return {
    href: 'modularisation.html#route-et-role',
    libelle: 'Revoir la carte des cinq phases',
    numeroEtape: null
  };
}

/**
 * Mélange les propositions d'une question tout en recalculant exactement
 * l'indice `bonne` correspondant à la bonne proposition d'origine.
 *
 * @param {object} question Question brute de `donnees/quiz.js`.
 * @param {() => number} [alea=Math.random] Générateur aléatoire injectable.
 * @returns {object} Question prête à afficher avec `choix` mélangés et `bonne` recalé.
 */
export function preparerQuestion(question, alea = Math.random) {
  const etiquettes = question.choix.map((texte, indexOrigine) => ({
    texte,
    estBonne: indexOrigine === question.bonne
  }));
  const melangees = melanger(etiquettes, alea);
  const nouvelIndexBonne = melangees.findIndex((item) => item.estBonne);

  return {
    id: question.id,
    phase: question.phase,
    question: question.question,
    estMiseEnSituation: question.question.trim().startsWith('Mise en situation'),
    choix: melangees.map((item) => item.texte),
    bonne: nouvelIndexBonne,
    explication: question.explication,
    source: question.source,
    lienEtape: extraireLienEtape(question)
  };
}

/**
 * Prépare une partie complète pour une phase donnée (ou pour toute la route :
 * les questions générales prévues par la composition et un tirage par phase).
 *
 * @param {string} identifiantQuiz Id de phase (`cadrer`, etc.) ou `'toute-la-route'`.
 * @param {object} [options={}] Paramètres optionnels pour les tests.
 * @param {Array<object>} [options.questions=QUESTIONS] Banque source.
 * @param {() => number} [options.alea=Math.random] Générateur aléatoire injectable.
 * @param {number} [options.seuilReussite=SEUIL_REUSSITE_DEFAUT] Seuil en pourcentage.
 * @returns {{identifiant: string, seuilReussite: number, questions: Array<object>}} Partie prête.
 */
export function preparerPartie(identifiantQuiz, options = {}) {
  const {
    questions = QUESTIONS,
    alea = Math.random,
    seuilReussite = SEUIL_REUSSITE_DEFAUT
  } = options;

  let selection = [];
  if (identifiantQuiz === 'toute-la-route') {
    const { toujours, generalesATirer, nombreGeneralesTirees, nombreParPhase } = QUIZ_TOUTE_LA_ROUTE;
    const generales = questions.filter((q) => q.phase === 'general');
    const obligatoires = generales.filter((q) => toujours.includes(q.id));
    const candidatesGenerales = generales.filter((q) => generalesATirer.includes(q.id));
    const tirees = melanger(candidatesGenerales, alea).slice(0, nombreGeneralesTirees);
    const parPhases = phasesPrincipales().flatMap((phase) => {
      const candidates = questions.filter((q) => q.phase === phase.id);
      return melanger(candidates, alea).slice(0, nombreParPhase);
    });
    selection = [...obligatoires, ...tirees, ...parPhases];
  } else {
    selection = questions.filter((q) => q.phase === identifiantQuiz);
  }

  const questionsPreparees = melanger(selection, alea).map((q) =>
    preparerQuestion(q, alea)
  );

  return {
    identifiant: identifiantQuiz,
    seuilReussite,
    questions: questionsPreparees
  };
}

/**
 * Corrige la réponse choisie pour une question préparée.
 *
 * @param {object} questionPreparee Question issue de `preparerQuestion`.
 * @param {number} indexChoisi Indice (0..N-1) de la proposition choisie.
 * @returns {object} Bilan neutre et détaillé de la correction.
 * @throws {RangeError} Si `indexChoisi` ne correspond à aucune proposition.
 */
export function corrigerReponse(questionPreparee, indexChoisi) {
  if (
    !Number.isInteger(indexChoisi) ||
    indexChoisi < 0 ||
    indexChoisi >= questionPreparee.choix.length
  ) {
    throw new RangeError(
      `Indice de réponse invalide : ${indexChoisi} (attendu entre 0 et ${questionPreparee.choix.length - 1})`
    );
  }

  const estJuste = indexChoisi === questionPreparee.bonne;
  return {
    id: questionPreparee.id,
    estJuste,
    indexChoisi,
    indexBonne: questionPreparee.bonne,
    reponseChoisie: questionPreparee.choix[indexChoisi],
    bonneReponse: questionPreparee.choix[questionPreparee.bonne],
    explication: questionPreparee.explication,
    source: questionPreparee.source,
    lienEtape: questionPreparee.lienEtape
  };
}

/**
 * Calcule le score d'une partie à partir des réponses enregistrées.
 *
 * @param {Array<object>|Record<string, object>} reponses Liste ou dictionnaire de corrections.
 * @param {number} totalQuestions Nombre total de questions de la partie.
 * @returns {{bonnes: number, total: number, pourcentage: number}} Score calculé.
 */
export function calculerScore(reponses, totalQuestions) {
  const liste = Array.isArray(reponses)
    ? reponses
    : Object.values(reponses || {});
  const total = Math.max(0, Number(totalQuestions) || 0);
  const bonnes = liste.filter((r) => r && r.estJuste === true).length;
  const pourcentage = total === 0 ? 0 : Math.round((bonnes / total) * 100);
  return { bonnes, total, pourcentage };
}

/**
 * Indique si le pourcentage obtenu atteint le seuil de réussite.
 *
 * @param {number} pourcentage Score en pourcentage (0 à 100).
 * @param {number} [seuil=SEUIL_REUSSITE_DEFAUT] Seuil requis (80 par défaut).
 * @returns {boolean} `true` si `pourcentage >= seuil`, `false` sinon.
 */
export function estReussi(pourcentage, seuil = SEUIL_REUSSITE_DEFAUT) {
  return (
    typeof pourcentage === 'number' &&
    !Number.isNaN(pourcentage) &&
    pourcentage >= seuil
  );
}

/**
 * Renvoie la liste des questions mal répondues ou non répondues à revoir,
 * chacune accompagnée de sa bonne réponse, de son explication et de son lien.
 *
 * @param {Array<object>} questionsPreparees Questions de la partie.
 * @param {Record<string, object>} reponsesParId Corrections indexées par `question.id`.
 * @returns {Array<object>} Questions à revoir dans l'ordre de la partie.
 */
export function listerQuestionsARevoir(questionsPreparees, reponsesParId = {}) {
  return questionsPreparees
    .filter((question) => {
      const correction = reponsesParId[question.id];
      return !correction || correction.estJuste !== true;
    })
    .map((question) => ({
      id: question.id,
      question: question.question,
      bonneReponse: question.choix[question.bonne],
      explication: question.explication,
      source: question.source,
      lienEtape: question.lienEtape
    }));
}

/**
 * Lit le meilleur score enregistré (en pourcentage) pour un quiz donné.
 *
 * @param {string} identifiantQuiz Identifiant du quiz (`cadrer`, `toute-la-route`…).
 * @param {object|null} [support] Stockage injectable (localStorage par défaut).
 * @returns {number|null} Meilleur pourcentage mémorisé ou `null` si jamais joué.
 */
export function lireMeilleurScore(identifiantQuiz, support) {
  const scores = lireJSON(CLES_STOCKAGE.meilleursScores, {}, support);
  const valeur = scores && scores[identifiantQuiz];
  return typeof valeur === 'number' && !Number.isNaN(valeur) ? valeur : null;
}

/**
 * Mémorise un score s'il améliore le meilleur score connu pour ce quiz.
 *
 * @param {string} identifiantQuiz Identifiant du quiz.
 * @param {number} pourcentage Pourcentage obtenu (0..100).
 * @param {object|null} [support] Stockage injectable (localStorage par défaut).
 * @returns {{meilleurScore: number, estNouveauRecord: boolean}} État mis à jour.
 */
export function enregistrerMeilleurScore(identifiantQuiz, pourcentage, support) {
  const scores = lireJSON(CLES_STOCKAGE.meilleursScores, {}, support);
  const precedent =
    scores && typeof scores[identifiantQuiz] === 'number'
      ? scores[identifiantQuiz]
      : null;

  if (precedent === null || pourcentage > precedent) {
    const misAJour = { ...(scores || {}), [identifiantQuiz]: pourcentage };
    ecrireJSON(CLES_STOCKAGE.meilleursScores, misAJour, support);
    return { meilleurScore: pourcentage, estNouveauRecord: true };
  }

  return { meilleurScore: precedent, estNouveauRecord: false };
}
