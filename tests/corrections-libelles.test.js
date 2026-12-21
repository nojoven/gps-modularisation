/** Contrôles des commandes d'animation, des rôles, des itinéraires et des schémas de phase. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { extraireCouleursVariablesCss, ratioDeContraste } from '../js/logique/contraste.js';
import { monterSchemaIdentifier } from '../js/vues/schema-identifier.js';
import { monterSchemaIntegrer } from '../js/vues/schema-integrer.js';

const racine = fileURLToPath(new URL('../', import.meta.url));
const lire = fichier => readFileSync(join(racine, fichier), 'utf8');

function* scripts(...dossiers) {
  for (const dossier of dossiers) {
    for (const nom of readdirSync(join(racine, dossier), { recursive: true })) {
      if (nom.endsWith('.js')) yield join(dossier, nom);
    }
  }
}

test('les anciennes commandes de lecture disparaissent des vues, des données et des identifiants', () => {
  for (const fichier of scripts('js', 'donnees')) {
    const source = lire(fichier);
    assert.doesNotMatch(source, /Rejouer|Reprendre/, fichier);
    // Deux commentaires métier emploient encore le verbe « reprendre » en minuscules.
    const code = source.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(code, /rejouer|reprendre/i, fichier);
  }
});

test('le neuvième rôle suit la graphie INNOPIA dans les données, le code et les tests', () => {
  for (const fichier of scripts('donnees', 'js', 'tests')) {
    if (join(racine, fichier) === fileURLToPath(import.meta.url)) continue;
    assert.doesNotMatch(lire(fichier), /administrateur pédagogique innop['’]ia/i, fichier);
  }
});

test('la 3D et les repères HTML utilisent les trois mêmes couleurs d’itinéraires', () => {
  const scene = lire('js/animations/parcours-3d.js');
  const css = lire('css/composants/modularisation-parcours.css');
  const noms = ['--itineraire-1', '--itineraire-2', '--itineraire-3'];
  assert.doesNotMatch(scene, /--phase-/);
  assert.deepEqual(scene.match(/--itineraire-\d+/g), noms);
  const voies = [...css.matchAll(/--voie:\s*var\(([^)]+)\)/g)];
  assert.deepEqual(voies.map(m => m[1]), noms);
  const palette = extraireCouleursVariablesCss(lire('css/variables.css'));
  const teintes = noms.map(nom => palette[nom]);
  assert.equal(new Set(teintes).size, 3);
  for (const teinte of teintes) {
    assert.ok(ratioDeContraste(teinte, palette['--couleur-surface']) >= 3, teinte);
  }
});

test('Intégrer affiche les mêmes trois jetons sur chacun des trois supports', () => {
  const source = lire('js/vues/schema-integrer.js');
  assert.doesNotMatch(source, /Code module · OP|Catalogue LMS|Défini dès la conception/);
  const hote = {};
  monterSchemaIntegrer(hote);
  const supports = hote.innerHTML.split('data-code-jeton').slice(1);
  assert.equal(supports.length, 3);
  for (const support of supports) {
    for (const jeton of ['Code de Bloc 1', 'Code de M1', "Code d'Objectif 1"]) {
      assert.ok(support.includes(jeton), jeton);
    }
  }
});

test('Identifier sépare la commande des feuilles modules du tri des ressources existantes', () => {
  const hote = {};
  monterSchemaIdentifier(hote);
  const cartes = hote.innerHTML.split('<div class="schema-bloc-carte">').slice(1);
  assert.equal(cartes.length, 3);
  const [, tri, commande] = cartes;
  assert.match(tri, /Le tri des ressources existantes \(étape 11\)/);
  assert.match(tri, /Ressource rejetée avec motif/);
  assert.doesNotMatch(tri, /commande|étape 12/i);
  assert.match(commande, /La commande de production \(étape 12\)/);
  assert.match(commande, /feuilles modules du tableau de modularisation à l'étape 6 \(mail M6\)/);
  assert.equal(commande.match(/class="badge-role"/g)?.length, 2);
});
