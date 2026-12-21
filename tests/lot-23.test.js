/** Lot 23 — palettes des animations, lisibilité et règles du système visuel. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ROLES } from '../donnees/processus.js';
import { extraireCouleursVariablesCss, ratioDeContraste } from '../js/logique/contraste.js';

const lire = nom => readFileSync(new URL('../' + nom, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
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

const phases = [1, 2, 3, 4, 5].map(i => '--phase-' + i);
const orange = palette['--couleur-orange-picto'];
const texte = palette['--couleur-texte-sur-sombre'];
const css = nom => lire('css/composants/' + nom + '.css');

function verifierContraste(encre, fond, minimum) {
  const ratio = ratioDeContraste(encre, fond);
  assert.ok(ratio >= minimum, `${encre} sur ${fond} donne ${ratio} pour un seuil de ${minimum}`);
}

test('itinéraires du SVG, de la matrice et de la scène, écarts CIEDE2000', () => {
  const voies = [1, 2, 3].map(i => palette['--itineraire-' + i]);
  assert.deepEqual(voies, ['#4F46E5', '#756400', '#8E3B46']);
  assert.equal(voies[0], palette['--couleur-indigo']);
  const illustration = lire('js/vues/modularisation-illustrations.js');
  const scene = lire('js/animations/parcours-3d.js');
  assert.match(scene, /couleur\(\['--itineraire-1', '--itineraire-2', '--itineraire-3'\]\[i\]\)/);
  assert.match(scene, /if \(pointilles\) contour\.setIndex\(tube\.index\)/);
  for (const [i, voie] of voies.entries()) {
    const variable = `var(--itineraire-${i + 1})`;
    assert.ok(illustration.includes(`stroke="${variable}"`));
    const forme = ['circle', 'rect', 'polygon'][i];
    assert.ok(illustration.split('<' + forme).some(s => s.split('>')[0].includes(`fill="${variable}"`)));
    assert.ok(css('modularisation-parcours').includes(`[data-parcours-ligne="${i}"] { --voie: ${variable};`));
    for (const autre of voies.slice(i + 1)) assert.ok(ecart(lab(voie), lab(autre)) >= 20);
    // L’indigo d’action de la première voie reste proche de Cadrer (10,1).
    if (i > 0) {
      for (const autre of [...phases.map(n => palette[n]), orange]) {
        assert.ok(ecart(lab(voie), lab(autre)) >= 15, voie + ' et ' + autre);
      }
    }
    for (const fond of ['#FFFFFF', '#EFEFFE', '#EDEFF5', '#FDE8EC']) verifierContraste(voie, fond, 3);
  }
});

test('fonds et cartes sombres distincts, texte, cinq phases et pictogrammes', () => {
  const fonds = [palette['--couleur-fond-sombre'], palette['--couleur-surface-sombre']];
  assert.deepEqual(fonds, ['#3730A3', '#312E81']);
  assert.equal(texte, '#F8F8FC');
  assert.equal(orange, '#F17127');
  for (const fond of fonds) {
    verifierContraste(texte, fond, 4.5);
    verifierContraste(palette['--couleur-lien-sur-sombre'], fond, 4.5);
    for (const nom of phases) verifierContraste(palette[nom + '-sur-sombre'], fond, 4.5);
    verifierContraste(orange, fond, 3);
  }
});

test('les deux mélanges sRGB du schéma RNCP gardent leur texte clair', () => {
  const variables = lire('css/variables.css');
  const composantes = nom => palette[nom].slice(1).match(/../g).map(c => parseInt(c, 16));
  const sombre = composantes('--couleur-fond-sombre');
  const schema = css('accueil-concepts');
  assert.match(schema, /\.rncp-noeud, \.rncp-attribut\s*\{[^}]*color: var\(--titre, var\(--couleur-texte-sur-sombre\)\)/);
  for (const nom of ['--schema-blocs', '--schema-modules']) {
    assert.ok(schema.includes('var(' + nom + ')'));
    const valeur = variables.split(nom + ':')[1].split(';')[0].trim();
    const [, phase, taux] = valeur.match(/^color-mix\(in srgb, var\((--phase-\d)\) (\d+)%, var\(--couleur-fond-sombre\)\)$/);
    const melange = composantes(phase).map((c, i) => Math.round((c * taux + sombre[i] * (100 - taux)) / 100));
    const fond = '#' + melange.map(c => c.toString(16).padStart(2, '0')).join('');
    verifierContraste(texte, fond, 4.5);
  }
});

test('les 81 couples trait suivi et fond traversé restent lisibles', () => {
  assert.equal(ROLES.length, 9);
  for (const { trait } of ROLES) {
    for (const { couleur } of ROLES) verifierContraste(trait, couleur, 3);
  }
  assert.match(css('couloirs'), /\.couloir-axe,\s*\.couloir-traces\s*\{[^}]*stroke-width: 2;/);
  assert.match(css('couloirs'), /\.recoit rect\s*\{[^}]*stroke: var\(--trait-role\)[^}]*stroke-dasharray:/);
  assert.match(lire('js/vues/couloirs.js'), /traces\.dataset\.teinte = choisi\.id/);
});

// Les réserves blanches isolent les repères, coches et silhouettes. Les textes
// et la géographie de la carte ne sont pas des tracés d’explication animés.
function verifierPeinture(valeur, source) {
  if (['none', 'transparent', 'currentColor', 'white', '#FFFFFF', 'rgba(255, 255, 255, 0.9)'].includes(valeur)) return;
  if (/^var\(--(phase-|itineraire-|trait-role|couleur-case-role|fond-phase|texte-phase|trace-phase|carte-)/.test(valeur)) return;
  if (/^var\(--couleur-(indigo|orange-|lien-sur-sombre|succes-|erreur-|surface\))/.test(valeur)) return;
  // Le trait ardoise du commanditaire est légitime uniquement sur son rôle.
  if (/^\$\{(couleur|couleurPhase|h\(role\.(couleur|trait)\)|troncon\.couleurs\.(couleur|texte))\}$/.test(valeur)) return;
  if (valeur.startsWith('${troncon.estActive ? troncon.couleurs.texte : `var(--phase-')) return;
  assert.fail(source + ' — peinture non autorisée ' + valeur);
}

test('les tracés et aplats SVG de l’inventaire suivent leur fonction', () => {
  assert.equal(palette['--couleur-bordure-forte'], '#7A7A94');
  assert.equal(palette['--couleur-texte-secondaire'], '#4E4E60');
  const vues = ['route-svg', 'carte-normandie', 'accueil-pourquoi', 'accueil-innopia',
    'modularisation-illustrations', 'logigramme', 'avant-depart', 'alerte-trafic',
    'controle', 'tableau-modularisation', 'schema-concevoir', 'schema-identifier',
    'schema-produire', 'schema-integrer', 'schema-exemple', 'couloirs'];
  const fichiers = [...vues.map(n => 'vues/' + n), 'animations/reussite-svg'];
  for (const nom of fichiers) {
    let source = lire('js/' + nom + '.js');
    if (nom.endsWith('illustrations')) {
      source = ['illustrationParcoursHeroSvg', 'illustrationCarteParcoursSvg']
        .map(f => source.split('function ' + f + '()')[1].split('</svg>')[0]).join('\n');
    }
    const dessins = source.matchAll(/<(?:path|line|polyline|polygon|rect|circle|ellipse|use|g)\b[^>]*>/gs);
    for (const [balise] of dessins) {
      if (balise.includes('carte-normandie__noms-departements')) continue;
      // Le fond fixe de la vignette reprend le fond de page, sans valeur de parcours.
      if (nom.endsWith('illustrations') && balise === '<rect width="280" height="154" rx="12" fill="#F8F8FC" />') continue;
      for (const [, cle, peinture] of balise.matchAll(/\b(fill|stroke)="([^"]+)"/g)) {
        // #7A7A94 reste sous la route, derrière la frise et sur les modules sautés.
        if (cle === 'stroke' && peinture === 'var(--couleur-bordure-forte)') {
          if (nom === 'vues/route-svg' && balise.includes('modele.cheminGlobal')) continue;
          if (nom === 'vues/accueil-pourquoi' && balise.startsWith('<line x1="20"')) continue;
          if (nom.endsWith('illustrations') && balise.includes('stroke-dasharray="3 2"')) continue;
        }
        // #4E4E60 termine les relais ordinaires par la pointe du marqueur SVG.
        if (nom === 'vues/couloirs' && balise.includes('M0 0L7 5.5 0 11Z') && peinture === 'var(--couleur-texte-secondaire)') continue;
        verifierPeinture(peinture, nom);
      }
    }
  }
});

test('les peintures CSS et la scène préservent les supports neutres autorisés', () => {
  for (const nom of readdirSync(new URL('../css/composants/', import.meta.url))) {
    const source = lire('css/composants/' + nom);
    for (const [, selecteur, regle] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      for (const [, peinture] of regle.matchAll(/\b(?:fill|stroke):\s*([^;}]+)(?:;|$)/g)) {
        // #4E4E60 relie les étapes sur l’axe et les relais ordinaires de 2 px.
        if (nom === 'couloirs.css' && selecteur.trim() === '.couloir-axe,\n.couloir-traces' &&
            peinture === 'var(--couleur-texte-secondaire)') continue;
        verifierPeinture(peinture, nom + ' ' + selecteur);
      }
    }
  }
  const scene = lire('js/animations/parcours-3d.js');
  // #7A7A94 est réservé aux traverses et #4E4E60 aux bornes non explicatives.
  assert.match(scene, /const acier = matiere\('--couleur-bordure-forte'\)/);
  assert.match(scene, /const graphite = .*couleur\('--couleur-texte-secondaire'\)/);
  assert.equal(scene.match(/--couleur-(bordure-forte|texte-secondaire)/g).length, 2);
  assert.doesNotMatch(scene, /--role-|--couleur-(encre|orange)|#[\da-f]{6}|0x[\da-f]{6}/i);
  // Seuls le socle et la chaussée peuvent employer le fond clair de survol.
  const supports = scene.split('function construireReseau')[1].split('function ajouterBalises')[0];
  const indigos = supports.split('\n').filter(ligne => ligne.includes('indigo'));
  assert.equal(indigos.length, 2);
  assert.match(indigos[0], /const base = .*matiere\('--couleur-indigo-survol'\)/);
  assert.match(indigos[1], /const route = .*matiere\('--couleur-indigo-survol'\)/);
  assert.match(scene, /const blanc = matiere\('--couleur-surface'\)/);
  assert.match(scene, /new T\.Mesh\(surface, blanc\)/);
  assert.doesNotMatch(scene, /--couleur-(bordure'|surface-teintee|fond-page)/);
});

test('aucun support ordinaire ne reçoit l’indigo des commandes', () => {
  const route = lire('js/vues/route-svg.js');
  assert.equal(route.match(/modele\.cheminGlobal\}" fill="none" stroke="var\(--couleur-bordure-forte\)"/g).length, 2);
  assert.match(lire('js/vues/accueil-pourquoi.js'), /<line x1="20"[^>]*stroke="var\(--couleur-bordure-forte\)"/);
  assert.match(css('modularisation-parcours'), /\[data-etat="non-suivi"\]\s*\{[^}]*dashed var\(--couleur-bordure-forte\)/);
  assert.match(css('logigramme'), /\.logi-fleche\s*\{[^}]*color: var\(--texte-phase\)/);
  assert.match(css('couloirs'), /\.couloir-traces\s*\{[^}]*stroke: var\(--couleur-texte-secondaire\)/);
  assert.match(lire('js/vues/schema-exemple.js'), /stroke="var\(--phase-5\)"\s+stroke-width="5"/);
  assert.match(lire('js/animations/reussite-svg.js'), /<line x1="\$\{debutX\}"[^>]*stroke="var\(--fond-phase, white\)"/);
});

test('le système visuel réunit les palettes et les règles de lecture', () => {
  const section = lire('AGENTS.md').split('\n## Système visuel\n')[1].split('\n## ')[0];
  for (const titre of ['Palette des phases', 'Couleurs des rôles et contours', 'Actions, alertes et contrastes',
    'Itinéraires et scènes Three.js', 'Échelle des titres et libellés de schéma',
    'Trois styles d’éléments cliquables et leurs états', 'Éléments flottants et révélations au défilement']) {
    assert.ok(section.includes('### ' + titre), titre);
  }
  for (const valeur of [...ROLES.flatMap(r => [r.trait, r.couleur]),
    ...phases.flatMap(n => ['', '-texte', '-fond', '-sur-sombre'].map(fin => palette[n + fin])),
    '#3730A3', '#312E81', '14 px effectifs', '24 × 24 px', '44 × 44 px', '300 ms', '8 px']) {
    assert.ok(section.includes(valeur), valeur);
  }
});
