/**
 * Tests de la vidéo des postes de contrôle (page Cadrer) : fichiers locaux
 * présents et légers, lecteur sans téléchargement avant le clic,
 * transcription en paragraphes, vocabulaire du site.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import { VIDEO_POSTES_DE_CONTROLE as V6 } from '../donnees/medias.js';
import { rendreVideo } from '../js/vues/video.js';

test('les trois fichiers de la vidéo existent et restent légers', () => {
  assert.ok(statSync(V6.src).size < 50 * 1024 * 1024);
  assert.ok(statSync(V6.affiche).size < 150 * 1024);
  const vtt = readFileSync(V6.sousTitres, 'utf8').replace(/\r\n/g, '\n');
  assert.match(vtt, /^WEBVTT\n/);
  // Aucun sous-titre ne commence par une ponctuation orpheline.
  assert.doesNotMatch(vtt, /\n[:;,.]/);
});

test('le lecteur ne télécharge rien avant le clic et n’impose pas les sous-titres', () => {
  const html = rendreVideo(V6);
  assert.match(html, /preload="none"/);
  assert.match(html, /poster="medias\/videos\/postes-de-controle-affiche\.webp"/);
  assert.match(html, /<track kind="subtitles"/);
  assert.doesNotMatch(html, /\bdefault\b/);
});

test('la transcription s’affiche en paragraphes et respecte le vocabulaire du site', () => {
  const html = rendreVideo(V6);
  assert.equal((html.match(/<p>/g) ?? []).length, V6.transcription.split('\n\n').length);
  assert.ok(V6.transcription.split('\n\n').length >= 10);
  for (const motif of [/brique/i, /point de contr[ôo]le/i, /INNOP'IA/, /\bappli\b/i, /quatre centres/i]) {
    assert.doesNotMatch(V6.transcription, motif);
  }
  for (const poste of ['étape 5', 'étape 8', 'étape 11', 'étape 15', 'étape 18', 'étape 20']) {
    assert.ok(V6.transcription.includes(poste), poste);
  }
});
