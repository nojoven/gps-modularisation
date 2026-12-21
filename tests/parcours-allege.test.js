/** Ordre de lecture, fonds, kit et accès aux étapes du parcours. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PIECES_DU_KIT, MAILS } from '../donnees/kit.js';
import { VIDEOS } from '../donnees/medias.js';
import { BANDES_DESSINEES } from '../donnees/bandes-dessinees.js';
import { PHASES } from '../donnees/processus.js';
import { rendreKitPhase } from '../js/vues/carrousel-kit.js';
import { construireStructurePagePhase } from '../js/vues/phase-structure.js';
import { monterSuiteIntegrer } from '../js/vues/schema-integrer.js';
import { monterEntreeModularisation } from '../js/vues/modularisation-sections.js';

function sectionsDeLaPage(phase, avecVideo) {
  const integrer = phase.id === 'integrer';
  let html = construireStructurePagePhase({
    phase,
    chapeau: 'Présentation',
    principeARetenir: { titre: 'Principe', texte: 'Rappel' },
    aSectionSpecifique: true,
    titreSectionSpecifique: 'Explication',
    surtitreSectionSpecifique: phase.nom,
    aExempleConcret: integrer,
    aSuiteFin: integrer,
    video: { ...VIDEOS[phase.id], src: avecVideo ? 'medias/test.mp4' : null }
  });
  // Comme dans le gabarit, inclure le véritable fond de la section « Et ensuite ? ».
  if (integrer) {
    const hote = {};
    monterSuiteIntegrer(hote);
    html = html.replace('<div id="hote-suite-fin"></div>', hote.innerHTML);
  }
  assert.ok(html.includes(`les étapes ${phase.etapes[0]} à ${phase.etapes.at(-1)}.`));
  return [...html.matchAll(/<section\b[^>]*>/g)].map(([balise]) => ({
    id: balise.match(/\bid="([^"]+)"/)?.[1] ?? (balise.includes('section-entree-phase') ? 'entree' : 'navigation'),
    fond: balise.match(/\b(phase-fond-\d+|section-fond-(?:page|teinte|blanc)|section-sombre)\b/)?.[1]
  }));
}

for (const phase of PHASES) {
  const integrer = phase.id === 'integrer';
  for (const avecVideo of [false, true]) {
    test(`${phase.nom} — ordre et alternance des fonds ${avecVideo ? 'avec' : 'sans'} vidéo`, () => {
      const sections = sectionsDeLaPage(phase, avecVideo);
      assert.deepEqual(sections.map(s => s.id), [
        'entree', ...(avecVideo ? ['video-phase'] : []),
        'logigramme-phase', 'etapes-phase', 'section-specifique-phase',
        ...(integrer ? ['exemple-concret'] : []),
        'principe-a-retenir', 'pieces-du-kit',
        ...(BANDES_DESSINEES[phase.id] ? ['bande-dessinee'] : []),
        'quiz-phase',
        ...(integrer ? ['deploiement-commercial'] : []), 'navigation'
      ]);
      for (const [index, section] of sections.entries()) {
        assert.ok(section.fond, section.id);
        assert.equal(section.fond === 'section-sombre', section.id === 'principe-a-retenir');
        if (index) assert.notEqual(section.fond, sections[index - 1].fond, section.id);
      }
    });
  }
}

test('Les pièces du kit figurent une fois par phase, hors des diapositives de mails', () => {
  const sections = {
    cadrer: [2, 3, 4, 5, 7, 8, '9 à 11'],
    concevoir: [5, 6, '9 à 11'],
    identifier: [5, 6, 8, '9 à 11'],
    produire: [5, 6, 8, '9 à 11'],
    integrer: [5, 6, 8, '9 à 11']
  };
  const ids = [];
  for (const phase of PHASES) {
    const html = rendreKitPhase(phase.id);
    assert.ok(html.includes('Dans le kit de lancement, pour cette phase'));
    const liste = html.match(/<ul class="kit-pieces"[^>]*>([\s\S]*?)<\/ul>/)[1];
    const lignes = [...liste.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => m[1]);
    const pieces = PIECES_DU_KIT.filter(p => sections[phase.id].includes(p.section));
    assert.equal(lignes.length, pieces.length);
    for (const [index, piece] of pieces.entries()) {
      for (const champ of [piece.piece, `§ ${piece.section}`, piece.utilisateur, piece.etapes]) {
        assert.ok(lignes[index].includes(champ), `${phase.nom} — ${champ}`);
      }
    }
    const mails = MAILS.filter(mail => mail.etapes.some(n => phase.etapes.includes(n)));
    const boutons = [...html.matchAll(/data-copier-mail="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(boutons, mails.map(m => m.id));
    assert.equal(html.includes('kit-carrousel'), mails.length > 0);
    assert.equal(html.match(/class="splide__slide"/g)?.length ?? 0, mails.length);
    ids.push(...boutons);
  }
  assert.deepEqual(ids, ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9']);
});

test('Les actions principales conduisent à La modularisation puis à la route et aux rôles', () => {
  const accueil = readFileSync('index.html', 'utf8');
  assert.match(accueil, /class="bouton bouton-principal" href="modularisation\.html">\s*Commencer l'itinéraire/);
  assert.match(accueil, /href="modularisation\.html#route-et-role">\s*Trouver mon rôle/);
  const entree = {};
  monterEntreeModularisation(entree);
  assert.match(entree.innerHTML, /class="bouton bouton-principal" href="#route-et-role"/);
});
