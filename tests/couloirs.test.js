/** Données, ordre, accessibilité et textes des couloirs de rôles. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ROLES } from '../donnees/processus.js';
import { TEXTES_COULOIRS as t, TITRES_COURTS } from '../donnees/couloirs.js';
import { construireCouloirs } from '../js/logique/couloirs.js';
import { ficheCouloir, rendreCouloirs } from '../js/vues/couloirs.js';
import { ratioDeContraste, extraireCouleursVariablesCss } from '../js/logique/contraste.js';
import { readFileSync } from 'node:fs';

const { roles, relais } = construireCouloirs();
const html = rendreCouloirs();
const texte = e => ficheCouloir(e).replace(/<[^>]*>/g, '').replace(/\s+/g,' ');

test('neuf couloirs dans l’ordre officiel, avec des noms contrastés', () => {
  const palette = extraireCouleursVariablesCss(readFileSync('css/variables.css','utf8'));
  assert.equal(roles.length, 9);
  assert.deepEqual([...html.matchAll(/data-ligne="([^"]+)"/g)].map(m => m[1]), ROLES.map(r => r.id));
  for (const role of roles) assert.ok(ratioDeContraste(role.couleur, palette['--couleur-encre']) >= 4.5);
});

test('vingt relais vers l’avant et remise au commanditaire', () => {
  assert.equal(relais.length, 20);
  const memes = [];
  for (const [i,e] of relais.entries()) {
    assert.equal(e.numero, i+1);
    assert.equal(e.suivant, i < 19 ? i+2 : null);
    if (e.suivant && e.porteurs.some(r => relais[i+1].porteurs.includes(r))) memes.push(e.numero);
    assert.ok(texte(e).includes(e.livrable));
    assert.ok(texte(e).includes(e.critereSortie));
  }
  assert.deepEqual(memes, [2,8]);
  assert.deepEqual(relais.at(-1).cibles, ['commanditaire']);
  assert.ok(texte(relais.at(-1)).includes(t.fin));
});

test('les deux surfaces de la publication ont les mêmes lignes que les deux porteurs', () => {
  assert.deepEqual(relais[16].porteurs.map(r => r.id), ['controleur','lms']);
  assert.match(texte(relais[16]), /Tenu par : Contrôleur qualité pédagogique, Gestionnaire LMS/);
  const bloc = html.split('data-bloc="17"')[1].split('data-bloc="18"')[0];
  const hauteurs = [...bloc.matchAll(/data-hauteur="(\d+)"/g)].map(m => m[1]);
  assert.deepEqual(hauteurs, ['controleur','lms'].map(id =>
    html.split(`data-ligne="${id}"`)[1].match(/translate\(0 (\d+)\)/)[1]));
});

test('les deux envois à l’équipe projet concernent les neuf rôles', () => {
  for (const e of relais.slice(1,3)) {
    assert.deepEqual(e.cibles, ROLES.map(r => r.id));
    assert.equal(e.passe, 'Équipe projet (au complet)');
  }
  assert.deepEqual(relais[7].cibles, ['ingenieur','equipe']);
});

test('intitulés du kit et textes des temps conformes', () => {
  assert.deepEqual([...TITRES_COURTS,t.route,t.couloirs,t.ordre,t.controle,t.ingenierie,t.fin,t.sansRole], [
    "Décision d'ouverture",
    "Préparation des travaux",
    "Lancement",
    "Ingénierie de modularisation",
    "Validation métier",
    "Ingénierie pédagogique",
    "Finalisation",
    "Validation qualité et conformité réglementaire",
    "Commande de recensement",
    "Transmission des ressources",
    "Validation des ressources existantes",
    "Commande de production",
    "Conception (phase 1)",
    "Publication en bac à sable",
    "Relecture et recettage",
    "Ajustement (phase 2)",
    "Publication définitive",
    "Clôture de l'ingénierie",
    "Administration du parcours",
    "Validation de l'import",
    "Cinq phases, vingt étapes, six postes de contrôle.",
    "Chaque étape a un porteur, un livrable et un destinataire fixés par le processus ; le critère de sortie rend le passage de relais vérifiable.",
    "Les couloirs suivent l'ordre où chaque rôle entre dans le processus ; cet ordre ne dit pas qui est au-dessus de qui.",
    "Poste de contrôle : le valideur répond par écrit dans la grille de qualité : validé, validé avec réserves (réserves listées) ou refusé (motif et délai de reprise).",
    "Valide la finalisation de la phase Ingénierie.",
    "Le processus s'arrête à l'étape 20.",
    "Choisissez votre rôle plus haut pour voir votre couloir."
  ]);
});

test('six losanges et message spécifique à la clôture', () => {
  const controles = [5,8,11,15,18,20];
  assert.deepEqual(relais.filter(e => e.controle).map(e => e.numero), controles);
  assert.equal(html.match(/class="couloir-controle"/g).length, 6);
  for (const n of controles) {
    const message = texte(relais[n-1]);
    assert.ok(message.includes(n === 18 ? t.ingenierie : t.controle));
    assert.equal(message.includes(t.controle), n !== 18);
  }
});

test('section sans hiérarchie, vingt détails mobiles et une seule annonce', () => {
  assert.doesNotMatch(html, /RACI|au-dessus de vous/i);
  assert.match(html, /aria-labelledby="titre-plan description-plan"/);
  assert.equal(html.match(/<details>/g).length, 20);
  assert.equal(html.match(/aria-live="polite"/g).length, 1);
  assert.equal(html.match(/data-commande=/g).length, 4);
});
