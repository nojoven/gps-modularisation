/** Lisibilité des schémas et conservation des sources entre SVG et HTML. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CENTRES, NOMS } from '../donnees/innopia.js';
import { PHASES } from '../donnees/processus.js';
import { construireModeleRoute } from '../js/logique/route.js';
import { rendreVarianteEntreePhase, rendreVarianteHero } from '../js/vues/route-svg.js';
import { construireMiniRouteSvg } from '../js/animations/reussite-svg.js';
import { monterSchemaExemple } from '../js/vues/schema-exemple.js';
import { rendreSectionEnBref } from '../js/vues/accueil-en-bref.js';

const lire = nom => readFileSync(new URL('../' + nom, import.meta.url), 'utf8');
const libelles = html => [...html.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map(m => m[1]);

test('le statut ne met pas chaque mot en majuscule', () => {
  const css = lire('css/composants/poste-controle.css');
  assert.match(css, /\.controle-choix-statut\s*\{/);
  assert.doesNotMatch(css, /\.controle-choix-statut[^{]*\{[^}]*text-transform:\s*capitalize/i);
});

test('le numéro du domino en retard est en encre sur le même orange', () => {
  const css = lire('css/composants/avant-depart.css');
  const regle = css.match(/\.domino-etape\.est-en-retard\s*\{([^}]+)\}/)[1];
  assert.match(regle, /background:\s*var\(--couleur-orange-picto\)/);
  assert.match(regle, /\bcolor:\s*var\(--couleur-encre\)/);
  assert.doesNotMatch(regle, /\bcolor:\s*(white|#fff|var\(--couleur-surface\))/i);
});

function pastilles(html) {
  const groupe = html.match(/<div class="route-pastilles">(.*?)<\/div>/s)[1];
  return [...groupe.matchAll(/<(?:a|span) ([^>]+)>([^<]+)</g)].map(m => ({
    libelle: m[2], active: m[1].includes('aria-current="page"')
  }));
}

test('les deux routes tirent les liens HTML et SVG des mêmes tronçons', () => {
  assert.match(lire('js/logique/route.js'), /import \{ PHASES, ETAPES \} from .*donnees\/processus\.js/);
  for (const [mode, rendre] of [['hero', rendreVarianteHero], ['horizontale', rendreVarianteEntreePhase]]) {
    const modele = construireModeleRoute({ mode, phaseActive: mode === 'hero' ? null : PHASES[1].id });
    const hote = {};
    rendre(hote, modele);
    const liens = [...hote.innerHTML.matchAll(/<a\s+href="([^"]+)"/g)].map(m => m[1]);
    const destinations = modele.troncons.map(t => t.href);
    assert.deepEqual(liens, [...destinations, ...destinations]);
    assert.deepEqual(pastilles(hote.innerHTML), modele.troncons.map(t => ({
      libelle: t.numero + '. ' + t.nom, active: t.estActive
    })));
  }
});

test('le quiz distingue les phases officielles des jalons de questions', () => {
  assert.match(lire('js/animations/reussite-svg.js'), /import \{ PHASES, ROLES \} from .*donnees\/processus\.js/);
  for (const active of [null, ...PHASES.map(p => p.numero)]) {
    const { html } = construireMiniRouteSvg(13, active);
    assert.deepEqual(pastilles(html), PHASES.map(p => ({
      libelle: p.numero + '. ' + p.nom, active: active === p.numero
    })));
    assert.deepEqual([...html.matchAll(/<span>(\d+)<\/span>/g)].map(m => m[1]), libelles(html));
  }
});

test('les deux listes de l’exemple reprennent chaque libellé du SVG dans son ordre', () => {
  assert.match(lire('js/vues/schema-exemple.js'), /import \{ NOMS \} from .*donnees\/innopia\.js/);
  const hote = {};
  monterSchemaExemple(hote);
  const mobile = hote.innerHTML.split('<div class="exemple-mobile">')[1].split('</div>')[0];
  const textes = [...mobile.matchAll(/<(?:strong|span|b)\b[^>]*>([^<]+)</g)].map(m => m[1]);
  assert.equal(mobile.match(/<ol /g).length, 2);
  assert.ok(textes[0].includes(NOMS.applicationApprenants.toUpperCase()));
  assert.deepEqual(textes, libelles(hote.innerHTML));
});

test('chaque implantation porte le rang du centre dans la liste unique, y compris les sites partagés', () => {
  for (const fichier of ['carte-normandie', 'accueil-en-bref']) {
    assert.match(lire('js/vues/' + fichier + '.js'), /import \{[^}]*\bCENTRES\b[^}]*\} from .*donnees\/innopia\.js/);
  }
  const html = rendreSectionEnBref();
  const liste = [...html.matchAll(/class="centre-nom">([^<]+)</g)].map(m => m[1]);
  assert.deepEqual(liste, CENTRES.map(c => c.nom));
  const sites = [...html.matchAll(/<g class="carte-normandie__centre"[^>]*>(.*?)<\/g>/gs)];
  assert.equal(sites.length, 6);
  const rangs = sites.map(([, site]) => {
    assert.match(site, /<text class="carte-numero"[^>]*aria-hidden="true"/);
    const [numero, sigle, ville] = libelles(site);
    const index = Number(numero) - 1;
    assert.equal(liste[index].split(' ')[0], sigle);
    assert.ok(CENTRES[index].ville.includes(ville));
    return index;
  });
  assert.deepEqual([...new Set(rangs)], CENTRES.map((_, i) => i));
  const css = lire('css/composants/accueil-en-bref.css').split('@media (width < 641px)')[1];
  assert.match(css, /\.centres-liste-texte\s*\{\s*counter-reset: centre;/);
  assert.match(css, /\.centre-item\s*\{\s*counter-increment: centre;/);
  assert.match(css, /\.centre-point::before\s*\{\s*content: counter\(centre\)/);
});
