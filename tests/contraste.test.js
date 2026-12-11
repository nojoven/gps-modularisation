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
