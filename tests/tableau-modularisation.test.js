import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FEUILLES_MOD, TEXTES_MOD } from '../donnees/tableau-modularisation.js';
import { colonnesTableau, couchesTableau, etatCouche } from '../js/logique/tableau-modularisation.js';
import { rendreTableau } from '../js/vues/tableau-modularisation.js';

const colonnes = colonnesTableau();
const couches = couchesTableau(colonnes);
const numeros = [1, 2, 4, 5, 6, 7, 8, 19];
const roles = ['commanditaire', 'pilote', 'ingenieur', 'expert', 'equipe', 'ingenieur', 'pilote', 'admin'];
const html = rendreTableau();
const grille = html.match(/<table .*?<\/table>/s)[0];
const entetes = [...grille.matchAll(/<th scope="col" data-colonne="(\d+)"[^>]*>(.*?)<\/th>/gs)];
const lignes = [...grille.matchAll(/<tr><th scope="row">.*?<\/th>(.*?)<\/tr>/gs)];
const mots = ['', 'remplit', 'dépose', 'dépose vierge', 'ajuste et valide', 'réajuste', 'valide', 'complète'];
const matrice = [
  '12000060', '12000060', '03140560', '03140060', '03140560',
  '03001060', '03001060', '03001060', '03001060', '03000007'
].map(ligne => [...ligne].map(n => mots[n]));

test('les dix feuilles du fichier MOD dans leur ordre', () => {
  assert.deepEqual(FEUILLES_MOD.map(f => [f.id, f.nom]), [
    ["f0","0. Cadrage parcours"],
    ["f1","1. Répartition volumes horaires par discipline"],
    ["f2","2. Synoptique"],
    ["f3","3. Croisé compétences"],
    ["f4","4. Ordonnancement du parcours"],
    ["modules","1 feuille par module"],
    ["f5","5. Synthèse Prérequis"],
    ["posi","1 feuille POSI par module"],
    ["eval","1 feuille EVAL par module"],
    ["f6","6. Tableau d'import Formation"]
  ]);
});

test('temps 2 et grille suivent les huit étapes et leurs porteurs', () => {
  assert.deepEqual(colonnes.map(c => c.numero), numeros);
  assert.deepEqual(colonnes.map(c => c.role.id), roles);
  assert.deepEqual(entetes.map(m => +m[1]), numeros);
  assert.deepEqual(entetes.filter(m => m[2].includes('losange')).map(m => +m[1]), [5, 8]);
  assert.deepEqual(entetes.filter(m => m[2].includes('Hors phase')).map(m => +m[1]), [1, 2, 19]);
});

test('grille HTML avec en-têtes sur les deux axes et les 80 cases attendues', () => {
  assert.equal(lignes.length, 10);
  assert.deepEqual(lignes.map(m => [...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map(td => td[1])), matrice);
  assert.deepEqual(couches.at(-1).validations, []);
  assert.equal(couches.at(-1).auteur.numero, 19);
  assert.doesNotMatch(grille, /<td[^>]*style=[^>]+>dépose/);
  assert.deepEqual(new Set(couches.flatMap(f => Object.values(f.cases))), new Set(mots.slice(1)));
});

test('chaque intervention touche et annonce exactement les feuilles de sa colonne', () => {
  for (const [j, c] of colonnes.entries()) {
    const concernees = couches.filter((_, i) => matrice[i][j]);
    assert.deepEqual(c.feuilles.map(f => f.id), concernees.map(f => f.id));
    for (const f of couches) {
      assert.equal(f.interventions.includes(c), concernees.includes(f));
      assert.equal(c.annonce.includes(f.nom), concernees.includes(f));
      if (concernees.includes(f)) {
        assert.ok(c.annonce.includes(`Étape ${c.numero}, ${c.role.libelle}, ${f.cases[c.numero]} : `));
      }
    }
  }
  assert.deepEqual(couches.filter(f => f.ajustement).map(f => f.id), ['f2', 'f4']);
  assert.deepEqual(couches.map(f => f.validations.length), [1,1,2,2,2,1,1,1,1,0]);
});

test('seules les colonnes du rôle choisi sont signalées', () => {
  for (const role of new Set([...roles, null, 'absent'])) {
    assert.deepEqual(colonnesTableau(role).filter(c => c.suivi).map(c => c.numero),
      numeros.filter((_,i) => roles[i] === role));
  }
});

test('textes du scénario, rappels et accessibilité de la pile', () => {
  assert.deepEqual([TEXTES_MOD.ferme, colonnes[3].rappel, colonnes[6].rappel, TEXTES_MOD.titre, TEXTES_MOD.chapeau], [
    "Un seul fichier dans le dossier MOD : feuilles 0 et 1 renseignées, toutes les autres préparamétrées mais vierges.",
    "Étape 5 : validation métier des feuilles 2, 3 et 4.",
    "Étape 8 : toutes les feuilles sauf la 6.",
    "Le tableau de modularisation, feuille par feuille",
    "Un seul fichier dans le dossier MOD : voici, dans l'ordre, les étapes qui complètent ou valident ses feuilles."
  ]);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /aria-labelledby="mod-titre-svg mod-desc-svg">\s*<title id="mod-titre-svg">.*?<desc id="mod-desc-svg">/s);
});

test('la liste précédente et son animation sont retirées', () => {
  for (const nom of ['vues/schema-concevoir', 'animations/phase-schemas']) {
    assert.doesNotMatch(readFileSync(new URL(`../js/${nom}.js`, import.meta.url), 'utf8'),
      /FEUILLES_TABLEAU|data-schema-feuille/);
  }
});

test('les changements cumulés de la pile correspondent exactement à chaque colonne', () => {
  assert.deepEqual(couches.filter(f => etatCouche(f, 0).remplie).map(f => f.id), ['f0', 'f1']);
  for (const [i, feuille] of couches.entries()) {
    let precedent = etatCouche(feuille, 0);
    for (const [j, colonne] of colonnes.entries()) {
      const etat = etatCouche(feuille, colonne.rang);
      if (!matrice[i][j]) assert.deepEqual(etat, precedent);
      else assert.notDeepEqual(etat, precedent);
      if (feuille.id === 'f6') assert.equal(etat.remplie, colonne.numero === 19);
      assert.deepEqual(etat.validations, precedent.validations.concat(
        matrice[i][j].includes('valide') ? [colonne.numero] : []));
      precedent = etat;
    }
  }
});
