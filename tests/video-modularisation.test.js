/**
 * Tests de la vidéo « La modularisation » (page La modularisation) : fichiers
 * locaux présents et légers, lecteur sans téléchargement avant le clic, carte
 * placée à la fin de « Votre mission », transcription fidèle aux sous-titres.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import { VIDEO_MODULARISATION as V0 } from '../donnees/medias.js';
import { ROLES } from '../donnees/processus.js';
import { rendreEncartVideo } from '../js/vues/video.js';
import { monterVotreMission } from '../js/vues/modularisation-sections.js';

/** Lit les sous-titres, fins de ligne normalisées. */
const vtt = readFileSync(V0.sousTitres, 'utf8').replace(/\r\n/g, '\n');

test('les trois fichiers de la vidéo existent et restent légers', () => {
  assert.ok(statSync(V0.src).size < 50 * 1024 * 1024);
  assert.ok(statSync(V0.affiche).size < 150 * 1024);
  assert.match(vtt, /^WEBVTT\n/);
  assert.doesNotMatch(vtt, /\n[:;,.?!]/);
});

test('la carte montre le lecteur sans rien télécharger avant le clic, avec la mention d’IA', () => {
  const html = rendreEncartVideo(V0);
  assert.match(html, /<div class="encart-video" id="video-modularisation">/);
  assert.match(html, /preload="none"/);
  assert.match(html, /poster="medias\/videos\/modularisation-affiche\.webp"/);
  assert.match(html, /<track kind="subtitles"/);
  assert.doesNotMatch(html, /\bdefault\b/);
  assert.match(html, /class="encart-video-mention">Vidéo réalisée avec des outils d'IA générative/);
});

test('la carte termine « Votre mission », juste avant les cinq phases', () => {
  const hote = { innerHTML: '' };
  monterVotreMission(hote);
  const html = hote.innerHTML;
  assert.ok(html.indexOf('mission-visuels-grille') < html.indexOf('id="video-modularisation"'));
  assert.ok(html.indexOf('id="video-modularisation"') < html.lastIndexOf('</section>'));
});

test('la transcription reprend mot pour mot les sous-titres, en paragraphes', () => {
  const sousTitres = vtt.split('\n\n').filter((bloc) => bloc.includes('-->'))
    .map((bloc) => bloc.split('\n').slice(2).join(' ')).join(' ');
  const normaliser = (texte) => texte.replace(/\s+/g, ' ').trim();
  assert.equal(normaliser(V0.transcription), normaliser(sousTitres));
  assert.equal((rendreEncartVideo(V0).match(/<p>/g) ?? []).length - 1, V0.transcription.split('\n\n').length);
  assert.ok(V0.transcription.split('\n\n').length >= 10);
});

test('la transcription respecte le vocabulaire du site et nomme les neuf rôles', () => {
  for (const motif of [/brique/i, /point de contr[ôo]le/i, /INNOP'IA/, /\bappli\b/i, /quatre centres/i]) {
    assert.doesNotMatch(V0.transcription, motif);
  }
  for (const role of ROLES) {
    assert.ok(V0.transcription.toLowerCase().includes(role.libelle.toLowerCase()), role.libelle);
  }
  assert.ok(V0.transcription.includes('postes de contrôle'));
});
