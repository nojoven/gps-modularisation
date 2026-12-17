/** Tirages, réussite et sources des quiz du lot 8. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { QUESTIONS, QUIZ_TOUTE_LA_ROUTE } from '../donnees/quiz.js';
import { phasesPrincipales } from '../js/logique/navigation.js';
import { preparerPartie, preparerQuestion, corrigerReponse, calculerScore, estReussi } from '../js/logique/quiz.js';

const banque = new Map(QUESTIONS.map(question => [question.id, question]));

test('Cent tirages de treize questions respectent la composition et varient', () => {
  let graine = 42;
  function alea() {
    graine = (graine * 1664525 + 1013904223) >>> 0;
    return graine / 2 ** 32;
  }

  const generalesTirees = new Set();
  for (let tirage = 0; tirage < 100; tirage += 1) {
    const { questions } = preparerPartie('toute-la-route', { alea });
    const ids = new Set(questions.map(q => q.id));
    assert.equal(questions.length, 13);
    assert.equal(ids.size, 13);
    assert.ok(ids.has('g-ordre-phases'));
    assert.ok(!ids.has('g-risque-principal'));

    const generales = questions.filter(q => q.phase === 'general' && q.id !== 'g-ordre-phases');
    assert.equal(generales.length, 2);
    for (const { id } of generales) {
      assert.ok(QUIZ_TOUTE_LA_ROUTE.generalesATirer.includes(id), id);
      generalesTirees.add(id);
    }
    for (const phase of phasesPrincipales()) {
      assert.equal(questions.filter(q => q.phase === phase.id).length, 2, phase.id);
    }
  }
  assert.deepEqual(generalesTirees, new Set(QUIZ_TOUTE_LA_ROUTE.generalesATirer));
});

test('Les identifiants de composition désignent des questions générales distinctes de la banque', () => {
  const { toujours, generalesATirer } = QUIZ_TOUTE_LA_ROUTE;
  const ids = [...toujours, ...generalesATirer];
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.equal(banque.get(id)?.phase, 'general', id);
  assert.ok(banque.has('g-risque-principal'));
});

test('Les cinq quiz de phase ont le nombre prévu de questions et tolèrent une erreur', () => {
  const tailles = { cadrer: 5, concevoir: 6, identifier: 6, produire: 5, integrer: 5 };
  for (const phase of phasesPrincipales()) {
    const { questions, seuilReussite } = preparerPartie(phase.id);
    assert.equal(questions.length, tailles[phase.id], phase.id);
    assert.ok(questions.every(q => q.id !== 'g-risque-principal'));
    const corrections = questions.map((q, i) => corrigerReponse(q, i === 0 ? (q.bonne + 1) % q.choix.length : q.bonne));
    const score = calculerScore(corrections, questions.length);
    assert.equal(score.bonnes, questions.length - 1);
    assert.ok(estReussi(score.pourcentage, seuilReussite), phase.id);
  }
});

test('La correction des sept nouvelles questions conserve la source et le lien vers la bonne fiche', () => {
  const liens = {
    's-relais-expert': 'phase-2-concevoir.html#etape-5',
    's-relais-controleur': 'phase-3-identifier.html#etape-11',
    'p-brouillon': 'phase-4-produire.html#etape-14',
    'p-recette-croisee': 'phase-4-produire.html#etape-13',
    'in-cloture': 'phase-5-integrer.html#etape-18',
    's-relais-import': 'phase-5-integrer.html#etape-19',
    's-tableau-a-finaliser': 'phase-2-concevoir.html#etape-7'
  };
  for (const [id, href] of Object.entries(liens)) {
    const origine = banque.get(id);
    const question = preparerQuestion(origine);
    const correction = corrigerReponse(question, question.bonne);
    assert.match(correction.source, /étape \d+/);
    assert.equal(correction.source, origine.source);
    assert.equal(correction.lienEtape.href, href, id);
  }
});

test('La banque emploie les termes espace INNOPIA et poste de contrôle', () => {
  const fichier = readFileSync(new URL('../donnees/quiz.js', import.meta.url), 'utf8');
  assert.doesNotMatch(fichier, /appli INNOP'IA|points? de contrôle/);
});
