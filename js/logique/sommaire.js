/**
 * ============================================================================
 *  LOGIQUE DU SOMMAIRE DE PAGE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures (sans DOM) pour :
 *  - générer des identifiants d'ancre stables et uniques à partir des titres ;
 *  - construire la liste des entrées du sommaire depuis les titres `h2` ;
 *  - déterminer l'entrée active en fonction de la position de défilement et
 *    du décalage occupé par l'en-tête fixe (et, sur les pages de phase, le
 *    sommaire collant du logigramme) ;
 *  - résoudre un accès direct par numéro d'étape (1 à 20) ;
 *  - décider du mode d'affichage du sommaire (`ancre` dans la marge gauche
 *    sans chevauchement, ou `tiroir` flottant).
 */

import {
  etapeParNumero,
  phaseDeLEtape,
  urlDeLaPhase
} from './navigation.js?v=9.27';

/** Largeur du sommaire ancré en marge gauche (en px). */
export const LARGEUR_SOMMAIRE_ANCRE = 232;

/** Marge extérieure entre le bord gauche de la fenêtre et le sommaire ancré (en px). */
export const MARGE_BORD_SOMMAIRE_ANCRE = 12;

/** Écart minimal exigé entre le sommaire ancré et le bord gauche du contenu (en px). */
export const ECART_MIN_SOMMAIRE_ANCRE = 24;

/**
 * Transforme un titre français en identifiant d'ancre propre (minuscules,
 * sans accents, tirets simples).
 *
 * @param {string} texte Titre source.
 * @returns {string} Identifiant normalisé (ou `'section'` si vide).
 */
export function genererSlugTitre(texte) {
  const propre = String(texte ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return propre || 'section';
}

/**
 * Construit la liste ordonnée des entrées du sommaire à partir d'une liste
 * brute de descripteurs de titres (`{ id?, texte, cache? }`).
 * Ignore les entrées vides ou masquées et garantit l'unicité de chaque `id`.
 *
 * @param {Array<{id?: string|null, texte?: string|null, cache?: boolean}>} titresBruts Titres `h2` relevés sur la page.
 * @returns {Array<{id: string, texte: string, idGenere: boolean, index: number}>} Entrées prêtes pour la vue.
 */
export function extraireEntreesSommaire(titresBruts = []) {
  if (!Array.isArray(titresBruts)) {
    return [];
  }

  const idsUtilises = new Set();
  const entrees = [];

  for (const item of titresBruts) {
    if (!item || item.cache) {
      continue;
    }
    const texte = String(item.texte ?? '').replace(/\s+/g, ' ').trim();
    if (!texte) {
      continue;
    }

    const idExistant = String(item.id ?? '').trim();
    let idFinal = idExistant || `section-${genererSlugTitre(texte)}`;
    let idGenere = !idExistant;

    if (idsUtilises.has(idFinal)) {
      let suffixe = 2;
      while (idsUtilises.has(`${idFinal}-${suffixe}`)) {
        suffixe += 1;
      }
      idFinal = `${idFinal}-${suffixe}`;
      idGenere = true;
    }

    idsUtilises.add(idFinal);
    entrees.push({
      id: idFinal,
      texte,
      idGenere,
      index: entrees.length
    });
  }

  return entrees;
}

/**
 * Détermine l'identifiant de la section actuellement en cours de lecture à
 * partir des positions verticales (`top`) des titres `h2` dans le document.
 *
 * Règle :
 * - si la liste est vide, renvoie `null` ;
 * - si la fenêtre touche le bas de la page (`estEnBas`), active la dernière entrée ;
 * - sinon, active la dernière entrée dont le haut est passé au-dessus de la
 *   ligne de repère (`defilementY + decalageHaut`), ou la première entrée si
 *   le lecteur est tout en haut de la page.
 *
 * @param {Array<{id: string, top: number}>} positions Positions verticales (en px depuis le haut du document).
 * @param {number} defilementY Position de défilement courante (`window.scrollY`).
 * @param {object} [options={}] Paramètres optionnels.
 * @param {number} [options.decalageHaut=140] Marge supérieure (en-tête fixe + repère visuel).
 * @param {boolean} [options.estEnBas=false] Vrai lorsque le défilement atteint le bas du document.
 * @returns {string|null} Identifiant de l'entrée active, ou `null`.
 */
export function determinerSectionActive(
  positions = [],
  defilementY = 0,
  { decalageHaut = 140, estEnBas = false } = {}
) {
  if (!Array.isArray(positions) || positions.length === 0) {
    return null;
  }

  const valides = positions.filter(
    (p) => p && typeof p.id === 'string' && p.id && Number.isFinite(p.top)
  );
  if (valides.length === 0) {
    return null;
  }

  if (estEnBas) {
    return valides[valides.length - 1].id;
  }

  const ligneRepere = Number(defilementY) + Number(decalageHaut);
  let active = valides[0].id;

  for (const item of valides) {
    if (item.top <= ligneRepere) {
      active = item.id;
    } else {
      break;
    }
  }

  return active;
}

/**
 * Résout une saisie utilisateur pour l'accès direct « Aller à l'étape » (1 à 20).
 * Renvoie un message neutre si la saisie est vide, non entière ou hors limites.
 *
 * @param {string|number|null|undefined} saisie Valeur saisie par l'utilisateur.
 * @param {string|null} [pageCourante=null] Identifiant de la page courante (`accueil`, `cadrer`…).
 * @returns {{
 *   valide: boolean,
 *   numero: number|null,
 *   url: string|null,
 *   ancre: string|null,
 *   phaseId: string|null,
 *   phaseNom: string|null,
 *   surPageCourante: boolean,
 *   message: string
 * }} Résultat structuré.
 */
export function resoudreAccesEtape(saisie, pageCourante = null) {
  const brut = String(saisie ?? '').trim();
  if (!/^\d+$/.test(brut)) {
    return {
      valide: false,
      numero: null,
      url: null,
      ancre: null,
      phaseId: null,
      phaseNom: null,
      surPageCourante: false,
      message: "Indiquez un numéro d'étape entre 1 et 20."
    };
  }

  const numero = Number(brut);
  const etape = etapeParNumero(numero);
  const phase = phaseDeLEtape(numero);
  if (!etape || !phase) {
    return {
      valide: false,
      numero: null,
      url: null,
      ancre: null,
      phaseId: null,
      phaseNom: null,
      surPageCourante: false,
      message: "Aucune étape ne porte ce numéro. Choisissez un nombre entre 1 et 20."
    };
  }

  const url = urlDeLaPhase(phase.id, numero);
  const surPageCourante =
    typeof pageCourante === 'string' &&
    pageCourante.trim().toLowerCase() === phase.id;

  return {
    valide: true,
    numero,
    url,
    ancre: `etape-${numero}`,
    phaseId: phase.id,
    phaseNom: phase.nom,
    surPageCourante,
    message: ''
  };
}

/**
 * Détermine si le sommaire peut s'ancrer dans la marge gauche sans aucun
 * chevauchement avec le contenu principal (largeur du panneau + marge bord +
 * au moins 24 px d'écart libre).
 *
 * @param {object} params Dimensions mesurées ou théoriques en pixels.
 * @param {number} [params.largeurFenetre=0] Largeur intérieure disponible (`clientWidth`).
 * @param {number} [params.largeurConteneur=1200] Largeur du conteneur principal centré.
 * @param {number} [params.margeGauche] Marge gauche réelle mesurée (`rect.left`), prioritaire si fournie.
 * @param {number} [params.largeurPanneau=LARGEUR_SOMMAIRE_ANCRE] Largeur du panneau ancré.
 * @param {number} [params.margeBord=MARGE_BORD_SOMMAIRE_ANCRE] Marge gauche depuis le bord de fenêtre.
 * @param {number} [params.ecartMin=ECART_MIN_SOMMAIRE_ANCRE] Écart minimal avant le contenu.
 * @returns {{
 *   mode: 'ancre'|'tiroir',
 *   margeGauche: number,
 *   seuil: number,
 *   ecartDisponible: number
 * }} Décision exacte de placement.
 */
export function calculerModeSommaire({
  largeurFenetre = 0,
  largeurConteneur = 1200,
  margeGauche,
  largeurPanneau = LARGEUR_SOMMAIRE_ANCRE,
  margeBord = MARGE_BORD_SOMMAIRE_ANCRE,
  ecartMin = ECART_MIN_SOMMAIRE_ANCRE
} = {}) {
  const margeCalculee = Number.isFinite(margeGauche)
    ? Math.floor(margeGauche)
    : Math.floor((Number(largeurFenetre) - Number(largeurConteneur)) / 2);

  const margeSafe = Number.isFinite(margeCalculee) ? Math.max(0, margeCalculee) : 0;
  const seuil = Number(margeBord) + Number(largeurPanneau) + Number(ecartMin);
  const ecartDisponible = margeSafe - Number(margeBord) - Number(largeurPanneau);
  const mode = margeSafe >= seuil ? 'ancre' : 'tiroir';

  return {
    mode,
    margeGauche: margeSafe,
    seuil,
    ecartDisponible
  };
}
