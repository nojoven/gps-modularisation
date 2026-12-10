/**
 * ============================================================================
 *  TESTS UNITAIRES — LOGIQUE DES RÔLES (js/logique/roles.js)
 * ============================================================================
 *  Vérifie le filtrage par rôle, la gestion d'un rôle inconnu, les étapes
 *  partagées (notamment l'étape 17), le résumé « Vous intervenez à N étapes »
 *  et la persistance sécurisée dans un stockage mémoire injectable.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  listerRoles,
  roleOfficielParId,
  etapesDuRole,
  resumerRole,
  formaterResumeInterventions,
  lireRoleChoisi,
  enregistrerRoleChoisi
} from '../js/logique/roles.js';
import { creerStockageMemoire } from '../js/logique/stockage.js';

describe('Logique des rôles — catalogue et recherche', () => {
  it('liste exactement les 9 rôles officiels du logigramme avec leurs couleurs', () => {
    const roles = listerRoles();
    assert.equal(roles.length, 9);
    assert.equal(roles[0].id, 'commanditaire');
    assert.equal(roles[8].id, 'admin');
    for (const role of roles) {
      assert.match(role.couleur, /^#[0-9A-F]{6}$/i);
      assert.ok(role.libelle.length > 0);
    }
  });

  it('renvoie null pour un rôle inconnu, vide ou non textuel', () => {
    assert.equal(roleOfficielParId('responsable-filiere'), null);
    assert.equal(roleOfficielParId(''), null);
    assert.equal(roleOfficielParId('   '), null);
    assert.equal(roleOfficielParId(null), null);
    assert.equal(roleOfficielParId(42), null);
  });

  it('retrouve un rôle officiel indépendamment de la casse et des espaces', () => {
    const pilote = roleOfficielParId('  PILOTE  ');
    assert.ok(pilote);
    assert.equal(pilote.id, 'pilote');
    assert.equal(pilote.couleur, '#CFE4FF');
  });
});

describe('Logique des rôles — étapes, rôles partagés et rôle inconnu', () => {
  it('renvoie un tableau vide pour un rôle inconnu', () => {
    assert.deepEqual(etapesDuRole('role-inexistant'), []);
    assert.equal(resumerRole('role-inexistant'), null);
  });

  it('gère le rôle partagé à l’étape 17 (Contrôleur qualité et Gestionnaire LMS)', () => {
    const etapesControleur = etapesDuRole('controleur').map((e) => e.numero);
    const etapesLms = etapesDuRole('lms').map((e) => e.numero);

    assert.deepEqual(etapesControleur, [11, 17]);
    assert.deepEqual(etapesLms, [14, 17]);

    const resumeControleur = resumerRole('controleur');
    const etape17 = resumeControleur.etapesPrincipales.find((e) => e.numero === 17);
    assert.ok(etape17);
    assert.equal(etape17.estPartagee, true);
    assert.deepEqual(etape17.porteurs, ['controleur', 'lms']);
  });

  it('gère le rôle partagé à l’étape 23 après mise en exploitation', () => {
    const controleurTout = etapesDuRole('controleur', {
      inclureApresExploitation: true
    }).map((e) => e.numero);
    const adminTout = etapesDuRole('admin', {
      inclureApresExploitation: true
    }).map((e) => e.numero);

    assert.deepEqual(controleurTout, [11, 17, 23]);
    assert.deepEqual(adminTout, [19, 23, 24]);
  });

  it('calcule correctement le résumé du Pilote de programme (7 étapes, 3 contrôles)', () => {
    const resume = resumerRole('pilote');
    assert.ok(resume);
    assert.deepEqual(resume.numerosPrincipaux, [2, 3, 8, 9, 12, 18, 20]);
    assert.equal(resume.nombreEtapes, 7);
    assert.equal(resume.nombreControles, 3);
    assert.equal(resume.phraseResume, 'Vous intervenez à 7 étapes');
    assert.deepEqual(
      resume.phasesConcernees.map((p) => p.id),
      ['cadrer', 'concevoir', 'identifier', 'integrer']
    );
  });

  it('accorde correctement le singulier et le pluriel dans la phrase de synthèse', () => {
    assert.equal(formaterResumeInterventions(1), 'Vous intervenez à 1 étape');
    assert.equal(formaterResumeInterventions(3), 'Vous intervenez à 3 étapes');
    const resumeExpert = resumerRole('expert');
    assert.equal(resumeExpert.phraseResume, 'Vous intervenez à 1 étape');
  });
});

describe('Logique des rôles — mémorisation protégée', () => {
  it('enregistre, relit et efface un rôle officiel valide', () => {
    const stockage = creerStockageMemoire();
    assert.equal(lireRoleChoisi(stockage), null);

    assert.equal(enregistrerRoleChoisi('ingenieur', stockage), true);
    assert.equal(lireRoleChoisi(stockage), 'ingenieur');

    assert.equal(enregistrerRoleChoisi(null, stockage), true);
    assert.equal(lireRoleChoisi(stockage), null);
  });

  it('refuse d’enregistrer un rôle inconnu et ignore une valeur corrompue', () => {
    const stockage = creerStockageMemoire();
    assert.equal(enregistrerRoleChoisi('intrus', stockage), false);
    assert.equal(lireRoleChoisi(stockage), null);

    stockage.setItem('gps-innopia:role-choisi', JSON.stringify('role-obsolete'));
    assert.equal(lireRoleChoisi(stockage), null);
  });
});
