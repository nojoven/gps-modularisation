/**
 * Tests unitaires de `js/logique/contraste.js` et vérification WCAG AA
 * de toutes les couleurs de texte déclarées dans `css/variables.css`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
  hexVersRgb,
  luminanceRelative,
  ratioDeContraste,
  respecteAA,
  extraireCouleursVariablesCss
} from '../js/logique/contraste.js';

const dossierCourant = dirname(fileURLToPath(import.meta.url));
const cheminVariables = join(dossierCourant, '..', 'css', 'variables.css');

test('hexVersRgb convertit #RGB et #RRGGBB et rejette les valeurs invalides', () => {
  assert.deepEqual(hexVersRgb('#000'), { r: 0, g: 0, b: 0 });
  assert.deepEqual(hexVersRgb('#FFF'), { r: 255, g: 255, b: 255 });
  assert.deepEqual(hexVersRgb('#4F46E5'), { r: 79, g: 70, b: 229 });
  assert.throws(() => hexVersRgb('rouge'), RangeError);
  assert.throws(() => hexVersRgb('#12345'), RangeError);
  assert.throws(() => hexVersRgb(null), RangeError);
});

test('luminanceRelative et ratioDeContraste correspondent aux valeurs WCAG 2.1', () => {
  assert.equal(luminanceRelative('#000000'), 0);
  assert.equal(luminanceRelative('#FFFFFF'), 1);
  assert.equal(ratioDeContraste('#000000', '#FFFFFF'), 21);
  assert.equal(ratioDeContraste('#FFFFFF', '#FFFFFF'), 1);
  // Orange picto (#F17127) sur blanc est sous 4,5:1 (2,94:1) : jamais pour du texte
  assert.equal(respecteAA('#F17127', '#FFFFFF'), false);
  // Orange texte (#B4500F) sur blanc dépasse 4,5:1 (5,13:1)
  assert.equal(respecteAA('#B4500F', '#FFFFFF'), true);
});

test('toutes les couleurs de texte de css/variables.css atteignent au moins 4,5:1 (WCAG AA)', () => {
  const contenu = readFileSync(cheminVariables, 'utf8');
  const vars = extraireCouleursVariablesCss(contenu);

  const couplesTexteFond = [
    ['--couleur-encre', '--couleur-fond-page'],
    ['--couleur-encre', '--couleur-surface'],
    ['--couleur-encre', '--couleur-surface-teintee'],
    ['--couleur-encre', '--couleur-indigo-survol'],
    ['--couleur-texte-secondaire', '--couleur-fond-page'],
    ['--couleur-texte-secondaire', '--couleur-surface'],
    ['--couleur-texte-secondaire', '--couleur-surface-teintee'],
    ['--couleur-indigo', '--couleur-surface'],
    ['--couleur-indigo', '--couleur-fond-page'],
    ['--couleur-indigo-fonce', '--couleur-indigo-survol'],
    ['--couleur-indigo-fonce', '--couleur-surface'],
    ['--couleur-surface', '--couleur-indigo'],
    ['--couleur-surface', '--couleur-indigo-fonce'],
    ['--couleur-orange-texte', '--couleur-surface'],
    ['--couleur-orange-texte', '--couleur-orange-fond'],
    ['--couleur-succes-texte', '--couleur-succes-fond'],
    ['--couleur-succes-texte', '--couleur-surface'],
    ['--couleur-erreur-texte', '--couleur-erreur-fond'],
    ['--couleur-erreur-texte', '--couleur-surface'],
    // Texte des 5 teintes de phase sur leur fond clair, sur blanc, sur fond de page, et blanc sur teinte foncée
    ['--phase-1-texte', '--phase-1-fond'],
    ['--phase-1-texte', '--couleur-surface'],
    ['--phase-1-texte', '--couleur-fond-page'],
    ['--couleur-surface', '--phase-1-texte'],
    ['--phase-2-texte', '--phase-2-fond'],
    ['--phase-2-texte', '--couleur-surface'],
    ['--phase-2-texte', '--couleur-fond-page'],
    ['--couleur-surface', '--phase-2-texte'],
    ['--phase-3-texte', '--phase-3-fond'],
    ['--phase-3-texte', '--couleur-surface'],
    ['--phase-3-texte', '--couleur-fond-page'],
    ['--couleur-surface', '--phase-3-texte'],
    ['--phase-4-texte', '--phase-4-fond'],
    ['--phase-4-texte', '--couleur-surface'],
    ['--phase-4-texte', '--couleur-fond-page'],
    ['--couleur-surface', '--phase-4-texte'],
    ['--phase-5-texte', '--phase-5-fond'],
    ['--phase-5-texte', '--couleur-surface'],
    ['--phase-5-texte', '--couleur-fond-page'],
    ['--couleur-surface', '--phase-5-texte'],
    // Section sombre : texte principal, secondaire, étiquettes et liens clairs sur fond sombre
    ['--couleur-texte-sur-sombre', '--couleur-fond-sombre'],
    ['--couleur-texte-secondaire-sombre', '--couleur-fond-sombre'],
    ['--couleur-lien-sur-sombre', '--couleur-fond-sombre'],
    ['--couleur-texte-sur-sombre', '--couleur-surface-sombre'],
    ['--couleur-lien-sur-sombre', '--couleur-surface-sombre'],
    ['--couleur-texte-secondaire-sombre', '--couleur-surface-sombre'],
    ['--couleur-surface', '--couleur-encre'],
    // Texte encre sur chacun des 9 fonds de rôles du logigramme
    ['--couleur-encre', '--role-commanditaire'],
    ['--couleur-encre', '--role-pilote'],
    ['--couleur-encre', '--role-ingenieur'],
    ['--couleur-encre', '--role-expert'],
    ['--couleur-encre', '--role-equipe'],
    ['--couleur-encre', '--role-controleur'],
    ['--couleur-encre', '--role-concepteur'],
    ['--couleur-encre', '--role-lms'],
    ['--couleur-encre', '--role-admin']
  ];

  for (const [varTexte, varFond] of couplesTexteFond) {
    assert.ok(vars[varTexte], `Variable CSS manquante : ${varTexte}`);
    assert.ok(vars[varFond], `Variable CSS manquante : ${varFond}`);
    const ratio = ratioDeContraste(vars[varTexte], vars[varFond]);
    assert.ok(
      ratio >= 4.5,
      `Contraste insuffisant pour ${varTexte} (${vars[varTexte]}) sur ${varFond} (${vars[varFond]}) : ${ratio}:1 (< 4,5:1)`
    );
  }
});

test('le texte courant et le texte secondaire (#4E4E60) atteignent 7:1 (WCAG AAA) sur les fonds clairs', () => {
  const contenu = readFileSync(cheminVariables, 'utf8');
  const vars = extraireCouleursVariablesCss(contenu);

  assert.equal(vars['--couleur-texte-secondaire']?.toUpperCase(), '#4E4E60');

  const couplesAAA = [
    ['--couleur-encre', '--couleur-surface'],
    ['--couleur-encre', '--couleur-fond-page'],
    ['--couleur-encre', '--couleur-surface-teintee'],
    ['--couleur-texte-secondaire', '--couleur-surface'],
    ['--couleur-texte-secondaire', '--couleur-fond-page'],
    ['--couleur-texte-secondaire', '--couleur-surface-teintee'],
    ['--couleur-texte-sur-sombre', '--couleur-fond-sombre'],
    ['--couleur-texte-secondaire-sombre', '--couleur-fond-sombre'],
    ['--couleur-lien-sur-sombre', '--couleur-fond-sombre'],
    ['--couleur-texte-sur-sombre', '--couleur-surface-sombre'],
    ['--couleur-surface', '--couleur-indigo-fonce'],
    ['--couleur-indigo-fonce', '--couleur-surface']
  ];

  for (const [varTexte, varFond] of couplesAAA) {
    const ratio = ratioDeContraste(vars[varTexte], vars[varFond]);
    assert.ok(
      ratio >= 7,
      `Contraste texte courant insuffisant pour ${varTexte} (${vars[varTexte]}) sur ${varFond} (${vars[varFond]}) : ${ratio}:1 (< 7:1)`
    );
  }
});

test('les deux sections sombres respectent 7:1 (textes courants et schémas), 4,5:1 (surtitres/étiquettes) et 3:1 (filets)', () => {
  const contenu = readFileSync(cheminVariables, 'utf8');
  const vars = extraireCouleursVariablesCss(contenu);

  const textesCourants7 = [
    // Bloc sombre autonome de l'accueil (#pourquoi-innopia-cap)
    [vars['--couleur-texte-sur-sombre'], vars['--couleur-fond-sombre'], 'Titre Pourquoi INNOPIA (sombre)'],
    [vars['--couleur-texte-secondaire-sombre'], vars['--couleur-fond-sombre'], 'CONSTAT sur fond sombre'],
    [vars['--couleur-texte-sur-sombre'], vars['--couleur-surface-sombre'], 'Citations Raison d être et Ambition'],
    ['#C9C9DF', '#23233A', 'SVG IA → Humain : libellé OUTIL IA'],
    ['#F8F8FC', '#23233A', 'SVG IA → Humain : Prépare une proposition'],
    ['#FFFFFF', '#1E1E34', 'SVG IA → Humain : Décide'],
    ['#C9C9DF', '#1E1E34', 'SVG IA → Humain : Valide · Modifie · Refuse'],
    // Section sombre « Ce qui change pour vous » (modularisation.html)
    [vars['--couleur-texte-sur-sombre'], vars['--couleur-fond-sombre'], 'Titre h2 Ce qui change'],
    [vars['--couleur-texte-sur-sombre'], vars['--couleur-surface-sombre'], 'Texte geste avant et paragraphe RNCP'],
    ['#F8F8FC', '#23233A', 'Texte geste après (sombre)'],
    ['#F8F8FC', '#2E2E4A', 'Puce verbe avant (sombre)'],
    ['#FFFFFF', '#23233A', 'Puce verbe après et flèche (sombre)'],
    // Schéma SVG découpage RNCP (#ce-qui-change)
    ['#F8F8FC', '#23233A', 'SVG RNCP : Formation'],
    ['#C9C9DF', '#23233A', 'SVG RNCP : Référentiel de certification (RNCP)'],
    ['#F8F8FC', '#23233A', 'SVG RNCP : Blocs'],
    ['#F8F8FC', '#1E1E34', 'SVG RNCP : Modules'],
    ['#F8F8FC', '#1E1E34', 'SVG RNCP : attributs du module'],
    // Entrée sombre de vue-ensemble.html
    ['#F8F8FC', '#23233A', 'Entrée Vue d ensemble : liens et chiffres phases SVG'],
    ['#C9C9DF', '#23233A', 'Entrée Vue d ensemble : numéros losanges SVG']
  ];

  for (const [texte, fond, libelle] of textesCourants7) {
    const ratio = ratioDeContraste(texte, fond);
    assert.ok(
      ratio >= 7,
      `Contraste insuffisant pour ${libelle} (${texte} sur ${fond}) : ${ratio}:1 (< 7:1)`
    );
  }

  const surtitresEtiquettes45 = [
    [vars['--couleur-lien-sur-sombre'], vars['--couleur-fond-sombre'], 'Surtitres sections sombres'],
    [vars['--couleur-lien-sur-sombre'], vars['--couleur-surface-sombre'], 'Étiquette Raison d être (sombre)'],
    [vars['--couleur-texte-secondaire-sombre'], vars['--couleur-surface-sombre'], 'Étiquette Ambition (sombre)'],
    [vars['--couleur-texte-secondaire-sombre'], vars['--couleur-surface-sombre'], 'Étiquette geste avant (sombre)'],
    [vars['--couleur-lien-sur-sombre'], '#23233A', 'Étiquette geste après (sombre)']
  ];

  for (const [texte, fond, libelle] of surtitresEtiquettes45) {
    const ratio = ratioDeContraste(texte, fond);
    assert.ok(
      ratio >= 4.5,
      `Contraste insuffisant pour ${libelle} (${texte} sur ${fond}) : ${ratio}:1 (< 4,5:1)`
    );
  }

  const filets3 = [
    [vars['--couleur-indigo-sur-sombre'], vars['--couleur-surface-sombre'], 'Filet indigo sur carte sombre'],
    [vars['--couleur-indigo-sur-sombre'], vars['--couleur-fond-sombre'], 'Filet indigo sur fond sombre'],
    [vars['--couleur-texte-secondaire-sombre'], vars['--couleur-surface-sombre'], 'Filet Ambition sur carte sombre'],
    [vars['--couleur-texte-secondaire-sombre'], vars['--couleur-fond-sombre'], 'Filet Ambition sur fond sombre']
  ];

  for (const [filet, fond, libelle] of filets3) {
    const ratio = ratioDeContraste(filet, fond);
    assert.ok(
      ratio >= 3,
      `Contraste insuffisant pour ${libelle} (${filet} sur ${fond}) : ${ratio}:1 (< 3:1)`
    );
  }
});

test('toutes les couleurs de texte des SVG clairs (briques et exemple concret) atteignent 4,5:1 (WCAG AA)', () => {
  const couplesSvgClairs = [
    // Contraste des titres, du programme unique, des lettres A à F et de la certification sur leurs fonds.
    ['#4E4E60', '#F8F8FC', 'SVG briques titres et briques pointillées'],
    ['#191929', '#EDEFF5', 'SVG briques programme unique'],
    ['#4E4E60', '#EDEFF5', 'SVG briques sous-texte programme'],
    ['#FFFFFF', '#191929', 'SVG brique A'],
    ['#FFFFFF', '#4E4E60', 'SVG brique B'],
    ['#FFFFFF', '#191929', 'SVG brique C'],
    ['#FFFFFF', '#4E4E60', 'SVG brique D'],
    ['#FFFFFF', '#191929', 'SVG brique E'],
    ['#FFFFFF', '#4E4E60', 'SVG brique F'],
    ['#155F34', '#F0FDF4', 'SVG briques même certification'],
    // SVG Exemple concret (schema-exemple.js sur phase-5-integrer.html)
    ['#4E4E60', '#F8F8FC', 'SVG exemple titres et bloc acquis'],
    ['#4E4E60', '#FFFFFF', 'SVG exemple sur-titres sur fond blanc'],
    ['#191929', '#EDEFF5', 'SVG exemple niveau Bloc'],
    ['#191929', '#EDEFF5', 'SVG exemple niveau Module'],
    ['#191929', '#EDEFF5', 'SVG exemple niveau Objectif'],
    ['#4E4E60', '#EDEFF5', 'SVG exemple niveau Activité'],
    ['#191929', '#FFFFFF', 'SVG exemple Bloc B'],
    ['#191929', '#FFFFFF', 'SVG exemple Bloc C'],
    // SVG et états de modularisation.html (étapes 4 et 5 : parcours adapté & Votre mission)
    ['#191929', '#EDEFF5', 'SVG parcours & Carte formation : Formation / Bloc 1 / état à suivre'],
    ['#155F34', '#F0FDF4', 'SVG parcours & Carte parcours : Certification / état acquis constaté'],
    ['#4E4E60', '#EDEFF5', 'Animation parcours : état à renforcer'],
    ['#4E4E60', '#F1F1FA', 'Animation parcours : état non suivi (fond clair)'],
    ['#4E4E60', '#E6E7F2', 'Animation parcours : état non suivi (bande hachurée)'],
    ['#191929', '#EDEFF5', 'SVG Carte de formation : Bloc 2'],
    ['#191929', '#FFFFFF', 'SVG Carte de formation : Modules M1 à M6'],
    ['#B4500F', '#FEF8F4', 'Fiche de route : règle poste de contrôle']
  ];

  for (const [texte, fond, libelle] of couplesSvgClairs) {
    const ratio = ratioDeContraste(texte, fond);
    assert.ok(
      ratio >= 4.5,
      `Contraste insuffisant pour ${libelle} (${texte} sur ${fond}) : ${ratio}:1 (< 4,5:1)`
    );
  }

  const couplesExempleConcret7 = [
    ['#4E4E60', '#F8F8FC', 'SVG exemple concret : Bloc A déjà acquis'],
    ['#4E4E60', '#FFFFFF', 'SVG exemple concret : sur-titres sur fond blanc'],
    ['#191929', '#EDEFF5', 'SVG exemple concret : libellé Module'],
    ['#191929', '#FFFFFF', 'SVG exemple concret : Bloc C À travailler']
  ];

  for (const [texte, fond, libelle] of couplesExempleConcret7) {
    const ratio = ratioDeContraste(texte, fond);
    assert.ok(
      ratio >= 7,
      `Contraste insuffisant pour ${libelle} (${texte} sur ${fond}) : ${ratio}:1 (< 7:1)`
    );
  }
});

test('système commun, textes clairs et sombres, traits, cadres et commandes', () => {
  const v = extraireCouleursVariablesCss(readFileSync(cheminVariables, 'utf8'));
  const blanc = v['--couleur-surface'];
  const teinte = v['--couleur-surface-teintee'];
  const encre = v['--couleur-encre'];
  const orange = v['--couleur-orange-texte'];
  const bord = v['--couleur-bordure-forte'];
  assert.equal(orange, '#B4500F');
  assert.equal(teinte, '#EDEFF5');
  assert.equal(bord, '#7A7A94');
  const paires = [
    [orange, blanc, 4.5],
    [orange, v['--couleur-orange-fond'], 4.5],
    [blanc, v['--couleur-indigo'], 4.5],
    [bord, blanc, 3],
    [bord, teinte, 3],
    [v['--couleur-texte-secondaire'], teinte, 7],
    [v['--couleur-texte-secondaire-sombre'], v['--couleur-surface-sombre'], 7],
    [v['--couleur-texte-sur-sombre'], encre, 7],
    [v['--couleur-succes-texte'], v['--couleur-succes-fond'], 4.5]
  ];
  for (let i = 1; i <= 5; i++) {
    const trait = v[`--phase-${i}`];
    const texte = v[`--phase-${i}-texte`];
    paires.push([texte, blanc, 4.5], [texte, teinte, 4.5], [texte, v[`--phase-${i}-fond`], 4.5]);
    paires.push([trait, blanc, 3], [v[`--phase-${i}-sur-sombre`], encre, 8]);
  }
  for (const [nom, trait] of Object.entries(v)) {
    if (!nom.startsWith('--role-') || !nom.endsWith('-trait')) continue;
    const fond = v[nom.slice(0, -6)];
    paires.push([trait, blanc, 3], [trait, fond, 3], [encre, fond, 4.5]);
  }
  for (const [texte, fond, seuil] of paires) {
    assert.ok(ratioDeContraste(texte, fond) >= seuil, `${texte} sur ${fond}, minimum ${seuil}`);
  }
});
