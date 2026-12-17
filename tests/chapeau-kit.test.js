/** Le chapeau du kit décrit les éléments réellement proposés dans la phase. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { phaseParId } from '../js/logique/navigation.js';
import { construireStructurePagePhase } from '../js/vues/phase-structure.js';
import { rendreKitPhase } from '../js/vues/carrousel-kit.js';

function chapeauKit(idPhase) {
  const html = construireStructurePagePhase({
    phase: phaseParId(idPhase),
    chapeau: 'Présentation',
    principeARetenir: { titre: 'Principe', texte: 'Rappel' }
  });
  return html.match(/id="pieces-du-kit"[^]*?<p class="chapeau section-chapeau">([^<]+)<\/p>/)[1].trim();
}

test('Avec un modèle de mail, le kit annonce et affiche les mails et la liste', () => {
  assert.equal(chapeauKit('produire'),
    'Les modèles de mails prêts à copier, et la liste des pièces du kit de lancement qui outillent les étapes 13 à 17.');
  const kit = rendreKitPhase('produire');
  assert.match(kit, /class="splide kit-carrousel"/);
  assert.match(kit, /class="kit-pieces"/);
});

test('Sans mail, le kit annonce et affiche la liste seule, sans carrousel vide', () => {
  assert.equal(chapeauKit('concevoir'),
    'La liste des pièces du kit de lancement qui outillent les étapes 4 à 8.');
  const kit = rendreKitPhase('concevoir');
  assert.match(kit, /class="kit-pieces"/);
  assert.doesNotMatch(kit, /kit-avec-mails|splide|kit-carrousel|data-copier-mail/);
});
