/**
 * ============================================================================
 *  TESTS UNITAIRES — LOGIGRAMME ET POSTES DE CONTRÔLE (js/logique/logigramme.js)
 * ============================================================================
 *  Vérifie la reconstruction de la rangée officielle sur les 5 phases :
 *  formes (rectangle/losange), couleurs des rôles, ordre, transitions de relais,
 *  nettoyage des POINTS_OUVERTS et demi-tour obligatoire sur un refus.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  construireRangeeLogigramme,
  statutsPosteDeControle,
  nettoyerTexteEtape
} from '../js/logique/logigramme.js';
import { ROLES } from '../donnees/processus.js';

describe('Logigramme — reconstruction des cinq phases', () => {
  it('reconstruit les 5 phases principales dans le bon ordre avec les bonnes plages', () => {
    const attendus = [
      ['cadrer', [1, 2, 3], 0],
      ['concevoir', [4, 5, 6, 7, 8], 2],
      ['identifier', [9, 10, 11, 12], 1],
      ['produire', [13, 14, 15, 16, 17], 1],
      ['integrer', [18, 19, 20], 2]
    ];

    for (const [idPhase, numerosAttendus, nbControles] of attendus) {
      const rangee = construireRangeeLogigramme(idPhase);
      assert.ok(rangee, `Phase ${idPhase} doit être construite`);
      assert.deepEqual(
        rangee.cases.map((c) => c.numero),
        numerosAttendus
      );
      assert.equal(rangee.nombreControles, nbControles);
    }
  });

  it('attribue la forme losange uniquement aux 6 postes de contrôle officiels', () => {
    const losanges = [];
    for (const id of ['cadrer', 'concevoir', 'identifier', 'produire', 'integrer']) {
      const rangee = construireRangeeLogigramme(id);
      for (const c of rangee.cases) {
        if (c.estPointDeControle) {
          assert.equal(c.forme, 'losange');
          losanges.push(c.numero);
        } else {
          assert.equal(c.forme, 'rectangle');
        }
      }
    }
    assert.deepEqual(losanges, [5, 8, 11, 15, 18, 20]);
  });

  it('utilise les couleurs officielles des rôles porteurs et détecte les relais', () => {
    const couleursParId = new Map(ROLES.map((r) => [r.id, r.couleur]));
    const cadrer = construireRangeeLogigramme('cadrer');

    assert.equal(cadrer.cases[0].couleurPrincipale, couleursParId.get('commanditaire'));
    assert.equal(cadrer.cases[1].couleurPrincipale, couleursParId.get('pilote'));
    assert.equal(cadrer.cases[2].couleurPrincipale, couleursParId.get('pilote'));

    // Étape 1 -> 2 : changement de rôle (Commanditaire -> Pilote), donc relais
    assert.equal(cadrer.transitions[0].changementDeRole, true);
    assert.ok(cadrer.transitions[0].livrableTransmis.length > 0);
    // Étape 2 -> 3 : même rôle (Pilote -> Pilote)
    assert.equal(cadrer.transitions[1].changementDeRole, false);
  });

  it('attribue à l’étape 17 la couleur du Gestionnaire LMS comme dans le logigramme officiel', () => {
    const couleursParId = new Map(ROLES.map((r) => [r.id, r.couleur]));
    const produire = construireRangeeLogigramme('produire');
    const etape17 = produire.cases.find((c) => c.numero === 17);
    assert.ok(etape17);
    assert.equal(etape17.couleurPrincipale, couleursParId.get('lms'));
    assert.equal(etape17.couleurPrincipale, '#FFD6F5');
  });

  it('n’active la revue de validation (3 réponses) qu’aux postes 5, 8, 11, 15 et 20, pas au poste 18', () => {
    const avecRevue = [];
    for (const id of ['cadrer', 'concevoir', 'identifier', 'produire', 'integrer']) {
      const rangee = construireRangeeLogigramme(id);
      for (const c of rangee.cases) {
        if (c.aRevueDeValidation) {
          avecRevue.push(c.numero);
        }
      }
    }
    assert.deepEqual(avecRevue, [5, 8, 11, 15, 20]);

    const integrer = construireRangeeLogigramme('integrer');
    const etape18 = integrer.cases.find((c) => c.numero === 18);
    assert.equal(etape18.estPointDeControle, true);
    assert.equal(etape18.forme, 'losange');
    assert.equal(etape18.aRevueDeValidation, false);
  });

  it('nettoie les points d’interrogation des étapes en POINTS_OUVERTS sans prendre parti', () => {
    const integrer = construireRangeeLogigramme('integrer');
    const etape19 = integrer.cases.find((c) => c.numero === 19);
    assert.ok(etape19);
    for (const action of etape19.actions) {
      assert.equal(action.includes('?'), false);
    }
    assert.ok(
      etape19.actions.some((a) => a.includes("s'il est retenu")),
      "L'action EVAL de l'étape 19 doit reprendre la formulation prudente du kit"
    );
    assert.equal(nettoyerTexteEtape('Texte test ?', 17), 'Texte test');
  });

  it('renvoie null pour une phase inconnue ou hors périmètre principal', () => {
    assert.equal(construireRangeeLogigramme('inconnue'), null);
    assert.equal(construireRangeeLogigramme('mettre-a-jour'), null);
  });
});

describe('Postes de contrôle — trois réponses et demi-tour sur refus', () => {
  it('renvoie les 3 statuts officiels et impose un demi-tour sans contournement sur refus', () => {
    const statuts = statutsPosteDeControle(5);
    assert.equal(statuts.length, 3);
    assert.deepEqual(
      statuts.map((s) => s.statut),
      ['validé', 'validé avec réserves', 'refusé']
    );

    const valide = statuts.find((s) => s.cle === 'valide');
    const reserves = statuts.find((s) => s.cle === 'reserves');
    const refuse = statuts.find((s) => s.cle === 'refuse');

    assert.equal(valide.declencheDemiTour, false);
    assert.equal(reserves.declencheDemiTour, false);
    assert.equal(
      reserves.consequence,
      'Validé avec réserves : les réserves sont listées par écrit.'
    );
    assert.equal(refuse.declencheDemiTour, true);
    assert.equal(refuse.etapeRetour, 4);

    // Aucun statut ne contourne jamais le poste de contrôle
    for (const s of statuts) {
      assert.equal(s.contourneControle, false);
    }
  });
});
