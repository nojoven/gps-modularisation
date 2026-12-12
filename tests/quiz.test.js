/**
 * Tests unitaires complets de `js/logique/quiz.js`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { QUESTIONS } from '../donnees/quiz.js';
import { creerStockageMemoire } from '../js/logique/stockage.js';
import {
  SEUIL_REUSSITE_DEFAUT,
  melanger,
  extraireLienEtape,
  preparerQuestion,
  preparerPartie,
  corrigerReponse,
  calculerScore,
  estReussi,
  listerQuestionsARevoir,
  lireMeilleurScore,
  enregistrerMeilleurScore
} from '../js/logique/quiz.js';

/** Générateur pseudo-aléatoire déterministe (LCG) pour des tests reproductibles. */
function creerGenerateurDeterministe(graine = 42) {
  let etat = graine;
  return () => {
    etat = (etat * 1664525 + 1013904223) % 4294967296;
    return etat / 4294967296;
  };
}

test('melanger ne modifie pas le tableau d’origine et conserve tous les éléments', () => {
  const origine = [1, 2, 3, 4, 5];
  const resultat = melanger(origine, creerGenerateurDeterministe(7));
  assert.deepEqual(origine, [1, 2, 3, 4, 5]);
  assert.deepEqual([...resultat].sort((a, b) => a - b), origine);
});

test('la bonne réponse reste exactement juste après mélange sur toutes les questions', () => {
  const alea = creerGenerateurDeterministe(123);
  for (const questionOrigine of QUESTIONS) {
    const texteAttendu = questionOrigine.choix[questionOrigine.bonne];
    const preparee = preparerQuestion(questionOrigine, alea);

    assert.equal(preparee.choix.length, questionOrigine.choix.length);
    assert.equal(preparee.choix[preparee.bonne], texteAttendu);

    const correctionJuste = corrigerReponse(preparee, preparee.bonne);
    assert.equal(correctionJuste.estJuste, true);
    assert.equal(correctionJuste.bonneReponse, texteAttendu);

    const fauxIndex = (preparee.bonne + 1) % preparee.choix.length;
    const correctionFausse = corrigerReponse(preparee, fauxIndex);
    assert.equal(correctionFausse.estJuste, false);
    assert.equal(correctionFausse.bonneReponse, texteAttendu);
  }
});

test('preparerPartie filtre par phase et compose correctement le quiz de toute la route', () => {
  const alea = creerGenerateurDeterministe(99);
  const partieCadrer = preparerPartie('cadrer', { alea });
  const nbCadrer = QUESTIONS.filter((q) => q.phase === 'cadrer').length;
  assert.equal(partieCadrer.questions.length, nbCadrer);
  assert.ok(partieCadrer.questions.every((q) => q.phase === 'cadrer'));

  const partieComplete = preparerPartie('toute-la-route', { alea });
  const nbGenerales = QUESTIONS.filter((q) => q.phase === 'general').length;
  assert.equal(partieComplete.questions.length, nbGenerales + 5 * 2);
});

test('estReussi applique strictement le seuil de 80 % : 79 % échoue, 80 % réussit', () => {
  assert.equal(SEUIL_REUSSITE_DEFAUT, 80);
  assert.equal(estReussi(0), false);
  assert.equal(estReussi(79), false);
  assert.equal(estReussi(79.9), false);
  assert.equal(estReussi(80), true);
  assert.equal(estReussi(100), true);
  assert.equal(estReussi(70, 70), true);
  assert.equal(estReussi(69, 70), false);
});

test('calculerScore et listerQuestionsARevoir identifient exactement les erreurs', () => {
  const partie = preparerPartie('cadrer', { alea: creerGenerateurDeterministe(5) });
  const reponses = {};

  // 3 bonnes réponses, 2 mauvaises sur 5 → 60 % (échec)
  partie.questions.forEach((q, idx) => {
    const choix = idx < 3 ? q.bonne : (q.bonne + 1) % q.choix.length;
    reponses[q.id] = corrigerReponse(q, choix);
  });

  const score = calculerScore(reponses, partie.questions.length);
  assert.deepEqual(score, { bonnes: 3, total: 5, pourcentage: 60 });
  assert.equal(estReussi(score.pourcentage), false);

  const aRevoir = listerQuestionsARevoir(partie.questions, reponses);
  assert.equal(aRevoir.length, 2);
  for (const item of aRevoir) {
    assert.ok(item.bonneReponse.length > 0);
    assert.ok(item.explication.length > 0);
    assert.ok(item.lienEtape.href.includes('.html'));
  }
});

test('corrigerReponse rejette un indice hors bornes', () => {
  const q = preparerQuestion(QUESTIONS[0], creerGenerateurDeterministe(1));
  assert.throws(() => corrigerReponse(q, -1), RangeError);
  assert.throws(() => corrigerReponse(q, q.choix.length), RangeError);
  assert.throws(() => corrigerReponse(q, '0'), RangeError);
});

test('extraireLienEtape renvoie un lien valide pour chacune des questions de la banque', () => {
  for (const q of QUESTIONS) {
    const lien = extraireLienEtape(q);
    assert.ok(lien.href.endsWith('.html') || lien.href.includes('.html#'));
    assert.ok(lien.libelle.length > 0);
  }
  const qEtape5 = QUESTIONS.find((q) => q.id === 's-expert-silence');
  assert.equal(extraireLienEtape(qEtape5).href, 'phase-2-concevoir.html#etape-5');
  const qGenerale = QUESTIONS.find((q) => q.id === 'g-ordre-phases');
  assert.equal(extraireLienEtape(qGenerale).href, 'modularisation.html#route-et-role');
});

test('meilleur score est mémorisé et ne régresse jamais (stockage injectable)', () => {
  const mem = creerStockageMemoire();
  assert.equal(lireMeilleurScore('cadrer', mem), null);

  assert.deepEqual(enregistrerMeilleurScore('cadrer', 60, mem), {
    meilleurScore: 60,
    estNouveauRecord: true
  });
  assert.equal(lireMeilleurScore('cadrer', mem), 60);

  assert.deepEqual(enregistrerMeilleurScore('cadrer', 40, mem), {
    meilleurScore: 60,
    estNouveauRecord: false
  });
  assert.deepEqual(enregistrerMeilleurScore('cadrer', 100, mem), {
    meilleurScore: 100,
    estNouveauRecord: true
  });
  assert.equal(lireMeilleurScore('cadrer', mem), 100);
});
