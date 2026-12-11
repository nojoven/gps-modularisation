/**
 * ============================================================================
 *  TESTS UNITAIRES — VERSION ANTI-CACHE UNIQUE (outils/version.mjs)
 * ============================================================================
 *  Échoue si deux numéros `?v=` diffèrent dans le site, si un paramètre `?v=`
 *  s'écarte de `VERSION_SITE`, ou si une feuille CSS / un module d'entrée HTML
 *  oublie son paramètre `?v=`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';

import {
  VERSION_SITE,
  estVersionValide,
  collecterVersions
} from '../outils/version.mjs';

const RACINE = path.resolve('.');

test('estVersionValide accepte X.Y et X.Y.Z et rejette les formats invalides', () => {
  assert.equal(estVersionValide('8.4'), true);
  assert.equal(estVersionValide('9.0.1'), true);
  assert.equal(estVersionValide(''), false);
  assert.equal(estVersionValide('v8.4'), false);
  assert.equal(estVersionValide('8'), false);
  assert.equal(estVersionValide(null), false);
});

test('tous les paramètres ?v= du site sont identiques et alignés sur VERSION_SITE', () => {
  assert.equal(
    estVersionValide(VERSION_SITE),
    true,
    `VERSION_SITE invalide : ${VERSION_SITE}`
  );

  const bilan = collecterVersions(RACINE);
  assert.ok(bilan.occurrences.length > 0, 'Aucune occurrence ?v= trouvée');
  assert.deepEqual(
    bilan.versionsDistinctes,
    [VERSION_SITE],
    `Versions ?v= divergentes détectées (attendu uniquement ${VERSION_SITE}) : ${bilan.versionsDistinctes.join(', ')}`
  );
  assert.deepEqual(
    bilan.sansVersionHtml,
    [],
    `Feuilles CSS ou scripts HTML sans paramètre ?v= : ${JSON.stringify(bilan.sansVersionHtml)}`
  );
});
