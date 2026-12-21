/**
 * Tests des bandes dessinées : structure en quatre cases, rôles officiels,
 * question bien formée, vocabulaire du site et rendu HTML échappé.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { BANDES_DESSINEES } from '../donnees/bandes-dessinees.js';
import { ROLES, PHASES } from '../donnees/processus.js';
import { rendreBandeDessineeHtml, rendreRetourBandeHtml } from '../js/vues/bande-dessinee-rendu.js';
import { preparerQuestion, corrigerReponse } from '../js/logique/quiz.js';

const IDS_ROLES = new Set(ROLES.map((role) => role.id));
const MOTS_INTERDITS = [/brique/i, /point de contr[ôo]le/i, /\bappli/i, /INNOP'IA(?! 2)/];

/** Rassemble tout le texte affiché d'une bande. */
function textesDe(bande) {
  return [
    bande.titre,
    ...bande.cases.flatMap((c) => [c.alt, c.legende ?? '', ...c.bulles.map((b) => b.texte)]),
    bande.question.question,
    ...bande.question.choix,
    bande.question.explication
  ];
}

for (const [idPhase, bande] of Object.entries(BANDES_DESSINEES)) {
  test(`${idPhase} : quatre cases, la troisième pose la question, la quatrième dénoue`, () => {
    assert.ok(PHASES.some((phase) => phase.id === idPhase));
    assert.equal(bande.cases.length, 4);
    assert.ok(bande.cases[1].bulles.some((b) => b.genre === 'pensee'));
    assert.ok(bande.cases[3].bulles.length > 0);
  });

  test(`${idPhase} : bulles brèves, portées par un rôle officiel`, () => {
    for (const laCase of bande.cases) {
      assert.ok(laCase.alt.length > 20);
      for (const bulle of laCase.bulles) {
        assert.ok(IDS_ROLES.has(bulle.role), bulle.role);
        assert.ok(['parole', 'pensee'].includes(bulle.genre));
        assert.ok(bulle.texte.split(/\s+/).length <= 20, bulle.texte);
      }
    }
  });

  test(`${idPhase} : question sourcée, bonne réponse valide, vocabulaire du site`, () => {
    const { question } = bande;
    assert.ok(question.choix.length >= 2 && question.choix.length <= 4);
    assert.ok(Number.isInteger(question.bonne) && question.choix[question.bonne]);
    assert.ok(question.source.length > 0);
    for (const texte of textesDe(bande)) {
      for (const motif of MOTS_INTERDITS) assert.doesNotMatch(texte, motif);
    }
  });

  test(`${idPhase} : rendu échappé, dénouement voilé puis retour avec lien d'étape`, () => {
    const piegee = { ...bande, titre: '<script>x</script>' };
    const question = preparerQuestion({ ...bande.question, phase: idPhase }, () => 0);
    const html = rendreBandeDessineeHtml(piegee, question);
    assert.ok(!html.includes('<script>'));
    assert.match(html, /data-zone="denouement" hidden/);
    assert.match(html, /Valider ma réponse/);
    const retour = rendreRetourBandeHtml(corrigerReponse(question, question.bonne));
    assert.match(retour, /Bonne réponse/);
    assert.match(retour, /href="phase-/);
  });
}
