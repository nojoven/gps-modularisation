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

/** Liste blanche stricte des préfixes d'URL externes autorisés sur le site. */
const PREFIXES_URLS_AUTORISES = [
  'https://cdn.jsdelivr.net/npm/gsap@3.15.1/',
  'https://cdn.jsdelivr.net/npm/@splidejs/splide@4.1.4/',
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com',
  'http://www.w3.org/2000/svg'
];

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

test('toutes les URL externes du site appartiennent strictement à la liste blanche des CDN validés', () => {
  for (const { rel, contenu } of lireFichiersSite()) {
    const urls = contenu.match(/https?:\/\/[^\s"'`<>)]+/g) ?? [];
    for (const url of urls) {
      const autorisee = PREFIXES_URLS_AUTORISES.some((prefixe) =>
        url.startsWith(prefixe)
      );
      assert.ok(
        autorisee,
        `URL externe non autorisée détectée dans ${rel} : ${url}`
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

test('les six pages HTML déclarent la politique referrer et il n’existe aucune page supplémentaire', () => {
  const pagesHtml = fs
    .readdirSync(RACINE)
    .filter((f) => f.endsWith('.html'))
    .sort();
  assert.deepEqual(pagesHtml, [
    'index.html',
    'phase-1-cadrer.html',
    'phase-2-concevoir.html',
    'phase-3-identifier.html',
    'phase-4-produire.html',
    'phase-5-integrer.html'
  ]);

  for (const page of pagesHtml) {
    const html = fs.readFileSync(path.join(RACINE, page), 'utf8');
    assert.match(
      html,
      /<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin">/i,
      `Balise meta referrer manquante dans ${page}`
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
