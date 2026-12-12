/**
 * ============================================================================
 *  TESTS AUTOMATISÉS DE SÉCURITÉ — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Vérifie à chaque exécution de `node --test` (en local et dans GitHub
 *  Actions avant publication) qu'aucun fichier du site ne contient de code
 *  malicieux, de vecteur d'injection, de fuite de données, de traceur,
 *  d'URL externe non autorisée ou de réglage risqué pour le poste ou
 *  l'entreprise.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RACINE = path.resolve('.');

/**
 * Seule URI technique (non-réseau) autorisée dans le balisage SVG :
 * l'espace de noms XML standard W3C (`xmlns="http://www.w3.org/2000/svg"`).
 * Aucun domaine externe (CDN, Google Fonts ou autre) n'est autorisé.
 */
const URIS_TECHNIQUES_NON_RESEAU = new Set([
  'http://www.w3.org/2000/svg'
]);

/** Politique Content-Security-Policy exacte exigée dans le `<head>` des huit pages. */
const CSP_ATTENDUE =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'";

/** Extensions interdites dans les dossiers publiés du site. */
const EXTENSIONS_INTERDITES =
  /\.(exe|bat|cmd|ps1|vbs|msi|dll|sh|scr|com|jar|php|py)$/i;

/**
 * Parcourt récursivement un dossier en ignorant `.git`, `node_modules` et `sources`.
 *
 * @param {string} dossier Chemin absolu du dossier à parcourir.
 * @param {Array<string>} [acc=[]] Accumulateur interne.
 * @returns {Array<string>} Chemins absolus des fichiers trouvés.
 */
function listerFichiers(dossier, acc = []) {
  if (!fs.existsSync(dossier)) return acc;
  for (const entree of fs.readdirSync(dossier, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'sources'].includes(entree.name)) continue;
    const complet = path.join(dossier, entree.name);
    if (entree.isDirectory()) listerFichiers(complet, acc);
    else acc.push(complet);
  }
  return acc;
}

/**
 * Renvoie tous les fichiers publiables de code et de balisage du site
 * (HTML racine, `css/`, `donnees/`, `js/`).
 *
 * @returns {Array<{rel: string, contenu: string}>} Liste des fichiers lus.
 */
function lireFichiersSite() {
  const candidats = [
    ...fs
      .readdirSync(RACINE)
      .filter((f) => f.endsWith('.html'))
      .map((f) => path.join(RACINE, f)),
    ...listerFichiers(path.join(RACINE, 'css')),
    ...listerFichiers(path.join(RACINE, 'donnees')),
    ...listerFichiers(path.join(RACINE, 'js'))
  ].filter((fp) => /\.(html|css|js|mjs|svg)$/i.test(fp));

  return candidats.map((fp) => ({
    rel: path.relative(RACINE, fp).replace(/\\/g, '/'),
    contenu: fs.readFileSync(fp, 'utf8')
  }));
}

test('aucune exécution dynamique dangereuse (eval, Function, document.write, javascript:, gestionnaires HTML inline)', () => {
  const motifs = [
    { nom: 'eval(', re: /\beval\s*\(/ },
    { nom: 'new Function(', re: /\bnew\s+Function\s*\(/ },
    { nom: 'document.write(', re: /\bdocument\.write(ln)?\s*\(/ },
    { nom: 'protocole javascript:', re: /javascript\s*:/i },
    { nom: 'gestionnaire événement inline HTML', re: /\son(click|load|error|mouseover|focus|input|submit|change)\s*=/i },
    { nom: 'balise SVG/HTML dangereuse', re: /<(foreignObject|embed)\b|(?<![A-Za-z0-9_])<object\b/i }
  ];

  for (const { rel, contenu } of lireFichiersSite()) {
    for (const motif of motifs) {
      assert.equal(
        motif.re.test(contenu),
        false,
        `Motif dangereux « ${motif.nom} » détecté dans ${rel}`
      );
    }

    // Vérifie qu'aucun bloc <svg>...</svg> ne renferme de balise <script>
    const blocsSvg = contenu.match(/<svg\b[\s\S]*?<\/svg>/gi) ?? [];
    for (const bloc of blocsSvg) {
      assert.equal(
        /<script\b/i.test(bloc),
        false,
        `Balise <script> détectée dans un SVG de ${rel}`
      );
    }
  }
});

test('aucun appel réseau caché, traceur, cookie, géolocalisation ou exécution système dans le site', () => {
  const motifs = [
    { nom: 'fetch / XHR / WebSocket / Beacon', re: /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource)\b/ },
    { nom: 'cookie / indexedDB / géolocalisation / média', re: /\b(document\.cookie|indexedDB|geolocation|getUserMedia|RTCPeerConnection)\b/ },
    { nom: 'module système Node (child_process)', re: /\b(child_process|execSync|spawnSync|execFile)\b/ },
    { nom: 'window.open / postMessage', re: /\b(window\.open|postMessage)\b/ }
  ];

  for (const { rel, contenu } of lireFichiersSite()) {
    for (const motif of motifs) {
      assert.equal(
        motif.re.test(contenu),
        false,
        `API interdite « ${motif.nom} » détectée dans ${rel}`
      );
    }
  }
});

test('aucun domaine externe (cdn.jsdelivr.net, fonts.googleapis.com, fonts.gstatic.com ou autre) dans les fichiers publiés', () => {
  for (const { rel, contenu } of lireFichiersSite()) {
    const urls = contenu.match(/https?:\/\/[^\s"'`<>)]+/g) ?? [];
    for (const url of urls) {
      assert.ok(
        URIS_TECHNIQUES_NON_RESEAU.has(url),
        `URL externe interdite détectée dans ${rel} : ${url}`
      );
    }
  }
});

test('aucune fuite de chemin local Windows, de nom de compte ou de secret/jeton dans le site', () => {
  const motifs = [
    { nom: 'chemin Windows utilisateur', re: /[A-Z]:\\Users\\/i },
    { nom: 'jeton GitHub / clé API / clé privée', re: /(ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z\-_]{20,}|sk-[A-Za-z0-9]{20,}|BEGIN\s+(RSA|OPENSSH|PRIVATE)\s+KEY)/ }
  ];

  for (const { rel, contenu } of lireFichiersSite()) {
    for (const motif of motifs) {
      assert.equal(
        motif.re.test(contenu),
        false,
        `Fuite potentielle (${motif.nom}) dans ${rel}`
      );
    }
  }
});

test('aucun exécutable ni script système dans les dossiers publiés du site', () => {
  const dossiersPublies = ['css', 'donnees', 'js', 'images'];
  for (const dossier of dossiersPublies) {
    for (const fp of listerFichiers(path.join(RACINE, dossier))) {
      const rel = path.relative(RACINE, fp).replace(/\\/g, '/');
      assert.equal(
        EXTENSIONS_INTERDITES.test(rel),
        false,
        `Fichier potentiellement dangereux détecté : ${rel}`
      );
    }
  }
});

test('les huit pages HTML déclarent referrer, CSP stricte, zéro script en ligne ni importmap, et aucune page supplémentaire', () => {
  const pagesHtml = fs
    .readdirSync(RACINE)
    .filter((f) => f.endsWith('.html'))
    .sort();
  assert.deepEqual(pagesHtml, [
    'index.html',
    'modularisation.html',
    'phase-1-cadrer.html',
    'phase-2-concevoir.html',
    'phase-3-identifier.html',
    'phase-4-produire.html',
    'phase-5-integrer.html',
    'vue-ensemble.html'
  ]);

  for (const page of pagesHtml) {
    const html = fs.readFileSync(path.join(RACINE, page), 'utf8');
    assert.equal(
      html.includes('favicon.svg'),
      false,
      `Aucun favicon.svg ne doit être déclaré dans ${page}`
    );
    for (const declaration of [
      '<link rel="icon" href="images/logos/favicon.ico" sizes="any">',
      '<link rel="icon" type="image/png" sizes="32x32" href="images/logos/favicon-32.png">',
      '<link rel="icon" type="image/png" sizes="192x192" href="images/logos/favicon-192.png">',
      '<link rel="apple-touch-icon" sizes="180x180" href="images/logos/apple-touch-icon.png">'
    ]) {
      assert.ok(html.includes(declaration), `Déclaration de favicon manquante dans ${page} : ${declaration}`);
    }
    assert.match(
      html,
      /<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin">/i,
      `Balise meta referrer manquante dans ${page}`
    );
    assert.ok(
      html.includes(
        `<meta http-equiv="Content-Security-Policy" content="${CSP_ATTENDUE}">`
      ),
      `Politique Content-Security-Policy absente ou non conforme dans ${page}`
    );
    assert.equal(
      /<script\b[^>]*type=["']importmap["']/i.test(html),
      false,
      `Balise importmap interdite trouvée dans ${page}`
    );
    // Tout <script> présent doit charger un fichier externe (`src="..."`) et être vide
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length >= 1, `Script d'entrée manquant dans ${page}`);
    for (const [, attrs, corps] of scripts) {
      assert.match(attrs, /\bsrc=["'][^"']+["']/i, `Script sans src détecté dans ${page}`);
      assert.equal(corps.trim(), '', `Script en ligne interdit détecté dans ${page}`);
    }
  }
});

test('les bibliothèques vendor/ et polices fonts/ sont hébergées localement avec leurs licences', () => {
  for (const chemin of [
    'vendor/gsap/index.js',
    'vendor/gsap/ScrollTrigger.js',
    'vendor/gsap/DrawSVGPlugin.js',
    'vendor/gsap/MotionPathPlugin.js',
    'vendor/splide/splide.esm.js',
    'vendor/splide/splide.min.css',
    'vendor/splide/LICENSE',
    'fonts/source-sans-3-latin.woff2',
    'fonts/source-serif-4-latin.woff2',
    'fonts/OFL.txt',
    'css/fonts.css',
    'images/logos/favicon.ico',
    'images/logos/favicon-32.png',
    'images/logos/favicon-192.png',
    'images/logos/apple-touch-icon.png',
    'images/logos/innopia-horizontal-slogan.svg',
    'images/logos/innopia-horizontal.svg',
    'images/logos/innopia-vertical.svg',
    'images/logos/label-ia.png'
  ]) {
    assert.ok(fs.existsSync(path.join(RACINE, chemin)), `Fichier local manquant : ${chemin}`);
  }
  for (const obsolete of [
    'images/logos/favicon.svg',
    'images/logos/innopia-horizontal.png',
    'images/logos/innopia-vertical.png'
  ]) {
    assert.equal(
      fs.existsSync(path.join(RACINE, obsolete)),
      false,
      `${obsolete} doit être supprimé du dépôt`
    );
  }
});

test('outils/serveur.mjs écoute uniquement sur 127.0.0.1, bloque la traversée de chemin et les dossiers internes', () => {
  const serveur = fs.readFileSync(path.join(RACINE, 'outils/serveur.mjs'), 'utf8');
  assert.match(serveur, /127\.0\.0\.1/, 'Le serveur local doit écouter uniquement sur 127.0.0.1');
  assert.match(serveur, /relative\(/, 'Le serveur local doit vérifier le confinement par path.relative');
  assert.match(serveur, /"sources"/, 'Le serveur local doit bloquer le dossier sources/');
  assert.match(serveur, /X-Content-Type-Options/, 'Le serveur local doit envoyer X-Content-Type-Options: nosniff');
});

test('.gitignore protège les documents internes et notes de travail', () => {
  const gitignore = fs.readFileSync(path.join(RACINE, '.gitignore'), 'utf8');
  assert.match(gitignore, /^sources\/$/m);
  assert.match(gitignore, /^PASSATION\.md$/m);
  assert.match(gitignore, /^JOURNAL\.md$/m);
});
