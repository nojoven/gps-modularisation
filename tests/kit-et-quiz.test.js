/**
 * Tests de cohérence entre le kit de lancement, le quiz et l'Excel.
 *
 * Ils garantissent que les deux fichiers ajoutés à la main (kit.js, quiz.js)
 * restent compatibles avec processus.js, tiré automatiquement de l'Excel.
 * Lancement : node --test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { ETAPES, PHASES, ROLES, POINTS_OUVERTS } from "../donnees/processus.js";
import { QUI_FAIT_QUOI, MAILS, STATUTS_DE_VALIDATION } from "../donnees/kit.js";
import { QUESTIONS } from "../donnees/quiz.js";

// Raccourcis de lecture.
const etape = (n) => ETAPES.find((e) => e.numero === n);
const libelleRole = (id) => ROLES.find((r) => r.id === id).libelle;
const bonneReponse = (id) => {
  const q = QUESTIONS.find((x) => x.id === id);
  return q.choix[q.bonne];
};

test("le kit décrit les étapes 1 à 20, ni plus ni moins", () => {
  assert.deepEqual(QUI_FAIT_QUOI.map((l) => l.etape), Array.from({ length: 20 }, (_, i) => i + 1));
});

test("chaque ligne du kit a un livrable, un critère de sortie et un relais", () => {
  for (const ligne of QUI_FAIT_QUOI) {
    for (const champ of ["porteur", "livrable", "critereSortie", "passeLaMainA"]) {
      assert.ok(ligne[champ].length > 0, `étape ${ligne.etape}, champ ${champ}`);
    }
  }
});

test("le porteur du kit concorde avec l'Excel, sauf à l'étape 17 signalée comme point ouvert", () => {
  for (const ligne of QUI_FAIT_QUOI) {
    if (ligne.etape === 17) continue;
    const premierPorteur = libelleRole(etape(ligne.etape).porteurs[0]).toLowerCase();
    // Le kit ajoute parfois une précision entre parenthèses : on compare le début.
    const porteurKit = ligne.porteur.toLowerCase().replace(/\s*\(.*\)$/, "");
    assert.equal(porteurKit, premierPorteur, `étape ${ligne.etape}`);
  }
  assert.ok(POINTS_OUVERTS.some((p) => p.etape === 17));
});

test("les mails renvoient à des étapes existantes du périmètre principal", () => {
  for (const mail of MAILS) {
    for (const n of mail.etapes) assert.ok(n >= 1 && n <= 20, `${mail.id} → étape ${n}`);
  }
  assert.equal(MAILS.length, 9);
});

test("trois statuts de validation, ni plus ni moins", () => {
  assert.deepEqual(STATUTS_DE_VALIDATION.map((s) => s.statut), ["validé", "validé avec réserves", "refusé"]);
});

test("chaque question du quiz est bien formée", () => {
  const ids = new Set();
  const phasesValides = new Set(["general", ...PHASES.map((p) => p.id)]);
  for (const q of QUESTIONS) {
    assert.ok(!ids.has(q.id), `identifiant en double : ${q.id}`);
    ids.add(q.id);
    assert.ok(phasesValides.has(q.phase), `${q.id} : phase inconnue`);
    assert.ok(q.choix.length >= 2 && q.choix.length <= 4, `${q.id} : nombre de choix`);
    assert.ok(Number.isInteger(q.bonne) && q.bonne >= 0 && q.bonne < q.choix.length, `${q.id} : index de la bonne réponse`);
    assert.equal(new Set(q.choix).size, q.choix.length, `${q.id} : propositions en double`);
    assert.ok(q.explication.length > 0 && q.source.length > 0, `${q.id} : explication ou source manquante`);
  }
});

test("chaque phase du périmètre principal a au moins deux questions", () => {
  for (const phase of PHASES.filter((p) => p.perimetrePrincipal)) {
    const nombre = QUESTIONS.filter((q) => q.phase === phase.id).length;
    assert.ok(nombre >= 2, `${phase.nom} : ${nombre} question(s)`);
  }
});

test("les réponses du quiz concordent avec les données de l'Excel", () => {
  // Étape 12 : la phase attendue est celle de l'Excel.
  const phase12 = PHASES.find((p) => p.etapes.includes(12)).nom;
  assert.equal(bonneReponse("i-phase-etape12"), phase12);
  // Nombre de points de contrôle.
  assert.equal(ETAPES.filter((e) => e.estPointDeControle).length, 6);
  assert.equal(bonneReponse("g-nb-controles"), "Six");
  // Porteurs cités par le quiz.
  assert.match(bonneReponse("c-decision").toLowerCase(), new RegExp(libelleRole(etape(1).porteurs[0]).toLowerCase()));
  assert.match(bonneReponse("co-premier-valideur").toLowerCase(), new RegExp(libelleRole(etape(5).porteurs[0]).toLowerCase()));
  assert.match(bonneReponse("i-controleur").toLowerCase(), new RegExp(libelleRole(etape(11).porteurs[0]).toLowerCase()));
  assert.match(bonneReponse("in-admin").toLowerCase(), /administrateur pédagogique innop'ia/);
  assert.deepEqual(etape(19).porteurs, ["admin"]);
});
