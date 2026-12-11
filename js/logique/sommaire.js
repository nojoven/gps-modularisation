/**
 * ============================================================================
 *  LOGIQUE DU SOMMAIRE DE PAGE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures (sans DOM) pour :
 *  - générer des identifiants d'ancre stables et uniques à partir des titres ;
 *  - construire la liste des entrées du sommaire depuis les titres `h2` ;
 *  - déterminer l'entrée active en fonction de la position de défilement et
 *    du décalage occupé par l'en-tête fixe (et, sur les pages de phase, le
 *    sommaire collant du logigramme).
 */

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
