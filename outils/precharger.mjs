/** Régénère les liens de tête à partir des imports statiques locaux, sans compiler le site. */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

// Imports nommés, par défaut, de côté et réexports. import(...) reste à la demande.
// Le test compare indépendamment le résultat avec le parseur ES de Node.
const declarations = /^\s*(?:import|export)\s+(?:[\w$*, \t]*(?:\{[^}]*\})?\s+from\s*)?['"](\.[^'"]+\.js(?:\?[^'"]*)?)['"]/gm;

function graphe(entree) {
  const modules = new Set([entree]);
  const tailles = new Map();
  for (const url of modules) {
    const chemin = url.split('?')[0];
    const code = readFileSync(chemin, 'utf8');
    tailles.set(url, Buffer.byteLength(code));
    for (const [, lien] of code.matchAll(declarations)) {
      modules.add(posix.join(posix.dirname(chemin), lien));
    }
  }
  // Lancer les fichiers les plus longs en premier pour limiter l'attente du dernier import.
  return [...modules].sort((a, b) => tailles.get(b) - tailles.get(a));
}

/** Réécrit uniquement les liens de préchargement produits pour les huit pages. */
export function precharger() {
  const polices = ['source-sans-3', 'source-serif-4'].map(nom =>
    `  <link rel="preload" as="font" type="font/woff2" fetchpriority="low" crossorigin href="fonts/${nom}-latin.woff2">`);
  for (const page of readdirSync('.').filter(nom => nom.endsWith('.html'))) {
    const html = readFileSync(page, 'utf8');
    const [, entree] = html.match(/<script type="module" src="([^"]+)"/);
    const liens = graphe(entree).map(url => `  <link rel="modulepreload" href="${url}" fetchpriority="high">`);
    const resultat = html.replace(/^  <link rel="(?:modulepreload|preload" as="font)"[^>]*>\r?\n/gm, '')
      .replace('</head>', [...liens, ...polices, '</head>'].join(html.includes('\r\n') ? '\r\n' : '\n'));
    if (resultat !== html) writeFileSync(page, resultat);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) precharger();
