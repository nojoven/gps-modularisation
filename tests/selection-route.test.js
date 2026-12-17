/** Vérifie la sélection exclusive et la réciprocité des porteurs sur toute la route. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ETAPES, ROLES } from '../donnees/processus.js';
import { rolesDeLEtape } from '../js/logique/roles.js';
import { basculerSelection } from '../js/logique/selection-route.js';

test('les vingt étapes et les neuf rôles se répondent exactement dans les deux sens', () => {
  assert.equal(ETAPES.length, 20);
  assert.equal(ROLES.length, 9);
  for (const etape of ETAPES) {
    const choix = basculerSelection(null, 'etape', etape.numero);
    assert.ok(choix.url.endsWith(`#etape-${etape.numero}`));
    for (const role of ROLES) {
      const { resume } = basculerSelection(null, 'role', role.id);
      const intervient = choix.roles.some((porteur) => porteur.id === role.id);
      assert.equal(intervient, etape.porteurs.includes(role.id));
      assert.equal(intervient, resume.numerosPrincipaux.includes(etape.numero));
    }
  }
});

test('les deux porteurs de la publication définitive sont associés à la même étape', () => {
  assert.deepEqual(rolesDeLEtape('17').map((role) => role.id), ['controleur', 'lms']);
  assert.deepEqual(rolesDeLEtape(21), []);
});

test('un nouveau choix remplace le précédent, un second clic efface chaque type de choix', () => {
  let choix = null;
  for (const [type, id] of [['etape', 5], ['role', 'pilote'], ['phase', 'produire']]) {
    choix = basculerSelection(choix, type, id);
    assert.deepEqual(choix, basculerSelection(null, type, id));
    assert.equal(choix.id, id);
    assert.equal(basculerSelection(choix, type, String(id)), null);
  }
  assert.equal(choix.roles.length, 4);
});

test('les sélections inconnues ne produisent aucune correspondance', () => {
  for (const type of ['etape', 'phase', 'role', 'inconnu']) {
    assert.equal(basculerSelection(null, type, 'invalide'), null);
  }
});
