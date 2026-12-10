/**
 * Tests de la définition de la rotation.
 * Lancement : node --test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import * as rotations from "../donnees/rotations.js";

const { ROTATION } = rotations;

test("une rotation dure 3 semaines : 1 à l'école, 2 en entreprise", () => {
  assert.equal(ROTATION.dureeEnSemaines, 3);
  assert.equal(ROTATION.semainesEcole, 1);
  assert.equal(ROTATION.semainesEntreprise, 2);
});

test("la rotation s'appelle « Stage » dans l'onglet 4 du tableau de modularisation", () => {
  assert.equal(ROTATION.nomDansLeTableau, "Stage");
  assert.equal(ROTATION.onglet, "4. ORDONNANCEMENT HORAIRE");
  assert.match(ROTATION.definition, /Stage/);
});

test("le fichier ne contient aucune donnée propre à une formation (heures, modules chiffrés)", () => {
  assert.deepEqual(Object.keys(rotations), ["ROTATION"]);
  assert.doesNotMatch(ROTATION.definition, /\d+\s?h\b/);
});
