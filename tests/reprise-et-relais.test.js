/** Vérifie les reprises non arbitrées et les badges de destination des relais. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ETAPES, PHASES, ROLES } from '../donnees/processus.js';
import { construireRangeeLogigramme, statutsPosteDeControle } from '../js/logique/logigramme.js';
import { rendreRelaisEntreEtapes } from '../js/vues/phase-relais.js';

const rangees = PHASES.filter((phase) => phase.perimetrePrincipal)
  .map((phase) => construireRangeeLogigramme(phase.id));

test('aucune des vingt étapes ne désigne une destination de reprise', () => {
  const cases = rangees.flatMap((rangee) => rangee.cases);
  assert.equal(cases.length, 20);
  for (const etape of cases) {
    assert.equal(etape.etapeRetourSiRefus, null);
    if (etape.aRevueDeValidation) {
      const refus = statutsPosteDeControle(etape.numero).find((statut) => statut.cle === 'refuse');
      assert.equal(refus.etapeRetour, null);
    }
  }
});

test('chaque relais rend tous les porteurs de l’étape suivante dans leur ordre officiel', () => {
  let relaisVers17 = false;
  for (const transition of rangees.flatMap((rangee) => rangee.transitions)) {
    const suivante = ETAPES.find((etape) => etape.numero === transition.vers);
    assert.deepEqual(transition.rolesCibles.map((role) => role.id), suivante.porteurs);
    if (!transition.changementDeRole) continue;

    const html = rendreRelaisEntreEtapes(transition);
    const destination = html.split('<div class="relais-extremite">').at(-1);
    const libelles = Array.from(destination.matchAll(/<span class="badge-role"[^>]*>\s*([^<]+)<\/span>/g),
      (badge) => badge[1].trim());
    assert.deepEqual(libelles, suivante.porteurs.map((id) => ROLES.find((role) => role.id === id).libelle));
    if (transition.de === 16 && transition.vers === 17) {
      assert.deepEqual(libelles, ['Contrôleur qualité pédagogique', 'Gestionnaire LMS']);
      relaisVers17 = true;
    }
  }
  assert.ok(relaisVers17);
});
