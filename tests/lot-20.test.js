/** Contrats du lot 20 entre données, fiches, feuilles de style et documentation. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ETAPES, PHASES, ROLES } from '../donnees/processus.js';
import { QUI_FAIT_QUOI, STATUTS_DE_VALIDATION } from '../donnees/kit.js';
import { VALIDATION_PAR_ETAPE } from '../donnees/responsabilites.js';
import { CENTRES } from '../donnees/innopia.js';
import { construireRangeeLogigramme } from '../js/logique/logigramme.js';
import { rendreEtapesEclatees } from '../js/vues/phase-etapes.js';
import { monterPosteDeControle } from '../js/vues/controle.js';
import { rendreSectionEnBref } from '../js/vues/accueil-en-bref.js';

const sections = PHASES.map(phase => rendreEtapesEclatees(construireRangeeLogigramme(phase.id)));
const fiches = sections.flatMap(html => [...html.matchAll(/<article\s+id="etape-(\d+)"[^>]*>(.*?)<\/article>/gs)]);
const lire = nom => readFileSync(new URL('../' + nom, import.meta.url), 'utf8');
const texte = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function porteurs(numero) {
  return ETAPES.find(e => e.numero === numero).porteurs.map(id => ROLES.find(r => r.id === id).libelle);
}

function bande(html) {
  assert.equal(html.match(/class="etape-responsabilites"/g)?.length, 1);
  const position = /<\/header>\s*<div class="etape-responsabilites">(.*?)<\/div>\s*<div class="etape-mobile-barre">/s;
  assert.match(html, position);
  return html.match(position)[1];
}

test('vingt en-têtes avec tous les porteurs, suivis des responsabilités en dehors du détail', () => {
  assert.equal(fiches.length, 20);
  assert.deepEqual(fiches.map(([, id]) => Number(id)), ETAPES.map(e => e.numero));
  for (const [, id, html] of fiches) {
    const n = Number(id);
    const entete = html.split('</header>')[0];
    const badges = [...entete.matchAll(/<span class="badge-role"[^>]*>(.*?)<\/span>/gs)];
    assert.deepEqual(badges.map(m => texte(m[1])), porteurs(n));
    const kit = QUI_FAIT_QUOI.find(ligne => ligne.etape === n);
    const precedente = QUI_FAIT_QUOI.find(ligne => ligne.etape === n - 1);
    const reception = n === 1 ? 'Point de départ du processus'
      : [3, 9].includes(n) ? "Même porteur que l'étape précédente"
      : porteurs(n - 1).join(' et ') + ' — ' + precedente.livrable;
    const attendu = ['Reçoit la main de ' + reception, 'Livrable ' + kit.livrable];
    if (n === 16) {
      assert.equal(VALIDATION_PAR_ETAPE[n], null);
      assert.doesNotMatch(html, /etape-piece-validation|Qui valide ce travail/);
    } else {
      const validation = ETAPES.find(e => e.numero === n).estPointDeControle
        ? 'Cette étape est elle-même un poste de contrôle.' : VALIDATION_PAR_ETAPE[n].texte;
      attendu.push('Qui valide ce travail ' + validation);
    }
    attendu.push('Passe la main à ' + kit.passeLaMainA);
    const pieces = [...bande(html).matchAll(/<div class="etape-piece [^"]+"[^>]*>(.*?)<\/div>/gs)];
    assert.deepEqual(pieces.map(m => texte(m[1])), attendu, 'Étape ' + id);
  }
});

test('les trois issues du kit figurent dans les cinq bandes de revue, jamais au poste 18', () => {
  const revues = [5, 8, 11, 15, 20];
  for (const [, id, html] of fiches) {
    const n = Number(id);
    const hotes = [...html.matchAll(/data-controle-hote="(\d+)"/g)];
    assert.deepEqual(hotes.map(m => Number(m[1])), revues.includes(n) ? [n] : []);
    if (!revues.includes(n)) {
      assert.doesNotMatch(html, /data-statut-controle/);
      continue;
    }
    assert.ok(bande(html).includes(hotes[0][0]));
    const hote = { querySelectorAll: () => [], querySelector: () => null };
    monterPosteDeControle(hote, n);
    const boutons = [...hote.innerHTML.matchAll(/<button[^>]+data-statut-controle="[^"]+"[^>]*>(.*?)<\/button>/gs)];
    assert.equal(boutons.length, 3);
    assert.deepEqual(boutons.map(m => texte(m[1])),
      STATUTS_DE_VALIDATION.map(s => [s.statut, s.precision].filter(Boolean).join(' ')));
  }
});

test('chaque phase non terminale conserve le relais après la dernière fiche et le lien suivant', () => {
  for (const [i, html] of sections.entries()) {
    const fin = html.slice(html.lastIndexOf('</article>'));
    assert.equal((html.match(/class="relais-bloc relais-final"/g) ?? []).length, i < 4 ? 1 : 0);
    if (i === 4) continue;
    const debut = sections[i + 1].match(/id="etape-(\d+)"/)[1];
    assert.match(fin, /class="relais-bloc relais-final"/);
    assert.ok(fin.includes('href="phase-' + (i + 2) + '-' + PHASES[i + 1].id + '.html#etape-' + debut + '"'));
    assert.ok(texte(fin).includes(QUI_FAIT_QUOI.find(l => l.etape === Number(debut) - 1).livrable));
  }
});

test('une seule liste sous la carte présente le nom et la ville des quatre centres', () => {
  const html = rendreSectionEnBref();
  const listes = [...html.matchAll(/<ul class="centres-liste-texte"[^>]*>(.*?)<\/ul>/gs)];
  assert.equal(listes.length, 1);
  assert.equal(html.match(/class="centre-item"/g).length, 4);
  const items = [...listes[0][1].matchAll(/<li[^>]*>(.*?)<\/li>/gs)];
  assert.deepEqual(items.map(m => texte(m[1])), CENTRES.map(c => c.nom + ' ' + c.ville));
});

test('les huit pages chargent les modules découpés une fois, avant les adaptations de largeur', () => {
  const pages = readdirSync(new URL('../', import.meta.url)).filter(nom => nom.endsWith('.html'));
  assert.equal(pages.length, 8);
  const modules = ['poste-controle', 'kit', 'video', 'principe', 'accueil-roles', 'route-reponse'];
  for (const page of pages) {
    const feuilles = [...lire(page).matchAll(/href="css\/composants\/([\w-]+)\.css\?/g)].map(m => m[1]);
    assert.deepEqual(feuilles.filter(nom => modules.includes(nom)), modules);
    assert.ok(feuilles.indexOf('boutons-badges') < feuilles.indexOf(modules[0]));
    assert.ok(feuilles.indexOf(modules.at(-1)) < feuilles.indexOf('responsive-tablette'));
  }
});

test('les trois documents recensent les couloirs, les modules réels et Three.js local', () => {
  const nombre = readdirSync(new URL('../css/composants/', import.meta.url)).filter(nom => nom.endsWith('.css')).length;
  assert.match(lire('AGENTS.md'), /LES AUTRES FICHIERS[\s\S]*\ndonnees\/couloirs\.js\s/);
  const architecture = lire('ARCHITECTURE.md');
  assert.match(architecture, /\| `donnees\/` \| .*\bcouloirs\.js\b/);
  assert.ok(architecture.includes(nombre + ' modules dans `css/composants/`'));
  assert.match(lire('README.md'), /bibliothèques .*vendor\/three\//);
});
