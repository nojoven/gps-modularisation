/** Régressions du lot 25 : textes affichés, repères et accès aux étapes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { QUESTIONS } from '../donnees/quiz.js';
import { BANDES_DESSINEES } from '../donnees/bandes-dessinees.js';
import { PHASES, ROLES } from '../donnees/processus.js';
import { REPERES_ROUTE } from '../donnees/page-modularisation.js';
import { propagerRetard } from '../js/logique/retard.js';
import { lierPonctuation, sourceLisible } from '../js/logique/typographie.js';
import { extraireCouleursVariablesCss, ratioDeContraste } from '../js/logique/contraste.js';
import { preparerQuestion, corrigerReponse } from '../js/logique/quiz.js';
import { resumerRole } from '../js/logique/roles.js';
import { rendreReponseHtml } from '../js/vues/accueil-roles-rendu.js';
import { rendreBilanHtml, rendreQuestionHtml } from '../js/vues/quiz-rendu.js';
import { rendreBandeDessineeHtml, rendreRetourBandeHtml } from '../js/vues/bande-dessinee-rendu.js';

test('les vingt résumés distinguent le retard initial des seuls postes suivants', () => {
  const nombres = [6, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 1, 1, 0];
  nombres.forEach((postes, index) => {
    const origine = index + 1;
    const { resume, controlesImpactes } = propagerRetard(origine);
    assert.deepEqual(controlesImpactes, [5, 8, 11, 15, 18, 20].filter(n => n >= origine));
    if (origine === 20) {
      assert.equal(resume, "Un retard à l'étape 20 repousse directement la mise en exploitation.");
      return;
    }
    const suite = origine === 19 ? "l'étape suivante" : `les ${20 - origine} étapes suivantes`;
    assert.ok(resume.includes(`sur ${suite} jusqu'à l'arrivée`), resume);
    assert.ok(resume.endsWith(`sur ${postes} poste${postes > 1 ? 's' : ''} de contrôle.`), resume);
  });
});

test('la ponctuation reste liée, sans changer les signes internes ni les espaces déjà protégées', () => {
  assert.equal(lierPonctuation(''), '');
  const texte = 'Qui ? « Moi ! » Point : suite ; 10:30';
  const attendu = 'Qui ? « Moi ! » Point : suite ; 10:30';
  assert.equal(lierPonctuation(texte), attendu);
  assert.equal(lierPonctuation(attendu), attendu);
});

test('les références de cellules disparaissent seules, les mentions du kit et des mails restent', () => {
  assert.equal(sourceLisible(''), '');
  assert.equal(sourceLisible('Excel, étapes 5 (D6, F6, H6) et 6 (F7) ; kit §5, mail M8'),
    'tableau du processus, étapes 5 et 6 ; kit §5, mail M8');
  assert.equal(sourceLisible('Excel (lignes ombrées) ; logigramme (losanges)'),
    'tableau du processus (lignes ombrées) ; logigramme (losanges)');
});

test('les quatre bandes conservent leurs données et rendent les bulles et sources lisibles', () => {
  for (const [phase, bande] of Object.entries(BANDES_DESSINEES)) {
    const question = preparerQuestion({ ...bande.question, phase });
    const correction = corrigerReponse(question, (question.bonne + 1) % question.choix.length);
    const retour = rendreRetourBandeHtml(correction);
    assert.equal(correction.source, bande.question.source);
    assert.doesNotMatch(retour, /Excel|\([A-Z]+\d+/);
    assert.match(retour, /tableau du processus/);
    if (phase === 'integrer') assert.match(retour, /étapes 18 et 19, mail M8/);
    for (const html of [rendreBandeDessineeHtml(bande, question), retour]) {
      assert.doesNotMatch(html.replace(/<[^>]+>/g, '').trim().replace(/^!/, ''), / [:;?!»]/);
    }
  }
});

test('le quiz transforme la source dans la réponse et dans le bilan uniquement', () => {
  for (const donnee of QUESTIONS) {
    const question = preparerQuestion(donnee);
    const correction = corrigerReponse(question, (question.bonne + 1) % question.choix.length);
    const reponse = rendreQuestionHtml({ question, correction, indexCourant: 0, totalQuestions: 1 });
    const bilan = rendreBilanHtml({ score: {}, reussi: false, aRevoir: [correction] });
    for (const html of [reponse, bilan]) {
      const citation = html.match(/<p class="quiz-source">([\s\S]*?)<\/p>/)[1];
      assert.doesNotMatch(citation, /Excel|\([A-Z]+\d+/);
      if (donnee.source.includes('Excel')) assert.match(citation, /tableau du processus/);
    }
    assert.equal(correction.source, donnee.source);
  }
});

test('le bilan de réussite nomme la phase ou la route complète', () => {
  const bilan = identifiant => rendreBilanHtml({ identifiant, score: {}, reussi: true });
  for (const phase of PHASES) assert.match(bilan(phase.id), /de cette phase\./);
  assert.match(bilan('toute-la-route'), /de toute la route\./);
});

test('les trois repères proposent un seul lien sur le retard', () => {
  assert.equal(REPERES_ROUTE.length, 3);
  assert.deepEqual(REPERES_ROUTE.map(r => r.lien), [undefined, "Voir l'effet d'un retard", undefined]);
});

test('chaque rôle donne les mêmes chiffres à lire et à entendre', () => {
  for (const role of ROLES) {
    const resume = resumerRole(role.id);
    const html = rendreReponseHtml({ resume });
    const nombres = [...html.matchAll(/aria-label="Étape (\d+)">(\d+)<\/a>/g)];
    assert.deepEqual(nombres.map(m => Number(m[1])), resume.numerosPrincipaux);
    assert.deepEqual(nombres.map(m => Number(m[2])), resume.numerosPrincipaux);
  }
});

test('le pied est distinct des sections sombres et les cinq pastilles restent lisibles', () => {
  const css = readFileSync(new URL('../css/variables.css', import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
  const v = extraireCouleursVariablesCss(css);
  const fond = v['--couleur-fond-pied'];
  assert.equal(fond.toUpperCase(), '#121220');
  assert.equal(v['--couleur-fond-sombre'].toUpperCase(), '#1B1B2E');
  for (const nom of ['texte-sur-sombre', 'texte-secondaire-sombre', 'lien-sur-sombre']) {
    assert.ok(ratioDeContraste(fond, v['--couleur-' + nom]) >= 7);
  }
  assert.ok(ratioDeContraste(fond, v['--couleur-bordure-sombre']) >= 3);
  for (const n of [1, 2, 3, 4, 5]) {
    const pastille = v[`--phase-${n}-sur-sombre`];
    assert.ok(ratioDeContraste(pastille, v['--couleur-encre']) >= 7);
    assert.ok(ratioDeContraste(pastille, fond) >= 3);
  }
});
