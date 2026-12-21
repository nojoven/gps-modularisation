/** Contrôles indépendants des liens générés et de la visibilité du contenu. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { VERSION_SITE } from '../outils/version.mjs';

const lire = nom => readFileSync(nom, 'utf8');
const pages = readdirSync('.').filter(nom => nom.endsWith('.html'));

// Le parseur de Node exclut import(), les commentaires et les chaînes de caractères.
// Aucun code du site n'est exécuté. Node 22 demande encore un indicateur pour cette API.
function grapheInitial(page) {
  const [, entree] = lire(page).match(/<script[^>]+src="([^"]+)"/);
  const visites = new Set([entree]);
  for (const url of visites) {
    const chemin = url.split('?')[0];
    const module = new vm.SourceTextModule(lire(chemin));
    for (const lien of module.dependencySpecifiers) {
      visites.add(posix.join(posix.dirname(chemin), lien));
    }
  }
  return [...visites].sort();
}

if (process.argv[2] === '--graphes') {
  process.stdout.write(JSON.stringify(pages.map(grapheInitial)));
} else {
  test('chaque page précharge exactement ses modules initiaux à la version du site', () => {
    assert.equal(pages.length, 8);
    const graphes = JSON.parse(execFileSync(process.execPath, [
      '--experimental-vm-modules', '--disable-warning=ExperimentalWarning',
      fileURLToPath(import.meta.url), '--graphes'
    ], { encoding: 'utf8' }));
    pages.forEach((page, i) => {
      const liens = lire(page).match(/<link\b[^>]+>/gi) ?? [];
      const modules = liens.filter(lien => /rel=["']modulepreload["']/i.test(lien))
        .map(lien => lien.match(/href=["']([^"']+)["']/i)[1]);
      assert.deepEqual(modules.sort(), graphes[i], page);
      for (const url of modules) assert.ok(url.endsWith('?v=' + VERSION_SITE), page + ' ' + url);
    });
  });

  test('aucune page ne précharge Three.js, même par un lien preload simple', () => {
    for (const page of pages) {
      assert.doesNotMatch(lire(page), /<link\b[^>]*vendor\/three\//i, page);
    }
  });

  test('seules les variantes latines des deux familles du premier écran sont préchargées', () => {
    for (const page of pages) {
      const liens = lire(page).match(/<link\b[^>]*as="font"[^>]*>/g) ?? [];
      for (const lien of liens) {
        assert.match(lien, /rel="preload"/);
        assert.match(lien, /\bcrossorigin\b/);
      }
      assert.deepEqual(liens.map(lien => lien.match(/href="([^"]+)"/)[1]).sort(),
        ['fonts/source-sans-3-latin.woff2', 'fonts/source-serif-4-latin.woff2'], page);
    }
    assert.ok(lire('css/fonts.css').split('@font-face').slice(1).every(bloc => /font-display:\s*swap/.test(bloc)));
  });

  test('aucun contenu ne repose sur une opacité nulle en CSS', () => {
    // Seuls le voile du tiroir fermé et deux infobulles au repos sont concernés.
    // Les fondus des contenus sont créés par JS sans classe CSS de masquage.
    const horsContenu = new Set([
      '.sommaire-voile',
      '.bouton-icone[data-infobulle]::after',
      '.bouton-flottant-rond[data-infobulle]::after'
    ]);
    for (const nom of readdirSync('css', { recursive: true }).filter(n => n.endsWith('.css'))) {
      const css = lire('css/' + nom).replace(/\/\*[^]*?\*\//g, '');
      for (const [, selecteur, corps] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (/(?:^|;)\s*opacity\s*:\s*(?:0+\.?0*|\.0+)%?\s*(?:!important\s*)?(?:;|$)/i.test(corps)) {
          assert.ok(horsContenu.has(selecteur.trim()), nom + ' ' + selecteur);
        }
      }
    }
  });
}
