/** Parcours des neuf rôles, y compris les phases sans intervention. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { listerRoles, resumerRole } from '../js/logique/roles.js';
import { phaseDeLEtape, phasesPrincipales, urlDeLaPhase } from '../js/logique/navigation.js';
import { calculerSuiviRole } from '../js/logique/suivi-role.js';
import { liensEtapes } from '../js/vues/suivi-role.js';

const parcours = {
  commanditaire: [1],
  pilote: [2, 3, 8, 9, 12, 18, 20],
  ingenieur: [4, 7],
  expert: [5],
  equipe: [6, 10, 15],
  controleur: [11, 17],
  concepteur: [13, 16],
  lms: [14, 17],
  admin: [19]
};
const bilan = 'vue-ensemble.html#logigramme-complet';

function url(numero) {
  return urlDeLaPhase(phaseDeLEtape(numero).id, numero);
}

for (const { id, libelle } of listerRoles()) {
  test(`${libelle} — toutes les étapes depuis Cadrer, puis Vue d'ensemble et retour`, () => {
    const resume = resumerRole(id);
    const numeros = parcours[id];
    let suivi = calculerSuiviRole(resume, 'cadrer');
    for (const [index, numero] of numeros.entries()) {
      assert.equal(suivi.suivante.url, url(numero));
      const cible = suivi.suivante;
      suivi = calculerSuiviRole(resume, cible.phaseId, cible.numero);
      assert.equal(suivi.courante, numero);
      assert.equal(suivi.precedente?.url, index ? url(numeros[index - 1]) : undefined);
      assert.match(liensEtapes(suivi, resume.role), new RegExp(`aria-current="step">Étape ${numero}</a>`));
    }
    assert.equal(suivi.suivante.url, bilan);
    const ensemble = calculerSuiviRole(resume, null);
    assert.deepEqual(ensemble.etapes.map(etape => etape.numero), numeros);
    assert.equal(ensemble.precedente.url, url(numeros.at(-1)));
    assert.equal(ensemble.suivante.url, url(numeros[0]));
  });
}

test('À l’entrée de chaque phase, liens locaux ou message et prochaine destination', () => {
  for (const [id, numeros] of Object.entries(parcours)) {
    const resume = resumerRole(id);
    for (const phase of phasesPrincipales()) {
      const suivi = calculerSuiviRole(resume, phase.id);
      const locales = numeros.filter(n => phase.etapes.includes(n));
      const prochaine = numeros.find(n => n >= phase.etapes[0]);
      const precedente = numeros.findLast(n => n < phase.etapes[0]);
      assert.equal(suivi.suivante.url, prochaine ? url(prochaine) : bilan);
      assert.equal(suivi.precedente?.url, precedente ? url(precedente) : undefined);
      const texte = liensEtapes(suivi, resume.role);
      if (locales.length) {
        const liens = [...texte.matchAll(/href="([^"]+)"/g)].map(resultat => resultat[1]);
        assert.deepEqual(liens, locales.map(url));
      } else {
        assert.equal(texte, `Le rôle ${resume.role.libelle} n'intervient pas dans cette phase.`);
      }
    }
  }
});

test('Sans rôle, aucune navigation. Une étape hors du rôle situe la lecture sans être marquée.', () => {
  assert.equal(calculerSuiviRole(null, 'cadrer'), null);
  assert.equal(calculerSuiviRole(null, null), null);
  const resume = resumerRole('lms');
  const suivi = calculerSuiviRole(resume, 'produire', 15);
  assert.equal(suivi.precedente.numero, 14);
  assert.equal(suivi.suivante.numero, 17);
  assert.doesNotMatch(liensEtapes(suivi, resume.role), /aria-current/);
});
