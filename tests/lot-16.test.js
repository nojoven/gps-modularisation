/** Vérifie la ponctuation des annonces et la correction du commentaire de contraste. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { colonnesTableau } from '../js/logique/tableau-modularisation.js';
import { FEUILLES_MOD } from '../donnees/tableau-modularisation.js';

test('chaque action est annoncée sous la forme « Étape N, rôle, action : feuilles. »', () => {
  const actions = [
    ['remplit'], ['dépose', 'dépose vierge'], ['remplit'], ['ajuste et valide'],
    ['remplit'], ['réajuste'], ['valide'], ['complète']
  ];
  const colonnes = colonnesTableau();
  assert.equal(colonnes.length, actions.length);
  for (const [i, { numero, role, annonce }] of colonnes.entries()) {
    const phrases = actions[i].map(action => {
      const noms = FEUILLES_MOD.filter(f => f.cases[numero] === action).map(f => f.nom);
      return `Étape ${numero}, ${role.libelle}, ${action} : ${noms.join(', ')}.`;
    });
    assert.doesNotMatch(annonce, /[—–]/);
    assert.equal(annonce, phrases.join(' '));
  }
});

test('le test de contraste ne cite plus l’ancien SVG de l’accueil', () => {
  const source = readFileSync(new URL('./contraste.test.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /accueil-briques|Briques/);
});
