/**
 * Tests unitaires de `js/logique/stockage.js`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CLES_STOCKAGE,
  creerStockageMemoire,
  lireJSON,
  ecrireJSON,
  supprimerCle,
  lireAnimationsReduites,
  ecrireAnimationsReduites,
  lireSommaireAncreOuvert,
  ecrireSommaireAncreOuvert,
  effacerProgression
} from '../js/logique/stockage.js';

test('lireJSON / ecrireJSON / supprimerCle fonctionnent avec un stockage mémoire injectable', () => {
  const mem = creerStockageMemoire();
  assert.deepEqual(lireJSON('absente', { ok: false }, mem), { ok: false });
  assert.equal(ecrireJSON('test', { score: 85 }, mem), true);
  assert.deepEqual(lireJSON('test', null, mem), { score: 85 });
  assert.equal(supprimerCle('test', mem), true);
  assert.equal(lireJSON('test', 'repli', mem), 'repli');
});

test('lireJSON renvoie la valeur par défaut si le JSON stocké est corrompu', () => {
  const mem = creerStockageMemoire({ corrompu: '{pas du json' });
  assert.deepEqual(lireJSON('corrompu', ['repli'], mem), ['repli']);
});

test('toutes les opérations résistent à un stockage absent ou qui lève une erreur', () => {
  const stockageCasse = {
    getItem() {
      throw new Error('Quota ou sécurité');
    },
    setItem() {
      throw new Error('Quota dépassé');
    },
    removeItem() {
      throw new Error('Accès refusé');
    }
  };

  assert.equal(lireJSON('cle', 'defaut', null), 'defaut');
  assert.equal(ecrireJSON('cle', 1, null), false);
  assert.equal(supprimerCle('cle', null), false);

  assert.equal(lireJSON('cle', 'defaut', stockageCasse), 'defaut');
  assert.equal(ecrireJSON('cle', 1, stockageCasse), false);
  assert.equal(supprimerCle('cle', stockageCasse), false);
});

test('lireAnimationsReduites / ecrireAnimationsReduites gèrent null, true et false', () => {
  const mem = creerStockageMemoire();
  assert.equal(lireAnimationsReduites(mem), null);
  assert.equal(ecrireAnimationsReduites(true, mem), true);
  assert.equal(lireAnimationsReduites(mem), true);
  assert.equal(ecrireAnimationsReduites(false, mem), false === false);
  assert.equal(lireAnimationsReduites(mem), false);
});

test('effacerProgression supprime progression, scores et rôle mais préserve animationsReduites', () => {
  const mem = creerStockageMemoire();
  ecrireAnimationsReduites(true, mem);
  ecrireJSON(CLES_STOCKAGE.progression, { cadrer: true }, mem);
  ecrireJSON(CLES_STOCKAGE.meilleursScores, { cadrer: 100 }, mem);
  ecrireJSON(CLES_STOCKAGE.roleChoisi, 'pilote', mem);

  const session = creerStockageMemoire();
  ecrireJSON(CLES_STOCKAGE.roleChoisi, 'expert', session);
  assert.equal(effacerProgression(mem, session), true);
  assert.equal(session.getItem(CLES_STOCKAGE.roleChoisi), null);
  assert.equal(lireJSON(CLES_STOCKAGE.progression, null, mem), null);
  assert.equal(lireJSON(CLES_STOCKAGE.meilleursScores, null, mem), null);
  assert.equal(lireJSON(CLES_STOCKAGE.roleChoisi, null, mem), null);
  assert.equal(lireAnimationsReduites(mem), true);
});

test('lireSommaireAncreOuvert / ecrireSommaireAncreOuvert mémorisent l état replié et survivent à effacerProgression', () => {
  const mem = creerStockageMemoire();
  assert.equal(lireSommaireAncreOuvert(mem), null);
  assert.equal(ecrireSommaireAncreOuvert(false, mem), true);
  assert.equal(lireSommaireAncreOuvert(mem), false);
  assert.equal(ecrireSommaireAncreOuvert(true, mem), true);
  assert.equal(lireSommaireAncreOuvert(mem), true);

  ecrireSommaireAncreOuvert(false, mem);
  effacerProgression(mem);
  assert.equal(lireSommaireAncreOuvert(mem), false);
});
