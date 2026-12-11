/**
 * Tests d'intégrité des données métier.
 *
 * Ils vérifient que donnees/processus.js reste fidèle au processus officiel
 * (Excel + logigramme). Si l'un d'eux échoue après une modification, c'est
 * la modification qu'il faut revoir, pas le test — sauf si le processus
 * officiel lui-même a changé.
 *
 * Lancement : node --test   (aucune dépendance à installer)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ROLES, PHASES, ETAPES, DESTINATAIRES_COLLECTIFS, POINTS_OUVERTS, POINTS_RESOLUS
} from "../donnees/processus.js";
import { CENTRES, DEPLOIEMENT } from "../donnees/innopia.js";

// Identifiants reconnus comme porteurs ou destinataires.
const idsConnus = new Set([
  ...ROLES.map((r) => r.id),
  ...DESTINATAIRES_COLLECTIFS.map((d) => d.id)
]);

test("le processus compte 20 étapes numérotées de 1 à 20 sans trou", () => {
  assert.deepEqual(ETAPES.map((e) => e.numero), Array.from({ length: 20 }, (_, i) => i + 1));
});

test("le périmètre principal compte 5 phases et 20 étapes", () => {
  assert.equal(PHASES.length, 5);
  const principales = PHASES.filter((p) => p.perimetrePrincipal).flatMap((p) => p.etapes);
  assert.equal(principales.length, 20);
});

test("chaque phase couvre les bonnes étapes (Identifier 9-12, Produire 13-17)", () => {
  const plages = Object.fromEntries(PHASES.map((p) => [p.id, p.etapes]));
  assert.deepEqual(plages.cadrer, [1, 2, 3]);
  assert.deepEqual(plages.concevoir, [4, 5, 6, 7, 8]);
  assert.deepEqual(plages.identifier, [9, 10, 11, 12]);
  assert.deepEqual(plages.produire, [13, 14, 15, 16, 17]);
  assert.deepEqual(plages.integrer, [18, 19, 20]);
  assert.equal(plages["mettre-a-jour"], undefined);
});

test("la phase déclarée dans chaque étape correspond à sa phase", () => {
  for (const phase of PHASES) {
    for (const numero of phase.etapes) {
      const etape = ETAPES.find((e) => e.numero === numero);
      assert.equal(etape.phase, phase.cleExcel, `étape ${numero}`);
    }
  }
});

test("il y a exactement six points de contrôle : 5, 8, 11, 15, 18, 20", () => {
  const controles = ETAPES.filter((e) => e.estPointDeControle).map((e) => e.numero);
  assert.deepEqual(controles, [5, 8, 11, 15, 18, 20]);
});

test("les neuf rôles officiels sont présents, avec une couleur hexadécimale", () => {
  assert.equal(ROLES.length, 9);
  for (const role of ROLES) assert.match(role.couleur, /^#[0-9A-F]{6}$/i, role.id);
});

test("chaque étape a au moins un porteur, et tous les acteurs cités sont connus", () => {
  for (const etape of ETAPES) {
    assert.ok(etape.porteurs.length > 0, `étape ${etape.numero} sans porteur`);
    for (const id of [...etape.porteurs, ...etape.destinataires]) {
      assert.ok(idsConnus.has(id), `acteur inconnu « ${id} » à l'étape ${etape.numero}`);
    }
  }
});

test("chaque étape a un intitulé et au moins une action", () => {
  for (const etape of ETAPES) {
    assert.ok(etape.intitule.length > 0, `étape ${etape.numero}`);
    assert.ok(etape.actions.length > 0, `étape ${etape.numero}`);
  }
});

test("les points ouverts connus restent signalés (17, 18, 19)", () => {
  const etapes = POINTS_OUVERTS.map((p) => p.etape);
  assert.ok(etapes.includes(17));
  assert.ok(etapes.includes(18));
  assert.ok(etapes.includes(19));
});

test("la suppression des étapes 21 à 24 est consignée dans POINTS_RESOLUS et DEPLOIEMENT est renseigné", () => {
  assert.ok(POINTS_RESOLUS.some((p) => /21 à 24/.test(p.sujet)));
  assert.equal(
    DEPLOIEMENT,
    "Une fois la formation intégrée, son déploiement commercial est conduit par d'autres équipes : il ne fait pas partie du processus de modularisation."
  );
});

test("les quatre centres INNOPIA incluent les quatre sites de la FIM sans mise en avant", () => {
  assert.equal(CENTRES.length, 4);
  const fim = CENTRES.find((c) => c.nom === "FIM");
  assert.ok(fim);
  assert.equal(fim.ville, "Quatre sites : Cherbourg, Saint-Lô (deux sites), Granville");
  for (const centre of CENTRES) {
    assert.equal(centre.precision, "");
  }
});
