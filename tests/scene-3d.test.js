/** Chargement local, décision sans DOM et libération du socle Three.js. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { autoriser3D, libererScene } from '../js/animations/scene-3d.js';

test('le survol exige WebGL, les deux autorisations et au moins 1024 px', () => {
  for (const largeur of [390, 1023, 1024, 1440]) {
    const criteres = { largeur, animationsReduites: false, mouvementReduit: false, webgl: true };
    assert.equal(autoriser3D(criteres), largeur >= 1024);
    assert.equal(autoriser3D({ ...criteres, webgl: false }), false);
    assert.equal(autoriser3D({ ...criteres, animationsReduites: true }), false);
    assert.equal(autoriser3D({ ...criteres, mouvementReduit: true }), false);
  }
});

test('les ressources partagées sont libérées une fois, puis le rendu et son contexte', () => {
  const appels = [];
  const ressource = (nom) => ({ dispose: () => appels.push(nom) });
  const texture = { ...ressource('texture'), isTexture: true };
  const geometry = ressource('géométrie');
  const face = { ...ressource('face'), map: texture };
  const bord = { ...ressource('bord'), normalMap: texture };
  const scene = {
    traverse(visiter) {
      visiter({});
      visiter({ geometry, material: face });
      visiter({ geometry, material: [face, bord], isInstancedMesh: true, ...ressource('instances') });
    }
  };
  libererScene(scene, { ...ressource('rendu'), forceContextLoss: () => appels.push('perte') });
  assert.deepEqual(appels.slice(-2), ['rendu', 'perte']);
  assert.deepEqual(appels.slice(0, -2).sort(), ['bord', 'face', 'géométrie', 'instances', 'texture']);
});

test('les deux modules et la licence MIT sont les originaux de three@0.187.0', () => {
  const empreintes = {
    'three.module.js': '104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341',
    'three.core.js': '613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578',
    LICENSE: '8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc'
  };
  const dossier = 'vendor/three';
  assert.deepEqual(readdirSync(dossier).sort(), [...Object.keys(empreintes), 'README.md'].sort());
  for (const [fichier, empreinte] of Object.entries(empreintes)) {
    const contenu = readFileSync(join(dossier, fichier));
    assert.equal(createHash('sha256').update(contenu).digest('hex'), empreinte, fichier);
  }
});

// Suivre les imports relatifs, y compris import(), sans exécuter les modules du navigateur.
function dependDeThree(fichier, visites = new Set()) {
  if (fichier.startsWith('vendor/three/')) return true;
  if (visites.has(fichier)) return false;
  visites.add(fichier);
  const source = readFileSync(fichier, 'utf8');
  const references = fichier.endsWith('.html')
    ? /(?:src|href)\s*=\s*['"]([^'"]+\.js)(?:\?[^'"]*)?['"]/g
    : /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"](\.[^'"]+\.js)(?:\?[^'"]*)?['"]/g;
  return Array.from(source.matchAll(references)).some(([, chemin]) =>
    dependDeThree(join(dirname(fichier), chemin).replaceAll('\\', '/'), visites));
}

test('des huit pages, seule modularisation.html dépend de vendor/three/ et son import est différé', () => {
  const pages = readdirSync('.').filter((nom) => nom.endsWith('.html'));
  assert.equal(pages.length, 8);
  assert.deepEqual(pages.filter((page) => dependDeThree(page)), ['modularisation.html']);
  const socle = readFileSync('js/animations/scene-3d.js', 'utf8');
  assert.match(socle, /await import\('\.\.\/\.\.\/vendor\/three\/three\.module\.js'\)/);
});
