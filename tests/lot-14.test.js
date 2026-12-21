/** Vérifie les flèches des couloirs et la cohérence des consignes du site. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { rendreCouloirs } from '../js/vues/couloirs.js';

const lire = nom => readFileSync(nom, 'utf8');

test('un marqueur orienté unique termine chaque branche des vingt relais', () => {
  const svg = rendreCouloirs().match(/<svg\b[\s\S]*?<\/svg>/)[0];
  assert.equal(svg.match(/<marker\b/g)?.length, 1);
  const marqueur = svg.match(/<defs>\s*<marker\b[^>]+>/)[0];
  assert.match(marqueur, /orient="auto"/);
  const id = marqueur.match(/id="([^"]+)"/)[1];
  const branches = [...svg.matchAll(/<path\b[^>]*data-relais="(\d+)"[^>]*>/g)];
  const numeros = branches.map(([, numero]) => Number(numero));
  assert.deepEqual([...new Set(numeros)], Array.from({ length: 20 }, (_, i) => i + 1));
  for (const [balise, numero] of branches) {
    assert.ok(balise.includes(`marker-end="url(#${id})"`), numero);
  }
});

test('les relais du rôle suivi utilisent son trait renforcé', () => {
  const css = lire('css/composants/couloirs.css');
  const regle = css.match(/\.couloir-traces \.choisi\s*\{[^}]+\}/)[0];
  assert.doesNotMatch(regle, /indigo|#4f46e5/i);
  assert.match(regle, /stroke:\s*var\(--trait-role\)/);
  assert.ok(Number(regle.match(/stroke-width:\s*([\d.]+)/)?.[1]) >= 4);
});

test('la vue éclatée reste affichée au défilement inverse', () => {
  assert.doesNotMatch(lire('AGENTS.md'), /Le défilement inverse referme le bloc/);
});

test('les feuilles de style ne ciblent plus de lecteur externe', () => {
  for (const fichier of readdirSync('css', { recursive: true })) {
    if (fichier.endsWith('.css')) assert.doesNotMatch(lire(join('css', fichier)), /iframe/i, fichier);
  }
});

test('le guide NotebookLM renvoie au lot suivant', () => {
  assert.doesNotMatch(lire('NOTEBOOKLM.md'), /Antigravity/i);
});
