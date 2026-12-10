/**
 * ============================================================================
 *  LOGIQUE DES FICHES ET PIÈCES DU KIT — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures (sans DOM) pour :
 *  - structurer la fiche de cadrage (`FICHE_DE_CADRAGE`) en identifiant ses
 *    trois rubriques critiques à signaler en orange ;
 *  - évaluer l'ouverture de la barrière des trois conditions de démarrage ;
 *  - sélectionner les pièces du kit et les modèles de mails (M1 à M9) utiles
 *    pour une phase donnée.
 */

import {
  FICHE_DE_CADRAGE,
  CONDITIONS_DE_DEMARRAGE,
  PIECES_DU_KIT,
  MAILS
} from '../../donnees/kit.js';
import { CORPS_MAILS, formaterMailTexteBrut } from '../../donnees/mails.js';
import { phaseParId } from './navigation.js';

/** Phrase clé du kit (§ 2) sur le temps libéré. */
export const PHRASE_TEMPS_LIBERE =
  "Un calendrier sans temps libéré n'engage personne.";

/** Les trois rubriques critiques de la fiche de cadrage (signalées en orange). */
export const RUBRIQUES_CRITIQUES_CADRAGE = Object.freeze([
  'Certification',
  'Disponibilités',
  'Date limite de mise en exploitation'
]);

/**
 * Prépare la fiche de cadrage pour l'affichage en identifiant les trois
 * rubriques critiques qui conditionnent la faisabilité.
 *
 * @param {Array<object>} [fiche=FICHE_DE_CADRAGE] Liste officielle des rubriques.
 * @returns {Array<{index: number, rubrique: string, contenu: string, estCritique: boolean}>} Rubriques enrichies.
 */
export function preparerFicheDeCadrage(fiche = FICHE_DE_CADRAGE) {
  const critiques = new Set(RUBRIQUES_CRITIQUES_CADRAGE);
  return fiche.map((item, idx) => ({
    index: idx + 1,
    rubrique: item.rubrique,
    contenu: item.contenu,
    estCritique: critiques.has(item.rubrique)
  }));
}

/**
 * Évalue si la barrière de démarrage est levée : elle ne se lève que lorsque
 * toutes les conditions de démarrage sont cochées.
 *
 * @param {Array<boolean>|Set<number>} coches État des cases (tableau de booléens ou ensemble d'indices).
 * @param {Array<string>} [conditions=CONDITIONS_DE_DEMARRAGE] Liste officielle des conditions.
 * @returns {{nombreCochees: number, total: number, estLevee: boolean, restantes: number}} État de la barrière.
 */
export function evaluerBarriereDemarrage(
  coches,
  conditions = CONDITIONS_DE_DEMARRAGE
) {
  const total = conditions.length;
  let nombreCochees = 0;

  if (coches instanceof Set) {
    for (let i = 0; i < total; i += 1) {
      if (coches.has(i)) {
        nombreCochees += 1;
      }
    }
  } else if (Array.isArray(coches)) {
    for (let i = 0; i < total; i += 1) {
      if (Boolean(coches[i])) {
        nombreCochees += 1;
      }
    }
  }

  return {
    nombreCochees,
    total,
    estLevee: total > 0 && nombreCochees === total,
    restantes: Math.max(0, total - nombreCochees)
  };
}

/**
 * Indique si la description textuelle d'étapes d'une pièce du kit (ex. `"1 et 2"`,
 * `"4 à 20"`, `"1, 2, 3, 9..."`) recoupe les numéros d'étapes d'une phase.
 *
 * @param {string} texteEtapes Chaîne `etapes` issue de `PIECES_DU_KIT`.
 * @param {Array<number>} numerosPhase Numéros d'étapes de la phase.
 * @returns {boolean} `true` si la pièce concerne cette phase.
 */
function pieceConcerneEtapes(texteEtapes, numerosPhase) {
  const ensemble = new Set(numerosPhase);
  const texte = String(texteEtapes ?? '');

  // Plage « X à Y »
  const plage = texte.match(/(\d+)\s*à\s*(\d+)/);
  if (plage) {
    const debut = Number(plage[1]);
    const fin = Number(plage[2]);
    return numerosPhase.some((n) => n >= debut && n <= fin);
  }

  // Numéros isolés
  const nombres = texte.match(/\d+/g);
  if (!nombres) {
    return false;
  }
  return nombres.some((n) => ensemble.has(Number(n)));
}

/**
 * Renvoie les pièces du kit utiles pour une phase principale donnée
 * (hors entrée générique « Modèles de mails », présentée par mail individuel).
 *
 * @param {string} idPhase Identifiant de la phase (`cadrer` à `integrer`).
 * @param {Array<object>} [pieces=PIECES_DU_KIT] Pièces officielles du kit.
 * @returns {Array<object>} Pièces filtrées pour la phase.
 */
export function piecesDuKitPourPhase(idPhase, pieces = PIECES_DU_KIT) {
  const phase = phaseParId(idPhase);
  if (!phase || !phase.perimetrePrincipal) {
    return [];
  }
  return pieces
    .filter(
      (item) =>
        item.section !== 8 && pieceConcerneEtapes(item.etapes, phase.etapes)
    )
    .map((item) => ({ ...item }));
}

/**
 * Renvoie les modèles de mails du kit associés à une phase principale donnée,
 * enrichis de leur corps recopié mot pour mot (`CORPS_MAILS`) et du texte brut
 * prêt à copier.
 *
 * @param {string} idPhase Identifiant de la phase (`cadrer` à `integrer`).
 * @param {Array<object>} [mails=MAILS] Métadonnées des mails (`donnees/kit.js`).
 * @returns {Array<object>} Mails de la phase enrichis.
 */
export function mailsPourPhase(idPhase, mails = MAILS) {
  const phase = phaseParId(idPhase);
  if (!phase || !phase.perimetrePrincipal) {
    return [];
  }
  const ensemble = new Set(phase.etapes);

  return mails
    .filter((mail) => mail.etapes.some((n) => ensemble.has(n)))
    .map((mail) => {
      const corps = CORPS_MAILS[mail.id] ?? null;
      return {
        ...mail,
        objet: corps ? corps.objet : '',
        paragraphes: corps ? [...corps.paragraphes] : [],
        liste: corps && corps.liste ? [...corps.liste] : [],
        suiteParagraphes:
          corps && corps.suiteParagraphes ? [...corps.suiteParagraphes] : [],
        texteBrut: formaterMailTexteBrut(mail.id)
      };
    });
}
