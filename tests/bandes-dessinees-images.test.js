/**
 * Tests des illustrations des bandes dessinées : chaque image déclarée existe
 * sous medias/bd/, est un WebP carré de 600 px, reste légère, et chaque image
 * rangée est bien utilisée par une case.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { BANDES_DESSINEES } from '../donnees/bandes-dessinees.js';

const RACINE = new URL('../', import.meta.url);
const TAILLE_MAX_OCTETS = 100 * 1024;

/** Lit la largeur et la hauteur d'un WebP avec perte (bloc « VP8 »). */
function dimensionsWebp(octets) {
  assert.equal(octets.toString('ascii', 0, 4), 'RIFF');
  assert.equal(octets.toString('ascii', 8, 12), 'WEBP');
  assert.equal(octets.toString('ascii', 12, 16), 'VP8 ');
  return {
    largeur: octets.readUInt16LE(26) & 0x3fff,
    hauteur: octets.readUInt16LE(28) & 0x3fff
  };
}

const imagesDeclarees = Object.values(BANDES_DESSINEES)
  .flatMap((bande) => bande.cases.map((laCase) => laCase.image))
  .filter(Boolean);

test('chaque image déclarée est un WebP carré de 600 px, léger', () => {
  for (const chemin of imagesDeclarees) {
    assert.match(chemin, /^medias\/bd\/[a-z0-9-]+\.webp$/);
    const octets = readFileSync(new URL(chemin, RACINE));
    const { largeur, hauteur } = dimensionsWebp(octets);
    assert.equal(largeur, 600, chemin);
    assert.equal(hauteur, 600, chemin);
    assert.ok(octets.length <= TAILLE_MAX_OCTETS, `${chemin} : ${octets.length} octets`);
  }
});

test('aucune image de medias/bd/ n’est orpheline', () => {
  const rangees = readdirSync(new URL('medias/bd/', RACINE)).map((nom) => `medias/bd/${nom}`);
  for (const chemin of rangees) assert.ok(imagesDeclarees.includes(chemin), chemin);
});

test('une bande est complète : quatre images, ou aucune', () => {
  for (const [idPhase, bande] of Object.entries(BANDES_DESSINEES)) {
    const nb = bande.cases.filter((laCase) => laCase.image).length;
    assert.ok(nb === 0 || nb === bande.cases.length, `${idPhase} : ${nb} image(s) sur ${bande.cases.length}`);
  }
});
