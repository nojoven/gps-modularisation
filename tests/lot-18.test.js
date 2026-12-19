/** Vérifie le système visuel, indépendamment de la version des URL. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ROLES } from '../donnees/processus.js';
import { extraireCouleursVariablesCss, ratioDeContraste } from '../js/logique/contraste.js';
import { construireMiniRouteSvg } from '../js/animations/reussite-svg.js';
import { rendreKitPhase } from '../js/vues/carrousel-kit.js';

const lire = nom => readFileSync(new URL('../' + nom, import.meta.url), 'utf8');
const palette = extraireCouleursVariablesCss(lire('css/variables.css'));
const indigo = '#4F46E5';
const encre = '#191929';
const blanc = '#FFFFFF';

function fichiers(dossier) {
  return readdirSync(new URL('../' + dossier, import.meta.url), { recursive: true })
    .filter(n => n.endsWith('.' + dossier)).map(n => dossier + '/' + n);
}

test('aucune ancienne teinte, aucun cyan et uniquement des neutres dans les illustrations JS', () => {
  const anciens = new Set((
    '4F46E5 3730A3 EEF0FF 0D9488 0F665E EBFAF8 0284C7 075985 EDF7FE 9333EA 6B21A8 F6EEFE ' +
    '16A34A 166534 EDFDF3 CED4DB CFE4FF B8F5ED E8E2C8 DEDEFF FCFCCA FFDDA6 FFD6F5 FFD9D9'
  ).split(' '));
  const neutres = new Set((
    '191929 1E1E34 3D3D52 4E4E60 55595F 626274 C7C7DA C9C9DF E2E2EE EDEFF5 F1F1FA F4F5FB F8F8FC FFFFFF'
  ).split(' '));
  for (const nom of [...fichiers('css'), ...fichiers('js')]) {
    const source = lire(nom);
    assert.doesNotMatch(source, /--couleur-phase-2-(texte|sur)-sombre|\b(?:cyan|aqua)\b/i, nom);
    const verifier = (r, v, b) => {
      // Le cyan et ses dérivés bleus ou verts ont une dominante commune.
      assert.ok(!(Math.min(v, b) > r + 12 && Math.abs(v - b) < (Math.max(v, b) - r) * 0.45),
        `${nom} : rgb(${r}, ${v}, ${b})`);
    };
    for (const [, r, v, b] of source.matchAll(/rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/gi)) {
      verifier(+r, +v, +b);
    }
    for (const m of source.matchAll(/(?:#|\b0x)([\da-f]{3,8})(?![\w-])/gi)) {
      let hex = m[1].toUpperCase();
      if (hex.length <= 4) hex = [...hex].map(c => c + c).join('');
      hex = hex.slice(0, 6);
      if (nom.startsWith('js/')) assert.ok(neutres.has(hex), nom + ' ' + hex);
      // Le détecteur RVB englobe aussi les verts de Concevoir et l’eau de la carte.
      const nomVariable = source.slice(0, m.index).match(/(--[\w-]+):\s*$/)?.[1];
      const exceptions = {
        '--phase-2': '047857', '--phase-2-texte': '047857', '--phase-2-sur-sombre': '6EE7B7',
        '--carte-mer': 'DCEBF5', '--carte-vagues': 'BCD6EA', '--carte-seine': '6FA6D2'
      };
      if (nom !== 'css/variables.css' || exceptions[nomVariable] !== hex) {
        verifier(...hex.match(/../g).map(c => parseInt(c, 16)));
      }
      if (anciens.has(hex)) {
        const variable = hex === '4F46E5' ? '--couleur-indigo' : '--couleur-indigo-fonce';
        assert.equal(nom, 'css/variables.css');
        assert.ok(['4F46E5', '3730A3'].includes(hex), hex);
        assert.ok(nomVariable === variable ||
          (hex === '4F46E5' && nomVariable === '--itineraire-1') ||
          (hex === '3730A3' && nomVariable === '--couleur-fond-sombre'), hex);
      }
    }
  }
});

test('les titres et titres de composants utilisent exclusivement les cinq calibres', () => {
  const css = fichiers('css').map(lire).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const niveau of ['1-accueil', '1-page', '2', '3', '4']) {
    assert.ok(css.includes('--taille-h' + niveau + ': clamp('));
  }
  for (const [, selecteur, corps] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/\bh[1-4]\b|(?<!sur)-titre\b|role-carte-nom|route-arret-nom|role-synthese-compteur|#titre-liste-kit/.test(selecteur)) continue;
    if (selecteur.trim() === '.pied-titre') continue; // Libellé de navigation.
    for (const [, taille] of corps.matchAll(/font-size:\s*([^;}]+)/g)) {
      assert.match(taille.trim(), /^var\(--taille-h(1-(accueil|page)|[234])\)$/, selecteur);
    }
  }
});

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

test('CIEDE2000 retrouve la première paire de référence de Sharma, Wu et Dalal', () => {
  assert.ok(Math.abs(ecart([50, 2.6772, -79.7751], [50, 0, -82.7485]) - 2.0425) < 0.0001);
});

test('les couleurs des cinq tracés restent distinctes de l’indigo des actions', () => {
  assert.equal(palette['--couleur-indigo'], indigo);
  for (let i = 1; i <= 5; i++) {
    assert.equal(palette['--phase-' + i], ['#2563EB', '#047857', '#C026D3', '#E11D48', '#65A30D'][i - 1]);
    assert.equal(palette[`--phase-${i}-texte`], ['#1D4ED8', '#047857', '#A21CAF', '#BE123C', '#3F6212'][i - 1]);
    assert.equal(palette[`--phase-${i}-fond`], ['#E8EFFE', '#E3F6EE', '#FAE8FC', '#FDE8EC', '#EEF5E0'][i - 1]);
  }
  for (const [nom, hex] of Object.entries(palette)) {
    if (/^--(phase|role)-/.test(nom)) {
      assert.notEqual(hex, indigo);
      if (/^--phase-\d$/.test(nom)) assert.ok(ecart(lab(hex), lab(indigo)) >= 9.5, nom);
      if (nom.startsWith('--role-') || /-(fond|sur-sombre)$/.test(nom)) {
        assert.ok(ecart(lab(hex), lab(indigo)) >= 10, nom);
      }
    }
  }
});

test('les neuf rôles conservent leur nom, leur trait distinct et leur fond lisible', () => {
  assert.equal(ROLES.length, 9);
  for (const [i, role] of ROLES.entries()) {
    assert.ok(role.libelle.trim());
    assert.equal(palette[`--role-${role.id}`], role.couleur);
    assert.equal(palette[`--role-${role.id}-trait`], role.trait);
    assert.ok(ratioDeContraste(role.trait, blanc) >= 3);
    assert.ok(ratioDeContraste(role.trait, role.couleur) >= 3);
    assert.ok(ratioDeContraste(encre, role.couleur) >= 4.5);
    for (const autre of ROLES.slice(i + 1)) {
      assert.ok(ecart(lab(role.trait), lab(autre.trait)) >= 9.5, role.id + ' / ' + autre.id);
    }
  }
});

test('la réussite trace cinq tronçons colorés et limite les confettis aux cinq phases et à l’indigo', () => {
  const { html } = construireMiniRouteSvg(5);
  const traits = [...html.matchAll(/class="route-troncon"[^>]+stroke="([^"]+)"/g)];
  const phases = [1, 2, 3, 4, 5].map(i => `var(--phase-${i})`);
  assert.deepEqual(traits.map(m => m[1]), phases);
  const confettis = [...html.matchAll(/class="confetti-role"[^>]+fill="([^"]+)"/g)].map(m => m[1]);
  for (const couleur of phases) assert.ok(confettis.includes(couleur));
  assert.deepEqual(new Set(confettis), new Set([...phases, 'var(--couleur-indigo)']));
  for (const { trait, couleur } of ROLES) {
    assert.ok(!confettis.includes(trait) && !confettis.includes(couleur));
  }
});

test('le compteur des modèles est annoncé dès le premier mail', () => {
  assert.match(rendreKitPhase('cadrer'), /aria-live="polite"[^>]*>Modèle 1 sur [1-9]\d*</);
});
