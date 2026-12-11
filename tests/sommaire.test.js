/**
 * ============================================================================
 *  TESTS UNITAIRES — LOGIQUE DU SOMMAIRE DE PAGE (js/logique/sommaire.js)
 * ============================================================================
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  genererSlugTitre,
  extraireEntreesSommaire,
  determinerSectionActive,
  resoudreAccesEtape,
  calculerModeSommaire,
  LARGEUR_SOMMAIRE_ANCRE,
  MARGE_BORD_SOMMAIRE_ANCRE,
  ECART_MIN_SOMMAIRE_ANCRE
} from '../js/logique/sommaire.js';

test('genererSlugTitre normalise accents, apostrophes, espaces et cas vides', () => {
  assert.equal(genererSlugTitre("Pourquoi l'INNOPIA ?"), 'pourquoi-l-innopia');
  assert.equal(genererSlugTitre('  Étapes 1 à 3 — Cadrer  '), 'etapes-1-a-3-cadrer');
  assert.equal(genererSlugTitre('   '), 'section');
});

test('extraireEntreesSommaire filtre les titres masqués/vides et garantit des IDs uniques', () => {
  const entrees = extraireEntreesSommaire([
    { id: 'titre-innopia', texte: 'INNOPIA en bref' },
    { id: '', texte: '  Pourquoi   INNOPIA  ' },
    { id: 'cache', texte: 'Masqué', cache: true },
    { id: 'vide', texte: '   ' },
    { id: 'titre-innopia', texte: 'Doublon de titre' },
    { id: null, texte: 'Pourquoi INNOPIA' }
  ]);

  assert.equal(entrees.length, 4);
  assert.deepEqual(
    entrees.map((e) => ({ id: e.id, texte: e.texte, idGenere: e.idGenere })),
    [
      { id: 'titre-innopia', texte: 'INNOPIA en bref', idGenere: false },
      { id: 'section-pourquoi-innopia', texte: 'Pourquoi INNOPIA', idGenere: true },
      { id: 'titre-innopia-2', texte: 'Doublon de titre', idGenere: true },
      { id: 'section-pourquoi-innopia-2', texte: 'Pourquoi INNOPIA', idGenere: true }
    ]
  );
});

test('extraireEntreesSommaire renvoie un tableau vide si entrée invalide', () => {
  assert.deepEqual(extraireEntreesSommaire(null), []);
  assert.deepEqual(extraireEntreesSommaire([]), []);
});

test('determinerSectionActive suit précisément le défilement, le haut et le bas de page', () => {
  const positions = [
    { id: 's1', top: 600 },
    { id: 's2', top: 1400 },
    { id: 's3', top: 2300 },
    { id: 's4', top: 3100 }
  ];

  // Tout en haut avant le premier h2 : active la première section
  assert.equal(determinerSectionActive(positions, 0, { decalageHaut: 140 }), 's1');

  // Juste au-dessus de s2 (1259 + 140 = 1399 < 1400) : reste sur s1
  assert.equal(determinerSectionActive(positions, 1259, { decalageHaut: 140 }), 's1');

  // Passage exact sur s2 (1260 + 140 = 1400) : bascule sur s2
  assert.equal(determinerSectionActive(positions, 1260, { decalageHaut: 140 }), 's2');

  // Milieu de s3
  assert.equal(determinerSectionActive(positions, 2400, { decalageHaut: 140 }), 's3');

  // En bas de page : force la dernière section même si s4 est encore sous la ligne repère
  assert.equal(
    determinerSectionActive(positions, 2500, { decalageHaut: 140, estEnBas: true }),
    's4'
  );

  // Liste vide
  assert.equal(determinerSectionActive([], 200), null);
});

test('resoudreAccesEtape résout les étapes 1 à 20 et renvoie un message neutre hors limites', () => {
  const etape1 = resoudreAccesEtape('1', 'accueil');
  assert.equal(etape1.valide, true);
  assert.equal(etape1.numero, 1);
  assert.equal(etape1.url, 'phase-1-cadrer.html#etape-1');
  assert.equal(etape1.ancre, 'etape-1');
  assert.equal(etape1.surPageCourante, false);

  const etape12Locale = resoudreAccesEtape(' 12 ', 'identifier');
  assert.equal(etape12Locale.valide, true);
  assert.equal(etape12Locale.numero, 12);
  assert.equal(etape12Locale.url, 'phase-3-identifier.html#etape-12');
  assert.equal(etape12Locale.surPageCourante, true);

  const etape20 = resoudreAccesEtape(20, 'cadrer');
  assert.equal(etape20.valide, true);
  assert.equal(etape20.url, 'phase-5-integrer.html#etape-20');

  for (const invalide of ['', '   ', '0', '21', '-3', '5.5', 'abc', null]) {
    const res = resoudreAccesEtape(invalide, 'accueil');
    assert.equal(res.valide, false, `Saisie « ${invalide} » doit être refusée`);
    assert.equal(res.url, null);
    assert.ok(res.message.length > 0);
  }
});

test('calculerModeSommaire bascule en mode ancre uniquement quand la marge gauche laisse panneau + 24 px sans chevauchement', () => {
  const seuilAttendu =
    MARGE_BORD_SOMMAIRE_ANCRE + LARGEUR_SOMMAIRE_ANCRE + ECART_MIN_SOMMAIRE_ANCRE;
  assert.equal(seuilAttendu, 268);

  // Largeurs ≤ 1600 px : marge insuffisante -> mode tiroir
  for (const [fenetre, conteneur] of [
    [390, 358],
    [1024, 992],
    [1280, 1200],
    [1440, 1200],
    [1600, 1360]
  ]) {
    const res = calculerModeSommaire({ largeurFenetre: fenetre, largeurConteneur: conteneur });
    assert.equal(res.mode, 'tiroir', `À ${fenetre} px le sommaire doit rester en mode tiroir`);
  }

  // À 1920 px (même avec barre de défilement Windows de 15 px -> 1905 px) et 2560 px : mode ancre garanti sans chevauchement
  for (const fenetre of [1905, 1920, 2545, 2560]) {
    const res = calculerModeSommaire({ largeurFenetre: fenetre, largeurConteneur: 1360 });
    assert.equal(res.mode, 'ancre', `À ${fenetre} px le sommaire doit s'ancrer dans la marge gauche`);
    assert.ok(
      res.ecartDisponible >= 24,
      `Écart disponible insuffisant à ${fenetre} px : ${res.ecartDisponible} px`
    );
  }

  // Frontière exacte avec margeGauche mesurée (`rect.left`)
  assert.equal(calculerModeSommaire({ margeGauche: seuilAttendu - 1 }).mode, 'tiroir');
  assert.equal(calculerModeSommaire({ margeGauche: seuilAttendu }).mode, 'ancre');
  assert.equal(calculerModeSommaire({ margeGauche: seuilAttendu }).ecartDisponible, 24);
});
