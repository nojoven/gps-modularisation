/** Lot 24 — versions du déploiement, sélection mobile et liaisons de Produire. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { monterLogigrammeComplet } from '../js/vues/logigramme.js';
import { monterSchemaProduire } from '../js/vues/schema-produire.js';

const lire = nom => readFileSync(new URL('../' + nom, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('Toutes les occurrences des cinq actions utilisent la version attendue', () => {
  const versions = {
    checkout: 'v6',
    'setup-node': 'v6',
    'configure-pages': 'v6',
    'upload-pages-artifact': 'v5',
    'deploy-pages': 'v5'
  };
  const workflow = lire('.github/workflows/deploiement.yml');
  const actions = [...workflow.matchAll(/uses: actions\/([\w-]+)@(\S+)/g)];
  assert.deepEqual(new Set(actions.map(action => action[1])), new Set(Object.keys(versions)));
  for (const [, nom, version] of actions) assert.equal(version, versions[nom], nom);
});

test('Le logigramme propose cinq boutons de phase, seule la première est pressée', () => {
  const hote = {};
  monterLogigrammeComplet(hote);
  const boutons = [...hote.innerHTML.matchAll(/<button[^>]*data-choix-phase="(\d)"[^>]*>/g)];
  assert.deepEqual(boutons.map(([, numero]) => numero), ['1', '2', '3', '4', '5']);
  for (const [balise, numero] of boutons) {
    assert.ok(balise.includes(`aria-pressed="${numero === '1'}"`));
  }
});

test('Produire relie les cartes dans l’ordre, avec un commentaire de 15 vers 16 et sans tracé libre', () => {
  const hote = {};
  monterSchemaProduire(hote);
  const grille = hote.innerHTML.split('class="boucle-produire-grille"')[1];
  const sequence = [...grille.matchAll(/Étape (1[4-7])|data-liaison="([^"]+)"/g)];
  assert.deepEqual(sequence.map(([, carte, liaison]) => carte ?? liaison),
    ['14', '14-15', '15', '15-16', '15-16', '16', '16-17', '17']);
  assert.match(grille, /boucle-commentaire" data-liaison="15-16"><span>commentaire/);
  const cadre = hote.innerHTML.split('class="boucle-produire-cadre"')[1];
  assert.doesNotMatch(cadre, /<svg|<path|<polyline|boucle-produire-(svg|arc)|schema-trace-svg/);
});
