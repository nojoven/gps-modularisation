/** Couleurs des cinq phases et contours des cartes de rôle. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { extraireCouleursVariablesCss, ratioDeContraste } from '../js/logique/contraste.js';

const lire = nom => readFileSync(new URL('../' + nom, import.meta.url), 'utf8');
const palette = extraireCouleursVariablesCss(lire('css/variables.css'));

// sRGB linéarisé, observateur 2°, point blanc D65.
function lab(hex) {
  const [r, v, b] = hex.slice(1).match(/../g).map(c => {
    const x = parseInt(c, 16) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  const f = t => t > (6 / 29) ** 3 ? Math.cbrt(t) : 841 * t / 108 + 4 / 29;
  const x = f((0.4124564 * r + 0.3575761 * v + 0.1804375 * b) / 0.95047);
  const y = f(0.2126729 * r + 0.7151522 * v + 0.072175 * b);
  const z = f((0.0193339 * r + 0.119192 * v + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

// CIEDE2000, facteurs paramétriques unitaires, angles en degrés.
function ecart([l1, a1, b1], [l2, a2, b2]) {
  const rad = Math.PI / 180;
  const cos = x => Math.cos(rad * x);
  const sin = x => Math.sin(rad * x);
  const facteur = c => Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7));
  const g = (1 - facteur((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2)) / 2;
  const teinte = (a, b) => (Math.atan2(b, a * (1 + g)) / rad + 360) % 360;
  const c1 = Math.hypot(a1 * (1 + g), b1);
  const c2 = Math.hypot(a2 * (1 + g), b2);
  const h1 = teinte(a1, b1);
  const h2 = teinte(a2, b2);
  const l = (l1 + l2) / 2;
  const c = (c1 + c2) / 2;
  let dh = h2 - h1;
  let h = (h1 + h2) / 2;
  if (!c1 || !c2) {
    dh = 0;
    h = h1 + h2;
  } else if (Math.abs(dh) > 180) {
    dh -= Math.sign(dh) * 360;
    h += h < 180 ? 180 : -180;
  }
  const t = 1 - 0.17 * cos(h - 30) + 0.24 * cos(2 * h) + 0.32 * cos(3 * h + 6) - 0.2 * cos(4 * h - 63);
  const rotation = -2 * facteur(c) * sin(60 * Math.exp(-(((h - 275) / 25) ** 2)));
  const dl = (l2 - l1) / (1 + 0.015 * (l - 50) ** 2 / Math.sqrt(20 + (l - 50) ** 2));
  const dc = (c2 - c1) / (1 + 0.045 * c);
  const dt = 2 * Math.sqrt(c1 * c2) * sin(dh / 2) / (1 + 0.015 * c * t);
  return Math.sqrt(dl ** 2 + dc ** 2 + dt ** 2 + rotation * dc * dt);
}

const phases = [
  ['#2563EB', '#1D4ED8', '#E8EFFE', '#93B4FB'],
  ['#047857', '#047857', '#E3F6EE', '#6EE7B7'],
  ['#C026D3', '#A21CAF', '#FAE8FC', '#F0ABFC'],
  ['#E11D48', '#BE123C', '#FDE8EC', '#FDA4AF'],
  ['#65A30D', '#3F6212', '#EEF5E0', '#BEF264']
];

test('quatre couleurs par phase, contrastes et dix écarts CIEDE2000', () => {
  for (const [i, attendues] of phases.entries()) {
    const nom = `--phase-${i + 1}`;
    const valeurs = ['', '-texte', '-fond', '-sur-sombre'].map(fin => palette[nom + fin]);
    assert.deepEqual(valeurs, attendues, nom);
    const [trace, texte, fond, surSombre] = valeurs;
    for (const clair of ['#FFFFFF', fond, '#EDEFF5']) {
      assert.ok(ratioDeContraste(texte, clair) >= 4.5, `${texte} sur ${clair}`);
    }
    assert.ok(ratioDeContraste(surSombre, '#191929') > 8, nom);
    assert.ok(ratioDeContraste(trace, '#FFFFFF') > 3, nom);
    for (const [autre] of phases.slice(i + 1)) {
      assert.ok(ecart(lab(trace), lab(autre)) >= 20, `${trace} et ${autre}`);
    }
  }
});

const fichiers = dossier => readdirSync(new URL('../' + dossier, import.meta.url), { recursive: true })
  .filter(n => n.endsWith('.' + dossier)).map(n => dossier + '/' + n);

test('les libellés verts de l’exemple concret gardent un contraste de 7:1', () => {
  const declaration = lire('css/variables.css').match(
    /--schema-module: color-mix\(in srgb, var\(--phase-2-texte\) (\d+)%, black\)/
  );
  assert.ok(declaration);
  const proportion = Number(declaration[1]) / 100;
  const texte = palette['--phase-2-texte'].replace(/[\da-f]{2}/gi, composante =>
    Math.round(parseInt(composante, 16) * proportion).toString(16).padStart(2, '0')
  );
  assert.equal(lire('js/vues/schema-exemple.js').match(/fill="var\(--schema-module\)"/g)?.length, 2);
  for (const fond of [palette['--phase-2-fond'], '#FFFFFF']) {
    assert.ok(ratioDeContraste(texte, fond) >= 7, `${texte} sur ${fond}`);
  }
});

test('les routes, la carte, la réussite et les couloirs réservent l’encre au texte', () => {
  for (const nom of [...fichiers('js'), ...fichiers('css')]) {
    if (!/\/(route|carte-normandie|reussite|couloirs)[.-]/.test(nom)) continue;
    // Exception du lot 14, les relais épais du rôle suivi restent en encre.
    let source = lire(nom).replace(/<text\b[^>]*>/g, '');
    if (nom === 'css/composants/couloirs.css') {
      source = source.replace(/\.couloir-traces \.choisi\s*\{\s*stroke: var\(--couleur-encre\);/, '');
    }
    assert.doesNotMatch(source, /\b(?:fill|stroke)\s*[:=]\s*["']?(?:var\(--couleur-encre\)|#191929)/i, nom);
  }
  assert.match(lire('js/vues/route-svg.js'), /stroke="\$\{troncon\.couleurs\.couleur\}"/);
});

test('la mer, les vagues et les terres de Normandie gardent leurs propres teintes', () => {
  const carte = lire('js/vues/carte-normandie.js');
  assert.match(carte, /carte-normandie__mer[^>]*fill="var\(--carte-mer\)"/);
  for (const [nom, hex] of Object.entries({ mer: '#DCEBF5', vagues: '#BCD6EA', terre: '#F1E9D8', contour: '#D3C4A3' })) {
    assert.equal(palette['--carte-' + nom], hex);
    assert.ok(carte.includes(`var(--carte-${nom})`));
  }
  assert.equal(carte.match(/<circle [^>]+fill="var\(--couleur-indigo\)"/g)?.length, 6);
});

test('le cadre porte le contour complet et le bandeau seulement un filet inférieur', () => {
  const css = fichiers('css').map(lire).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [cadre, bandeau, vue] of [
    ['role-carte', 'role-carte-bandeau', 'accueil-roles-rendu'],
    ['fiche-role', 'role-synthese-entete', 'fiche-role']
  ]) {
    assert.ok(lire(`js/vues/${vue}.js`).includes(`class="${cadre}" data-teinte=`));
    const regles = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    const corps = cible => regles.filter(m => m[1].trim().endsWith('.' + cible)).map(m => m[2]).join('\n');
    assert.match(corps(cadre), /border:\s*2px solid var\(--trait-role\)/);
    assert.match(corps(bandeau), /border-bottom:\s*1px solid var\(--trait-role\)/);
    for (const [, selecteur, declarations] of regles) {
      if (!selecteur.includes('.' + bandeau)) continue;
      assert.doesNotMatch(declarations, /\bborder(?:-(?:width|style|top|left|right|inline))?\s*:/, selecteur);
    }
  }
});

test('le titre de l’accueil se termine par un point', () => {
  assert.match(lire('index.html'), /<h1\b[^>]*>\s*Modulariser votre formation, étape par étape\.\s*<\/h1>/);
});
