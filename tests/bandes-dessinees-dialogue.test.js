/**
 * Tests de la réplique de la case 3 des bandes dessinées : chaque case de
 * question porte au moins une bulle brève, dite par un rôle officiel, qui
 * s'affiche avant la légende « À sa place, que faites-vous ? ».
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { BANDES_DESSINEES } from '../donnees/bandes-dessinees.js';
import { rendreBandeDessineeHtml } from '../js/vues/bande-dessinee-rendu.js';
import { preparerQuestion } from '../js/logique/quiz.js';

/** Retire accents, casse et ponctuation pour comparer des phrases. */
function normaliser(texte) {
  return texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

for (const [idPhase, bande] of Object.entries(BANDES_DESSINEES)) {
  const caseQuestion = bande.cases[2];

  test(`${idPhase} : la case de la question porte une réplique brève`, () => {
    assert.ok(caseQuestion.bulles.length >= 1 && caseQuestion.bulles.length <= 2);
    for (const bulle of caseQuestion.bulles) {
      assert.ok(bulle.texte.split(/\s+/).length <= 20, bulle.texte);
    }
  });

  test(`${idPhase} : la réplique ne reprend aucune proposition de réponse`, () => {
    const repliques = caseQuestion.bulles.map((bulle) => normaliser(bulle.texte));
    for (const choix of bande.question.choix) {
      const proposition = normaliser(choix);
      for (const replique of repliques) {
        assert.ok(!proposition.includes(replique), `${replique} / ${proposition}`);
        assert.ok(!replique.includes(proposition), `${replique} / ${proposition}`);
      }
    }
  });

  test(`${idPhase} : la réplique précède la légende de la question dans le rendu`, () => {
    const question = preparerQuestion({ ...bande.question, phase: idPhase }, () => 0);
    const html = rendreBandeDessineeHtml(bande, question);
    const debutCase = html.indexOf('Case 3 sur 4');
    const finCase = html.indexOf('Case 4 sur 4');
    const caseHtml = html.slice(debutCase, finCase);
    assert.ok(caseHtml.indexOf('bd-bulle') !== -1);
    assert.ok(caseHtml.indexOf('bd-bulle') < caseHtml.indexOf('bd-legende'));
  });
}
