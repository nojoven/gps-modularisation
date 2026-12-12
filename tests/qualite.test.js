/**
 * ============================================================================
 *  TESTS DE QUALITÉ ET MAINTENABILITÉ — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Vérifie automatiquement les règles durables de `AGENTS.md § 10` :
 *  1. Tailles maximales : CSS ≤ 400 lignes, JS ≤ 300 lignes ;
 *  2. Absence de fichier JS orphelin dans `js/` ;
 *  3. Absence d'export JS inutilisé dans `js/` ;
 *  4. Cohérence des exports de `donnees/` avec une liste blanche explicite et
 *     commentée des données conservées volontairement (ne jamais supprimer une
 *     donnée pour faire passer un test) ;
 *  5. Présence et compacité de `ARCHITECTURE.md` (< 100 lignes).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RACINE = process.cwd();
const MAX_LIGNES_CSS = 400;
const MAX_LIGNES_JS = 300;
const MAX_LIGNES_ARCHITECTURE = 100;

/**
 * Exports officiels de `donnees/` conservés volontairement pour référence,
 * traçabilité ou évolutions futures — NE JAMAIS supprimer une donnée de
 * `donnees/` pour faire passer un test.
 */
const EXPORTS_DONNEES_CONSERVES = new Set([
  // Référentiel des interdits éditoriaux (vérifié avant chaque compte rendu)
  'LIGNES_ROUGES',
  // Règles d'or, rituels, risques et indicateurs issus du kit de lancement
  'REGLES',
  'RITUELS',
  'RISQUES',
  'INDICATEURS',
  // Suivi interne des arbitrages tranchés et des points ouverts de l'Excel
  'POINTS_RESOLUS',
  'POINTS_OUVERTS',
  // Cadre général du processus (périmètre et principes du consortium)
  'CADRE_GENERAL',
  // Définition officielle de la rotation (le site ne l'explique plus mais garde sa définition)
  'ROTATION',
  // Accompagnement et supports d'appropriation (retirés du pied de page mais conservés dans donnees/innopia.js)
  'ACCOMPAGNEMENT'
]);

/**
 * Parcourt récursivement un dossier et renvoie les fichiers correspondant à l'extension.
 *
 * @param {string} dossierRelatif Chemin relatif depuis la racine du dépôt.
 * @param {string} extension Extension attendue (ex. `.js`, `.css`).
 * @returns {string[]} Liste triée de chemins relatifs (séparateur `/`).
 */
function listerFichiers(dossierRelatif, extension) {
  const depart = path.join(RACINE, dossierRelatif);
  if (!fs.existsSync(depart)) return [];
  const resultat = [];

  const parcourir = (dir) => {
    for (const entree of fs.readdirSync(dir, { withFileTypes: true })) {
      const complet = path.join(dir, entree.name);
      if (entree.isDirectory()) {
        parcourir(complet);
      } else if (entree.name.endsWith(extension)) {
        resultat.push(path.relative(RACINE, complet).replace(/\\/g, '/'));
      }
    }
  };

  parcourir(depart);
  return resultat.sort();
}

/**
 * Compte les lignes d'un fichier texte (hors ligne vide finale de fin de fichier).
 *
 * @param {string} cheminRelatif Chemin relatif du fichier.
 * @returns {number} Nombre de lignes.
 */
function compterLignes(cheminRelatif) {
  const contenu = fs.readFileSync(path.join(RACINE, cheminRelatif), 'utf8');
  if (!contenu) return 0;
  return contenu.trimEnd().split('\n').length;
}

/**
 * Extrait les symboles exportés nominativement (`export function/const/let/var/class`).
 *
 * @param {string} contenu Source JS.
 * @returns {string[]} Noms des exports déclarés.
 */
function extraireExports(contenu) {
  return [
    ...contenu.matchAll(
      /export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z0-9_$]+)/g
    )
  ].map((match) => match[1]);
}

test('chaque feuille CSS dans css/ comporte au plus 400 lignes', () => {
  const fichiersCss = listerFichiers('css', '.css');
  assert.ok(fichiersCss.length > 0, 'Aucun fichier CSS trouvé dans css/');

  const depassements = fichiersCss
    .map((f) => ({ fichier: f, lignes: compterLignes(f) }))
    .filter((item) => item.lignes > MAX_LIGNES_CSS);

  assert.deepEqual(
    depassements,
    [],
    `Feuilles CSS au-delà de ${MAX_LIGNES_CSS} lignes : ${JSON.stringify(depassements)}`
  );
});

test('chaque module JavaScript dans js/ comporte au plus 300 lignes', () => {
  const fichiersJs = listerFichiers('js', '.js');
  assert.ok(fichiersJs.length > 0, 'Aucun fichier JS trouvé dans js/');

  const depassements = fichiersJs
    .map((f) => ({ fichier: f, lignes: compterLignes(f) }))
    .filter((item) => item.lignes > MAX_LIGNES_JS);

  assert.deepEqual(
    depassements,
    [],
    `Modules JS au-delà de ${MAX_LIGNES_JS} lignes : ${JSON.stringify(depassements)}`
  );
});

test('aucun fichier orphelin ni export inutilisé dans js/', () => {
  const fichiersJs = listerFichiers('js', '.js');
  const fichiersTests = listerFichiers('tests', '.js');
  const fichiersHtml = fs
    .readdirSync(RACINE)
    .filter((f) => f.endsWith('.html'))
    .sort();

  const corpus = [...fichiersJs, ...fichiersTests, ...fichiersHtml].map((f) => ({
    fichier: f,
    contenu: fs.readFileSync(path.join(RACINE, f), 'utf8')
  }));

  const orphelins = [];
  const exportsInutilises = [];

  for (const fichier of fichiersJs) {
    const nomFichier = path.basename(fichier);
    const contenu = fs.readFileSync(path.join(RACINE, fichier), 'utf8');
    const autres = corpus
      .filter((c) => c.fichier !== fichier)
      .map((c) => c.contenu)
      .join('\n');

    if (!autres.includes(nomFichier)) {
      orphelins.push(fichier);
    }

    for (const nomExport of extraireExports(contenu)) {
      const motif = new RegExp(`\\b${nomExport}\\b`);
      if (!motif.test(autres)) {
        exportsInutilises.push(`${fichier}:${nomExport}`);
      }
    }
  }

  assert.deepEqual(orphelins, [], `Fichiers JS orphelins détectés : ${orphelins.join(', ')}`);
  assert.deepEqual(
    exportsInutilises,
    [],
    `Exports JS inutilisés détectés : ${exportsInutilises.join(', ')}`
  );
});

test('les exports de donnees/ sont soit utilisés, soit listés dans la liste blanche commentée', () => {
  const fichiersDonnees = listerFichiers('donnees', '.js');
  const fichiersCode = [...listerFichiers('js', '.js'), ...listerFichiers('tests', '.js')];
  const corpusCode = fichiersCode
    .map((f) => fs.readFileSync(path.join(RACINE, f), 'utf8'))
    .join('\n');

  const nonCouvert = [];
  for (const fichier of fichiersDonnees) {
    const contenu = fs.readFileSync(path.join(RACINE, fichier), 'utf8');
    for (const nomExport of extraireExports(contenu)) {
      if (EXPORTS_DONNEES_CONSERVES.has(nomExport)) {
        continue;
      }
      const motif = new RegExp(`\\b${nomExport}\\b`);
      if (!motif.test(corpusCode)) {
        nonCouvert.push(`${fichier}:${nomExport}`);
      }
    }
  }

  assert.deepEqual(
    nonCouvert,
    [],
    `Exports de donnees/ non utilisés et absents de la liste blanche : ${nonCouvert.join(', ')}`
  );
});

test('ARCHITECTURE.md existe et reste sous 100 lignes', () => {
  const chemin = path.join(RACINE, 'ARCHITECTURE.md');
  assert.ok(fs.existsSync(chemin), 'ARCHITECTURE.md doit exister à la racine');
  const lignes = compterLignes('ARCHITECTURE.md');
  assert.ok(
    lignes > 0 && lignes < MAX_LIGNES_ARCHITECTURE,
    `ARCHITECTURE.md fait ${lignes} lignes (doit rester strictement inférieur à ${MAX_LIGNES_ARCHITECTURE})`
  );
});
