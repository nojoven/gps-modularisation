/** Réseau partagé, ponts du positionnement, validation et équivalence des textes. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { PARCOURS_ADAPTE as parcours } from '../donnees/page-modularisation.js';
import { modeleParcours, positionParcours } from '../js/animations/parcours-3d.js';
import { decrireItineraire, monterSectionParcoursAdapte } from '../js/vues/modularisation-parcours.js';

test('les cinq temps partagent six modules en deux blocs et une seule arrivée', () => {
  assert.equal(parcours.scenario.length, 5);
  for (let t = 0; t < 5; t++) {
    const plan = modeleParcours(t);
    assert.deepEqual(plan.modules.map(m => m.code), ['M1', 'M2', 'M3', 'M4', 'M5', 'M6']);
    assert.deepEqual(plan.modules.map(m => m.bloc), [1, 1, 1, 2, 2, 2]);
    assert.equal(plan.arrivee.nom, 'Certification');
    assert.equal(plan.itineraires.length, 3);
    for (const trajet of plan.itineraires) {
      assert.deepEqual(trajet.passages.map(p => p.x), plan.modules.map(m => m.x));
      assert.equal(positionParcours(trajet, 1)[0], plan.arrivee.x);
    }
  }
});

test('départ et arrivée communs, même distance apparente à tout instant, trois voies distinctes', () => {
  for (let t = 0; t < 5; t++) {
    const { itineraires } = modeleParcours(t);
    for (const p of [0, 1]) {
      const origine = positionParcours(itineraires[0], p);
      itineraires.forEach(trajet => assert.deepEqual(positionParcours(trajet, p), origine));
    }
    assert.equal(new Set(itineraires.map(trajet => positionParcours(trajet, 0.5)[2])).size, 3);
    for (let i = 0; i <= 100; i++) {
      const distances = itineraires.map(trajet => positionParcours(trajet, i / 100)[0]);
      assert.equal(new Set(distances).size, 1);
    }
  }
});

test('les ponts des temps 4 et 5 correspondent exactement aux acquis du positionnement', () => {
  for (let t = 0; t < 5; t++) {
    modeleParcours(t).itineraires.forEach((trajet, i) => {
      const [depart, sol] = positionParcours(trajet, 0);
      const ponts = [['M1', 'M2'], ['M4'], ['M1', 'M4', 'M5']][i];
      trajet.passages.forEach(({ code, x, pont }, j) => {
        const attendu = t >= 3 && parcours.scenario[2].lignes[i][j] === 'acquis-constate';
        const hauteur = positionParcours(trajet, (x - depart) / trajet.longueur)[1];
        assert.equal(attendu, t >= 3 && ponts.includes(code));
        assert.equal(pont, attendu);
        assert.ok(attendu ? hauteur > sol : hauteur === sol);
      });
    });
  }
});

test('seul le temps 4 est une proposition et le temps 5 valide uniquement les modules survolés', () => {
  const etapes = parcours.scenario;
  assert.deepEqual(etapes.map(t => t.propose), [false, false, false, true, false]);
  assert.deepEqual(etapes[3].lignes, etapes[2].lignes);
  assert.ok(!etapes.slice(0, 4).flatMap(t => t.lignes.flat()).includes('non-suivi'));
  etapes.forEach((etape, t) => {
    const plan = modeleParcours(t);
    assert.equal(plan.pointilles, t === 3);
    plan.itineraires.forEach((trajet, i) => trajet.passages.forEach((p, j) => {
      assert.equal(p.etat, etape.lignes[i][j]);
      assert.equal(p.etat === 'non-suivi', t === 4 && p.pont);
    }));
  });
  const premier = modeleParcours(4).itineraires[1].passages[0];
  assert.equal(premier.etat, 'acquis-constate');
  assert.equal(premier.pont, false);
});

test('les trois synthèses reprennent le temps 3, y compris M1 à suivre pour le deuxième apprenant', () => {
  assert.deepEqual(parcours.apprenants.map((nom, i) => decrireItineraire(i)), [
    'Apprenant 1 : M3 à renforcer ; M4, M5 et M6 à suivre ; acquis validés pour M1 et M2.',
    'Apprenant 2 : M2 et M6 à renforcer ; M1, M3 et M5 à suivre ; acquis validé pour M4.',
    'Apprenant 3 : M2, M3 et M6 à suivre ; acquis validés pour M1, M4 et M5.'
  ]);
});

test('la section conserve les commandes et les quatre couches en HTML dans les deux modes', () => {
  const hote = {};
  monterSectionParcoursAdapte(hote);
  const html = hote.innerHTML;
  for (const [attribut, nombre] of Object.entries({
    'data-parcours-aller': 5, 'data-explorer': 6, 'data-choisir': 3,
    'data-parcours-cert': 1, 'data-parcours-action': 4, 'data-parcours-temps': 5
  })) assert.equal(html.split(attribut).length - 1, nombre);
  for (const nom of parcours.couchesModule) assert.ok(html.includes(nom));
  assert.doesNotMatch(html, /Reprendre|Rejouer/);
});
