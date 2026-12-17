/** Vérifie la présence de la section vidéo selon la déclaration de chaque phase. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { VIDEOS } from '../donnees/medias.js?v=9.9';
import { PHASES } from '../donnees/processus.js';
import { construireStructurePagePhase } from '../js/vues/phase-structure.js';

const sansVideo = /video-phase|<video\b|<iframe\b|bientôt disponible|en un coup d['’]œil/i;

function rendre(phase, options = {}) {
  return construireStructurePagePhase({
    phase,
    chapeau: 'Présentation de la phase.',
    principeARetenir: { titre: 'Principe', texte: 'Texte du principe.' },
    ...options
  });
}

test('sans source, les huit pages ne prévoient aucun emplacement vidéo dans leur rendu', () => {
  const pages = readdirSync('.').filter(nom => nom.endsWith('.html'));
  assert.equal(pages.length, 8);
  for (const page of pages) assert.doesNotMatch(readFileSync(page, 'utf8'), sansVideo, page);
  for (const phase of PHASES) {
    // Les déclarations restent en place, y compris si certaines sont renseignées à l'avenir.
    assert.ok(VIDEOS[phase.id]);
    assert.doesNotMatch(rendre(phase, { video: { ...VIDEOS[phase.id], src: null } }), sansVideo);
    if (VIDEOS[phase.id].src === null) assert.doesNotMatch(rendre(phase), sansVideo);
  }
});

test('une vidéo locale apparaît entre les pièces du kit et le principe, avec sa transcription', () => {
  for (const phase of PHASES) {
    const html = rendre(phase, {
      video: {
        ...VIDEOS[phase.id],
        type: 'mp4',
        src: 'medias/exemple-test.mp4',
        sousTitres: 'medias/exemple-test.vtt',
        transcription: 'Transcription de test.'
      }
    });
    const sections = [...html.matchAll(/<section\s+id="([^"]+)"/g)].map(([, id]) => id);
    const kit = sections.indexOf('pieces-du-kit');
    assert.ok(kit >= 0);
    assert.deepEqual(sections.slice(kit, kit + 3), ['pieces-du-kit', 'video-phase', 'principe-a-retenir']);
    assert.match(html, /<section\s+id="video-phase"[\s\S]*?<video\b[\s\S]*?<source src="medias\/exemple-test\.mp4"[\s\S]*?<track[^>]+src="medias\/exemple-test\.vtt"[\s\S]*?Transcription de test\.[\s\S]*?<\/section>/);
  }
});
