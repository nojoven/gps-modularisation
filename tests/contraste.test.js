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
    // Section sombre : texte principal, secondaire et liens clairs sur fond sombre
    ['--couleur-texte-sur-sombre', '--couleur-fond-sombre'],
    ['--couleur-texte-secondaire-sombre', '--couleur-fond-sombre'],
    ['--couleur-lien-sur-sombre', '--couleur-fond-sombre'],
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

test('toutes les couleurs de texte de la section sombre « Ce qui change pour vous » et des SVG atteignent 4,5:1 (WCAG AA)', () => {
  const couplesHorsVariables = [
    // Section sombre #ce-qui-change (modularisation.html)
    ['#C7D2FE', '#191929', 'Sur-titre section sombre'],
    ['#F8F8FC', '#191929', 'Titre h2 section sombre'],
    ['#C9C9DF', '#23233A', 'Étiquette geste avant (sombre)'],
    ['#F8F8FC', '#23233A', 'Texte geste avant et modularisation (sombre)'],
    ['#C7D2FE', '#262547', 'Étiquette geste après (sombre)'],
    ['#F8F8FC', '#262547', 'Texte geste après (sombre)'],
    ['#F8F8FC', '#2E2E4A', 'Puce verbe avant (sombre)'],
    ['#FFFFFF', '#4F46E5', 'Puce verbe après et flèche (sombre)'],
    ['#C9C9DF', '#1E1E34', 'Étiquette modularisation avant (sombre)'],
    ['#F8F8FC', '#1E1E34', 'Texte modularisation avant (sombre)'],
    ['#C7D2FE', '#26254A', 'Étiquette processus commun (sombre)'],
    ['#F8F8FC', '#26254A', 'Texte processus commun (sombre)'],
    ['#86EFAC', '#18312A', 'Étiquette modularisation après (sombre)'],
    ['#F8F8FC', '#18312A', 'Texte modularisation après (sombre)'],
    // SVG Briques modulaires (accueil-briques.js)
    ['#4E4E60', '#F8F8FC', 'SVG briques titres et briques pointillées'],
    ['#191929', '#EFEFFE', 'SVG briques programme unique'],
    ['#4E4E60', '#EFEFFE', 'SVG briques sous-texte programme'],
    ['#FFFFFF', '#4F46E5', 'SVG brique A'],
    ['#FFFFFF', '#0F665E', 'SVG brique B'],
    ['#FFFFFF', '#075985', 'SVG brique C'],
    ['#FFFFFF', '#6B21A8', 'SVG brique D'],
    ['#FFFFFF', '#166534', 'SVG brique E'],
    ['#FFFFFF', '#3730A3', 'SVG brique F'],
    ['#166534', '#EDFDF3', 'SVG briques même certification'],
    // SVG Exemple concret (schema-exemple.js sur phase-5-integrer.html)
    ['#626274', '#F8F8FC', 'SVG exemple titres et bloc acquis'],
    ['#3730A3', '#EEF0FF', 'SVG exemple niveau Bloc'],
    ['#0F665E', '#EBFAF8', 'SVG exemple niveau Module'],
    ['#075985', '#EDF7FE', 'SVG exemple niveau Objectif'],
    ['#6B21A8', '#F6EEFE', 'SVG exemple niveau Activité'],
    ['#3730A3', '#FFFFFF', 'SVG exemple Bloc B'],
    ['#0F665E', '#FFFFFF', 'SVG exemple Bloc C']
  ];

  for (const [texte, fond, libelle] of couplesHorsVariables) {
    const ratio = ratioDeContraste(texte, fond);
    assert.ok(
      ratio >= 4.5,
      `Contraste insuffisant pour ${libelle} (${texte} sur ${fond}) : ${ratio}:1 (< 4,5:1)`
    );
  }
});
