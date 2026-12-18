/** Fins de ligne des bibliothèques, porteurs de la publication, vidéos locales et consignes. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ROLES } from '../donnees/processus.js';
import { monterSchemaProduire } from '../js/vues/schema-produire.js';
import { rendreVideo } from '../js/vues/video.js';

const lire = chemin => readFileSync(chemin, 'utf8');

test('Git préserve les octets de toutes les bibliothèques locales', () => {
  assert.equal(lire('.gitattributes').trim(), 'vendor/** -text');
});

test('la tuile de sortie de l’étape 17 affiche les deux porteurs avec leur couleur', () => {
  const hote = {};
  monterSchemaProduire(hote);
  const tuile = hote.innerHTML.match(/<div class="boucle-noeud est-sortie"[^>]*>[\s\S]*?<\/div>/)?.[0];
  assert.ok(tuile);
  assert.match(tuile, /Étape 17 · Sortie/);
  assert.doesNotMatch(tuile, /--couleur-case-role/);
  const badges = [...tuile.matchAll(/<span class="badge-role" style="background-color: (#[\da-f]+);">\s*([^<]+?)\s*<\/span>/gi)];
  assert.deepEqual(badges.map(([, couleur, nom]) => [couleur, nom]),
    ['controleur', 'lms'].map(id => {
      const role = ROLES.find(r => r.id === id);
      return [role.couleur, role.libelle];
    }));
});

test('le lecteur est réservé aux MP4 locaux avec transcription et piste VTT locale', () => {
  assert.doesNotMatch(lire('js/vues/video.js'), /iframe|embed/i);
  const video = {
    type: 'mp4', src: 'medias/phase.mp4', sousTitres: 'medias/phase.vtt',
    transcription: 'Texte <transcrit>'
  };
  const html = rendreVideo(video);
  assert.match(html, /<video controls preload="none"/);
  assert.match(html, /<track [^>]*src="medias\/phase\.vtt"/);
  assert.match(html, /Texte &lt;transcrit&gt;/);
  for (const chemin of ['https://exemple.invalid/', '//exemple.invalid/', '/', '../', '%2e%2e/', '\\\\']) {
    assert.equal(rendreVideo({ ...video, src: chemin + 'phase.mp4' }), '');
    assert.equal(rendreVideo({ ...video, sousTitres: chemin + 'phase.vtt' }), '');
    assert.doesNotMatch(rendreVideo({ ...video, affiche: chemin + 'phase.png' }), /poster=/);
  }
  for (const anomalie of [{ type: 'embed' }, { src: 'film.webm' }, { sousTitres: 'texte.srt' }, { transcription: ' ' }]) {
    assert.equal(rendreVideo({ ...video, ...anomalie }), '');
  }
});

test('les consignes de travail et de création des vidéos ont abandonné les anciens termes', () => {
  for (const fichier of ['AGENTS.md', 'NOTEBOOKLM.md', 'PROMPTS.md']) {
    assert.doesNotMatch(lire(fichier), /\bbriques?\b|YouTube/i, fichier);
  }
});

test('le guide décrit la méthode de travail et les performances', () => {
  const guide = lire('AGENTS.md');
  assert.match(guide, /^## 12\. Méthode de travail$/m);
  assert.match(guide, /^## 14\. Performances$/m);
});
