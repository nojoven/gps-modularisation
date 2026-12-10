/**
 * ============================================================================
 *  TESTS UNITAIRES — PROPAGATION D'UN RETARD (js/logique/retard.js)
 * ============================================================================
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { propagerRetard } from '../js/logique/retard.js';

describe('Alerte trafic — propagation séquentielle d’un retard', () => {
  it('propage un retard pris à l’étape 1 jusqu’à l’étape 20 avec les 6 postes de contrôle', () => {
    const resultat = propagerRetard(1);
    assert.ok(resultat);
    assert.equal(resultat.etapeOrigine, 1);
    assert.equal(resultat.etapesAvant.length, 0);
    assert.equal(resultat.etapesImpactees.length, 19);
    assert.deepEqual(resultat.controlesImpactes, [5, 8, 11, 15, 18, 20]);
    assert.deepEqual(resultat.phasesImpactees, [
      'Cadrer',
      'Concevoir',
      'Identifier',
      'Produire',
      'Intégrer'
    ]);
  });

  it('laisse intactes les étapes précédentes et décale en dominos toutes les suivantes', () => {
    const resultat = propagerRetard(6);
    assert.ok(resultat);
    assert.deepEqual(
      resultat.etapesAvant.map((e) => e.numero),
      [1, 2, 3, 4, 5]
    );
    assert.equal(resultat.etapesImpactees[0].numero, 7);
    assert.equal(resultat.etapesImpactees[0].rangDomino, 1);
    assert.equal(resultat.etapesImpactees[resultat.etapesImpactees.length - 1].numero, 20);
    assert.deepEqual(resultat.controlesImpactes, [8, 11, 15, 18, 20]);
  });

  it('gère le retard à la dernière étape (20) sans aucune durée ni date inventée', () => {
    const resultat = propagerRetard(20);
    assert.ok(resultat);
    assert.equal(resultat.etapesImpactees.length, 0);
    assert.deepEqual(resultat.controlesImpactes, [20]);
    assert.equal(/\b(jour|semaine|heure|mois)\b/i.test(resultat.resume), false);
  });

  it('rejette les numéros hors du périmètre principal (1 à 20)', () => {
    assert.equal(propagerRetard(0), null);
    assert.equal(propagerRetard(21), null);
    assert.equal(propagerRetard(-3), null);
    assert.equal(propagerRetard('abc'), null);
  });
});
