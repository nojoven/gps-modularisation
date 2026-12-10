/**
 * Tests unitaires de `js/logique/navigation.js`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  URLS_PHASES,
  phasesPrincipales,
  phaseParId,
  etapesDeLaPhase,
  phasePrecedente,
  phaseSuivante,
  etapeParNumero,
  phaseDeLEtape,
  urlDeLaPhase,
  roleParId
} from '../js/logique/navigation.js';

test('phasesPrincipales renvoie exactement les 5 phases du périmètre principal', () => {
  const principales = phasesPrincipales();
  assert.equal(principales.length, 5);
  assert.deepEqual(
    principales.map((p) => p.id),
    ['cadrer', 'concevoir', 'identifier', 'produire', 'integrer']
  );
});

test('phaseParId accepte un id, une clé Excel, la casse mixte, et renvoie null si inconnu', () => {
  assert.equal(phaseParId('cadrer')?.numero, 1);
  assert.equal(phaseParId('IDENTIFIER')?.id, 'identifier');
  assert.equal(phaseParId('mettre-a-jour')?.numero, 6);
  assert.equal(phaseParId('inexistante'), null);
  assert.equal(phaseParId(''), null);
  assert.equal(phaseParId(null), null);
});

test('etapesDeLaPhase respecte les plages officielles (Identifier 9-12, Produire 13-17)', () => {
  assert.deepEqual(etapesDeLaPhase('cadrer').map((e) => e.numero), [1, 2, 3]);
  assert.deepEqual(etapesDeLaPhase('concevoir').map((e) => e.numero), [4, 5, 6, 7, 8]);
  assert.deepEqual(etapesDeLaPhase('identifier').map((e) => e.numero), [9, 10, 11, 12]);
  assert.deepEqual(etapesDeLaPhase('produire').map((e) => e.numero), [13, 14, 15, 16, 17]);
  assert.deepEqual(etapesDeLaPhase('integrer').map((e) => e.numero), [18, 19, 20]);
  assert.deepEqual(etapesDeLaPhase('mettre-a-jour').map((e) => e.numero), [21, 22, 23, 24]);
  assert.deepEqual(etapesDeLaPhase('inconnue'), []);
});

test('phasePrecedente et phaseSuivante gèrent les bornes et phases inconnues', () => {
  assert.equal(phasePrecedente('cadrer'), null);
  assert.equal(phaseSuivante('cadrer')?.id, 'concevoir');
  assert.equal(phasePrecedente('identifier')?.id, 'concevoir');
  assert.equal(phaseSuivante('identifier')?.id, 'produire');
  assert.equal(phasePrecedente('integrer')?.id, 'produire');
  assert.equal(phaseSuivante('integrer'), null);
  assert.equal(phasePrecedente('inconnue'), null);
  assert.equal(phaseSuivante('inconnue'), null);
});

test('etapeParNumero et phaseDeLEtape gèrent nombres, chaînes et cas invalides', () => {
  assert.equal(etapeParNumero(5)?.estPointDeControle, true);
  assert.equal(etapeParNumero('12')?.numero, 12);
  assert.equal(etapeParNumero(0), null);
  assert.equal(etapeParNumero(25), null);
  assert.equal(etapeParNumero('abc'), null);

  assert.equal(phaseDeLEtape(1)?.id, 'cadrer');
  assert.equal(phaseDeLEtape(12)?.id, 'identifier');
  assert.equal(phaseDeLEtape(13)?.id, 'produire');
  assert.equal(phaseDeLEtape(24)?.id, 'mettre-a-jour');
  assert.equal(phaseDeLEtape(99), null);
});

test('urlDeLaPhase construit les URL des 6 pages et les ancres d’étape', () => {
  assert.equal(URLS_PHASES.cadrer, 'phase-1-cadrer.html');
  assert.equal(urlDeLaPhase('concevoir'), 'phase-2-concevoir.html');
  assert.equal(urlDeLaPhase('concevoir', 5), 'phase-2-concevoir.html#etape-5');
  assert.equal(urlDeLaPhase('mettre-a-jour'), 'phase-5-integrer.html#apres-arrivee');
  assert.equal(urlDeLaPhase('mettre-a-jour', 22), 'phase-5-integrer.html#etape-22');
  assert.equal(urlDeLaPhase('inconnue'), null);
});

test('roleParId retrouve les rôles officiels et les destinataires collectifs', () => {
  assert.equal(roleParId('pilote')?.libelle, 'Pilote de programme');
  assert.equal(roleParId('pilote')?.couleur, '#CFE4FF');
  assert.equal(roleParId('equipe-projet')?.libelle, 'Équipe projet (au complet)');
  assert.equal(roleParId('inconnu'), null);
});
