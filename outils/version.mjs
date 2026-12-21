/**
 * ============================================================================
 *  GESTIONNAIRE DE VERSION UNIQUE (?v=) — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Source unique du numéro de version anti-cache (`?v=`) appliqué aux feuilles
 *  de style et aux modules ES sur les huit pages HTML et dans `js/`.
 *
 *  Usage en ligne de commande :
 *    node outils/version.mjs          -> affiche la version et vérifie l'alignement
 *    node outils/version.mjs 8.5      -> met à jour partout vers `?v=8.5`
 */

import { precharger } from './precharger.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Source unique de la version anti-cache publiée sur tout le site. */
export const VERSION_SITE = '9.35';

const MOTIF_VERSION = /^\d+(?:\.\d+){1,2}$/;
const MOTIF_PARAM_V = /\?v=(\d+(?:\.\d+){1,2})/g;

/**
 * Vérifie qu'un numéro de version suit un format simple `X.Y` ou `X.Y.Z`.
 *
 * @param {string} valeur Numéro de version à tester.
 * @returns {boolean} `true` si le format est valide.
 */
export function estVersionValide(valeur) {
  return typeof valeur === 'string' && MOTIF_VERSION.test(valeur.trim());
}

/**
 * Liste les huit pages HTML racine et tous les fichiers `.js` sous `js/`.
 *
 * @param {string} [racine=process.cwd()] Dossier racine du dépôt.
 * @returns {string[]} Chemins absolus triés.
 */
export function listerFichiersVersionnes(racine = process.cwd()) {
  const htmls = fs
    .readdirSync(racine)
    .filter((f) => f.endsWith('.html'))
    .sort()
    .map((f) => path.join(racine, f));

  const js = [];
  const parcourir = (dossier) => {
    if (!fs.existsSync(dossier)) return;
    for (const entree of fs.readdirSync(dossier, { withFileTypes: true })) {
      const complet = path.join(dossier, entree.name);
      if (entree.isDirectory()) parcourir(complet);
      else if (entree.name.endsWith('.js')) js.push(complet);
    }
  };
  parcourir(path.join(racine, 'js'));
  js.sort();

  return [...htmls, ...js];
}

/**
 * Recense toutes les occurrences de `?v=` dans les pages HTML et modules JS.
 *
 * @param {string} [racine=process.cwd()] Dossier racine du dépôt.
 * @returns {{
 *   occurrences: Array<{fichier: string, version: string}>,
 *   versionsDistinctes: string[],
 *   sansVersionHtml: Array<{fichier: string, balise: string}>
 * }} Bilan de cohérence.
 */
export function collecterVersions(racine = process.cwd()) {
  const fichiers = listerFichiersVersionnes(racine);
  const occurrences = [];
  const distinctes = new Set();
  const sansVersionHtml = [];

  for (const fp of fichiers) {
    const rel = path.relative(racine, fp).replace(/\\/g, '/');
    const contenu = fs.readFileSync(fp, 'utf8');

    for (const match of contenu.matchAll(MOTIF_PARAM_V)) {
      occurrences.push({ fichier: rel, version: match[1] });
      distinctes.add(match[1]);
    }

    if (rel.endsWith('.html')) {
      const balises = contenu.match(
        /<(?:link\b[^>]*rel="stylesheet"[^>]*|script\b[^>]*src="[^"]+"[^>]*)>/gi
      ) ?? [];
      for (const balise of balises) {
        if (!/\?v=\d+(?:\.\d+){1,2}/.test(balise)) {
          sansVersionHtml.push({ fichier: rel, balise });
        }
      }
    }
  }

  return {
    occurrences,
    versionsDistinctes: [...distinctes].sort(),
    sansVersionHtml
  };
}

/**
 * Met à jour `VERSION_SITE` dans `outils/version.mjs` ainsi que toutes les
 * occurrences de `?v=` dans les huit pages HTML et les modules de `js/`.
 *
 * @param {string} nouvelleVersion Nouveau numéro (ex. `'8.5'`).
 * @param {string} [racine=process.cwd()] Dossier racine du dépôt.
 * @returns {{version: string, fichiersModifies: string[], remplacements: number}} Résumé.
 */
export function appliquerVersion(nouvelleVersion, racine = process.cwd()) {
  if (!estVersionValide(nouvelleVersion)) {
    throw new RangeError(`Numéro de version invalide : « ${nouvelleVersion} » (attendu X.Y ou X.Y.Z).`);
  }
  const propre = nouvelleVersion.trim();
  const fichiersModifies = [];
  let remplacements = 0;

  // 1. Met à jour la constante source dans outils/version.mjs
  const cheminScript = path.join(racine, 'outils', 'version.mjs');
  if (fs.existsSync(cheminScript)) {
    const avant = fs.readFileSync(cheminScript, 'utf8');
    const apres = avant.replace(
      /export const VERSION_SITE = '[^']+';/,
      `export const VERSION_SITE = '${propre}';`
    );
    if (apres !== avant) {
      fs.writeFileSync(cheminScript, apres, 'utf8');
      fichiersModifies.push('outils/version.mjs');
    }
  }

  // 2. Remplace tous les ?v= dans les pages HTML et les modules JS
  for (const fp of listerFichiersVersionnes(racine)) {
    const avant = fs.readFileSync(fp, 'utf8');
    let compte = 0;
    const apres = avant.replace(MOTIF_PARAM_V, () => {
      compte += 1;
      return `?v=${propre}`;
    });
    if (apres !== avant) {
      fs.writeFileSync(fp, apres, 'utf8');
      fichiersModifies.push(path.relative(racine, fp).replace(/\\/g, '/'));
      remplacements += compte;
    }
  }

  return { version: propre, fichiersModifies, remplacements };
}

// Exécution directe en ligne de commande
const estPointEntree =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (estPointEntree) {
  const arg = process.argv[2];
  if (arg) {
    const res = appliquerVersion(arg);
    precharger();
    console.log(
      `Version mise à jour vers ?v=${res.version} (${res.remplacements} occurrences dans ${res.fichiersModifies.length} fichier(s)).`
    );
  } else {
    const bilan = collecterVersions();
    const incoherent =
      bilan.versionsDistinctes.length !== 1 ||
      bilan.versionsDistinctes[0] !== VERSION_SITE ||
      bilan.sansVersionHtml.length > 0;
    console.log(
      `Version de référence : ${VERSION_SITE} | ${bilan.occurrences.length} occurrences | trouvées : ${bilan.versionsDistinctes.join(', ')}`
    );
    if (incoherent) {
      console.error('Incohérence détectée sur les paramètres ?v= : exécutez `node outils/version.mjs <version>`.');
      process.exit(1);
    }
  }
}
