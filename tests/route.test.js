/**
 * Tests unitaires de `js/logique/route.js`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SEUIL_HORIZONTAL_PX,
  orientationPourLargeur,
  construireCheminSvg,
  construireModeleRoute
} from '../js/logique/route.js';

test('orientationPourLargeur bascule à 1024 px (horizontal > 1024, vertical ≤ 1024)', () => {
  assert.equal(SEUIL_HORIZONTAL_PX, 1024);
  assert.equal(orientationPourLargeur(1440), 'horizontale');
  assert.equal(orientationPourLargeur(1025), 'horizontale');
  assert.equal(orientationPourLargeur(1024), 'verticale');
  assert.equal(orientationPourLargeur(390), 'verticale');
});

test('construireModeleRoute place exactement 5 tronçons, 20 étapes et les 6 losanges officiels', () => {
  for (const mode of ['horizontale', 'verticale', 'hero']) {
    const modele = construireModeleRoute({ mode });
    assert.equal(modele.troncons.length, 5);
    assert.equal(modele.points.length, 20);
    assert.deepEqual(
      modele.controles.map((c) => c.numero),
      [5, 8, 11, 15, 18, 20]
    );
    assert.ok(modele.cheminGlobal.startsWith('M '));

    // Chaque tronçon possède un lien valide, une teinte propre et un tracé non vide
    for (const troncon of modele.troncons) {
      assert.ok(troncon.href.endsWith('.html'));
      assert.ok(troncon.chemin.startsWith('M '));
      assert.ok(troncon.couleurs.couleur.startsWith('var(--phase-'));
    }
  }
});

test('le marqueur GPS se place sur le début de la phase active, ou au départ sur accueil', () => {
  const accueil = construireModeleRoute({ phaseActive: null, mode: 'horizontale' });
  assert.equal(accueil.marqueur.phaseId, null);
  assert.equal(accueil.marqueur.x, accueil.points[0].x);
  assert.equal(accueil.marqueur.y, accueil.points[0].y);

  const identifier = construireModeleRoute({ phaseActive: 'identifier', mode: 'horizontale' });
  const etape9 = identifier.points.find((p) => p.numero === 9);
  assert.equal(identifier.marqueur.phaseId, 'identifier');
  assert.equal(identifier.marqueur.x, etape9.x);
  assert.equal(identifier.marqueur.y, etape9.y);
});

test('construireCheminSvg gère un tableau vide ou un point unique sans erreur', () => {
  assert.equal(construireCheminSvg([]), '');
  assert.equal(construireCheminSvg([{ x: 10, y: 20 }]), 'M 10 20');
});
