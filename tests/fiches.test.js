/**
 * ============================================================================
 *  TESTS UNITAIRES — FICHES, BARRIÈRE ET KIT PAR PHASE (js/logique/fiches.js)
 * ============================================================================
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  preparerFicheDeCadrage,
  evaluerBarriereDemarrage,
  piecesDuKitPourPhase,
  mailsPourPhase,
  RUBRIQUES_CRITIQUES_CADRAGE,
  PHRASE_TEMPS_LIBERE
} from '../js/logique/fiches.js';

describe('Fiche de cadrage et barrière de démarrage', () => {
  it('identifie exactement les 3 rubriques critiques (Certification, Disponibilités, Date limite)', () => {
    const lignes = preparerFicheDeCadrage();
    assert.equal(lignes.length, 10);

    const critiques = lignes.filter((l) => l.estCritique).map((l) => l.rubrique);
    assert.deepEqual(critiques, [...RUBRIQUES_CRITIQUES_CADRAGE]);
    assert.ok(PHRASE_TEMPS_LIBERE.toLowerCase().includes("n'engage personne"));
  });

  it('ne lève la barrière de démarrage que lorsque les 3 conditions sont cochées', () => {
    assert.equal(evaluerBarriereDemarrage([false, false, false]).estLevee, false);
    assert.equal(evaluerBarriereDemarrage([true, true, false]).estLevee, false);
    assert.equal(evaluerBarriereDemarrage([true, true, false]).restantes, 1);

    const levee = evaluerBarriereDemarrage([true, true, true]);
    assert.equal(levee.estLevee, true);
    assert.equal(levee.nombreCochees, 3);
    assert.equal(levee.restantes, 0);

    // Fonctionne aussi avec un Set d'indices
    assert.equal(evaluerBarriereDemarrage(new Set([0, 1, 2])).estLevee, true);
    assert.equal(evaluerBarriereDemarrage(new Set([0, 2])).estLevee, false);
  });
});

describe('Pièces du kit et mails par phase', () => {
  it('retrouve les pièces et les 4 mails M1 à M4 pour la phase Cadrer', () => {
    const pieces = piecesDuKitPourPhase('cadrer');
    assert.ok(pieces.length >= 4);

    const mails = mailsPourPhase('cadrer');
    assert.deepEqual(
      mails.map((m) => m.id),
      ['M1', 'M2', 'M3', 'M4']
    );
    for (const mail of mails) {
      assert.ok(mail.objet.length > 0);
      assert.ok(mail.texteBrut.includes('Objet :'));
    }
  });

  it('retrouve les mails propres aux phases Identifier, Produire et Intégrer', () => {
    assert.deepEqual(mailsPourPhase('concevoir').map((m) => m.id), []);
    assert.deepEqual(mailsPourPhase('identifier').map((m) => m.id), ['M5', 'M6']);
    assert.deepEqual(mailsPourPhase('produire').map((m) => m.id), ['M7']);
    assert.deepEqual(mailsPourPhase('integrer').map((m) => m.id), ['M8', 'M9']);
  });
});
