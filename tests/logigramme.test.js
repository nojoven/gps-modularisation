/**
 * ============================================================================
 *  TESTS UNITAIRES — LOGIGRAMME ET POSTES DE CONTRÔLE (js/logique/logigramme.js)
 * ============================================================================
 *  Vérifie la reconstruction de la rangée officielle sur les 5 phases :
 *  formes (rectangle/losange), couleurs des rôles, ordre, transitions de relais,
 *  nettoyage des POINTS_OUVERTS et demi-tour obligatoire sur un refus.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  construireRangeeLogigramme,
  statutsPosteDeControle,
  nettoyerTexteEtape
} from '../js/logique/logigramme.js';
import { ROLES } from '../donnees/processus.js';
import { ETAPES, PHASES } from '../donnees/processus.js';
import { QUI_FAIT_QUOI } from '../donnees/kit.js';
import { VALIDATION_PAR_ETAPE } from '../donnees/responsabilites.js';
import { rendreEtapesEclatees } from '../js/vues/phase-etapes.js';

describe('Logigramme — reconstruction des cinq phases', () => {
  it('reconstruit les 5 phases principales dans le bon ordre avec les bonnes plages', () => {
    const attendus = [
      ['cadrer', [1, 2, 3], 0],
      ['concevoir', [4, 5, 6, 7, 8], 2],
      ['identifier', [9, 10, 11, 12], 1],
      ['produire', [13, 14, 15, 16, 17], 1],
      ['integrer', [18, 19, 20], 2]
    ];

    for (const [idPhase, numerosAttendus, nbControles] of attendus) {
      const rangee = construireRangeeLogigramme(idPhase);
      assert.ok(rangee, `Phase ${idPhase} doit être construite`);
      assert.deepEqual(
        rangee.cases.map((c) => c.numero),
        numerosAttendus
      );
      assert.equal(rangee.nombreControles, nbControles);
    }
  });

  it('attribue la forme losange uniquement aux 6 postes de contrôle officiels', () => {
    const losanges = [];
    for (const id of ['cadrer', 'concevoir', 'identifier', 'produire', 'integrer']) {
      const rangee = construireRangeeLogigramme(id);
      for (const c of rangee.cases) {
        if (c.estPointDeControle) {
          assert.equal(c.forme, 'losange');
          losanges.push(c.numero);
        } else {
          assert.equal(c.forme, 'rectangle');
        }
      }
    }
    assert.deepEqual(losanges, [5, 8, 11, 15, 18, 20]);
  });

  it('utilise les couleurs officielles des rôles porteurs et détecte les relais', () => {
    const couleursParId = new Map(ROLES.map((r) => [r.id, r.couleur]));
    const cadrer = construireRangeeLogigramme('cadrer');

    assert.equal(cadrer.cases[0].couleurPrincipale, couleursParId.get('commanditaire'));
    assert.equal(cadrer.cases[1].couleurPrincipale, couleursParId.get('pilote'));
    assert.equal(cadrer.cases[2].couleurPrincipale, couleursParId.get('pilote'));

    // Étape 1 -> 2 : changement de rôle (Commanditaire -> Pilote), donc relais
    assert.equal(cadrer.transitions[0].changementDeRole, true);
    assert.ok(cadrer.transitions[0].livrableTransmis.length > 0);
    // Étape 2 -> 3 : même rôle (Pilote -> Pilote)
    assert.equal(cadrer.transitions[1].changementDeRole, false);
  });

  it('attribue à l’étape 17 la couleur du Gestionnaire LMS comme dans le logigramme officiel', () => {
    const couleursParId = new Map(ROLES.map((r) => [r.id, r.couleur]));
    const produire = construireRangeeLogigramme('produire');
    const etape17 = produire.cases.find((c) => c.numero === 17);
    assert.ok(etape17);
    assert.equal(etape17.couleurPrincipale, couleursParId.get('lms'));
    assert.equal(etape17.couleurPrincipale, '#FFD6F5');
  });

  it('n’active la revue de validation (3 réponses) qu’aux postes 5, 8, 11, 15 et 20, pas au poste 18', () => {
    const avecRevue = [];
    for (const id of ['cadrer', 'concevoir', 'identifier', 'produire', 'integrer']) {
      const rangee = construireRangeeLogigramme(id);
      for (const c of rangee.cases) {
        if (c.aRevueDeValidation) {
          avecRevue.push(c.numero);
        }
      }
    }
    assert.deepEqual(avecRevue, [5, 8, 11, 15, 20]);

    const integrer = construireRangeeLogigramme('integrer');
    const etape18 = integrer.cases.find((c) => c.numero === 18);
    assert.equal(etape18.estPointDeControle, true);
    assert.equal(etape18.forme, 'losange');
    assert.equal(etape18.aRevueDeValidation, false);
  });

  it('nettoie les points d’interrogation des étapes en POINTS_OUVERTS sans prendre parti', () => {
    const integrer = construireRangeeLogigramme('integrer');
    const etape19 = integrer.cases.find((c) => c.numero === 19);
    assert.ok(etape19);
    for (const action of etape19.actions) {
      assert.equal(action.includes('?'), false);
    }
    assert.ok(
      etape19.actions.some((a) => a.includes("s'il est retenu")),
      "L'action EVAL de l'étape 19 doit reprendre la formulation prudente du kit"
    );
    assert.equal(nettoyerTexteEtape('Texte test ?', 17), 'Texte test');
  });

  it('renvoie null pour une phase inconnue', () => {
    assert.equal(construireRangeeLogigramme('inconnue'), null);
    assert.equal(construireRangeeLogigramme(''), null);
  });
});

describe('Postes de contrôle — trois réponses et demi-tour sur refus', () => {
  it('renvoie les 3 statuts officiels et impose un demi-tour sans contournement sur refus', () => {
    const statuts = statutsPosteDeControle(5);
    assert.equal(statuts.length, 3);
    assert.deepEqual(
      statuts.map((s) => s.statut),
      ['validé', 'validé avec réserves', 'refusé']
    );

    const valide = statuts.find((s) => s.cle === 'valide');
    const reserves = statuts.find((s) => s.cle === 'reserves');
    const refuse = statuts.find((s) => s.cle === 'refuse');

    assert.equal(valide.declencheDemiTour, false);
    assert.equal(reserves.declencheDemiTour, false);
    assert.equal(
      reserves.consequence,
      'Validé avec réserves : les réserves sont listées par écrit.'
    );
    assert.equal(refuse.declencheDemiTour, true);
    assert.equal(refuse.etapeRetour, null);

    // Aucun statut ne contourne jamais le poste de contrôle
    for (const s of statuts) {
      assert.equal(s.contourneControle, false);
    }
  });
});

describe('Fiches d’étape et relais vers la phase suivante', () => {
  const sections = PHASES.map(phase => rendreEtapesEclatees(construireRangeeLogigramme(phase.id)));
  const fiches = sections.flatMap(html => [...html.matchAll(/<article\s+id="etape-(\d+)"[^>]*>(.*?)<\/article>/gs)]);

  function texte(html) {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function libelles(etape) {
    return etape.porteurs.map(id => ROLES.find(role => role.id === id).libelle);
  }

  function livrable(numero) {
    return QUI_FAIT_QUOI.find(ligne => ligne.etape === numero).livrable;
  }

  it('indique la provenance du travail sur les vingt fiches, dans l’ordre des porteurs', () => {
    assert.equal(fiches.length, 20);
    assert.deepEqual(fiches.map(([, numero]) => Number(numero)), ETAPES.map(e => e.numero));
    for (const [, numero, html] of fiches) {
      const n = Number(numero);
      const precedente = ETAPES.find(e => e.numero === n - 1);
      const attendu = n === 1 ? 'Point de départ du processus'
        : [3, 9].includes(n) ? "Même porteur que l'étape précédente"
        : `${libelles(precedente).join(' et ')} — ${livrable(n - 1)}`;
      const pieces = [...html.matchAll(/class="etape-piece etape-piece-reception"[^>]*>(.*?)<\/div>/gs)];
      assert.equal(pieces.length, 1);
      assert.equal(texte(pieces[0][1]), 'Reçoit la main de ' + attendu, 'Étape ' + n);
    }
  });

  it('rend dix-neuf validations conformes à la table et aucune pièce vide à l’étape 16', () => {
    let nombre = 0;
    for (const [, numero, html] of fiches) {
      const validation = VALIDATION_PAR_ETAPE[numero];
      const pieces = [...html.matchAll(/class="etape-piece etape-piece-validation"[^>]*>(.*?)<\/div>/gs)];
      if (numero === '16') {
        assert.equal(validation, null);
        assert.equal(pieces.length, 0);
        assert.doesNotMatch(html, /Qui valide ce travail|à confirmer/i);
        assert.equal(html.match(/data-etape-piece/g).length, 7);
        continue;
      }
      const etape = ETAPES.find(e => e.numero === Number(numero));
      const attendu = etape.estPointDeControle
        ? 'Cette étape est elle-même un poste de contrôle.'
        : validation.texte;
      assert.equal(pieces.length, 1);
      assert.equal(texte(pieces[0][1]), 'Qui valide ce travail ' + attendu, 'Étape ' + numero);
      nombre++;
    }
    assert.equal(nombre, 19);
  });

  it('termine les quatre premières sections par le relais et le lien vers la fiche suivante', () => {
    const passages = [
      [3, 4, 'phase-2-concevoir.html'], [8, 9, 'phase-3-identifier.html'],
      [12, 13, 'phase-4-produire.html'], [17, 18, 'phase-5-integrer.html']
    ];
    for (const [index, [de, vers, page]] of passages.entries()) {
      const html = sections[index];
      const fin = html.slice(html.lastIndexOf('</article>') + '</article>'.length);
      assert.equal(html.match(/class="relais-bloc relais-final"/g).length, 1);
      assert.ok(fin.includes(`data-relais-transition="${de}-${vers}"`));
      assert.ok(fin.includes(`href="${page}#etape-${vers}"`));
      assert.ok(sections[index + 1].includes(`id="etape-${vers}"`));
      assert.ok(texte(fin).includes(livrable(de)));
      const extremites = fin.split('<div class="relais-extremite">').slice(1);
      assert.equal(extremites.length, 2);
      for (const [cote, numero] of [de, vers].entries()) {
        const badges = [...extremites[cote].matchAll(/<span class="badge-role"[^>]*>(.*?)<\/span>/gs)];
        assert.deepEqual(badges.map(m => texte(m[1])), libelles(ETAPES.find(e => e.numero === numero)));
      }
    }
    assert.doesNotMatch(sections[4], /relais-final/);
    assert.match(sections[4], /<\/article>\s*<\/div>$/);
  });
});
