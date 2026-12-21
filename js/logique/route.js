/**
 * ============================================================================
 *  LOGIQUE DE PLACEMENT DE LA ROUTE GPS — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures (sans DOM) calculant la géométrie de la route des cinq
 *  phases, des 20 points de passage, des 6 postes de contrôle en losange
 *  (5, 8, 11, 15, 18, 20) et la position du marqueur GPS, en modes
 *  horizontal (> 1024 px), vertical (≤ 1024 px) et héro (accueil).
 */

import { PHASES, ETAPES } from '../../donnees/processus.js?v=9.32';
import { phasesPrincipales, urlDeLaPhase } from './navigation.js?v=9.32';

/** Largeur de bascule entre route horizontale (> 1024 px) et verticale (≤ 1024 px). */
export const SEUIL_HORIZONTAL_PX = 1024;

/** Variables CSS associées à chacune des cinq phases principales. */
const COULEURS_PAR_PHASE = Object.freeze({
  1: { couleur: 'var(--phase-1)', texte: 'var(--phase-1-texte)', fond: 'var(--phase-1-fond)' },
  2: { couleur: 'var(--phase-2)', texte: 'var(--phase-2-texte)', fond: 'var(--phase-2-fond)' },
  3: { couleur: 'var(--phase-3)', texte: 'var(--phase-3-texte)', fond: 'var(--phase-3-fond)' },
  4: { couleur: 'var(--phase-4)', texte: 'var(--phase-4-texte)', fond: 'var(--phase-4-fond)' },
  5: { couleur: 'var(--phase-5)', texte: 'var(--phase-5-texte)', fond: 'var(--phase-5-fond)' }
});

/**
 * Détermine l'orientation de la route selon la largeur d'écran disponible.
 *
 * @param {number} largeurPx Largeur de la fenêtre en pixels.
 * @returns {'horizontale'|'verticale'} Orientation retenue.
 */
export function orientationPourLargeur(largeurPx) {
  return Number(largeurPx) > SEUIL_HORIZONTAL_PX ? 'horizontale' : 'verticale';
}

/**
 * Calcule les coordonnées d'un point de passage (1 à 20) selon la variante.
 *
 * @param {number} index Indice de l'étape (0 à 19).
 * @param {number} total Nombre total d'étapes du périmètre principal (20).
 * @param {'horizontale'|'verticale'|'hero'} mode Variante de tracé.
 * @returns {{x: number, y: number}} Coordonnées dans le viewBox correspondant.
 */
function coordonneesEtape(index, total, mode) {
  const ratio = total <= 1 ? 0 : index / (total - 1);

  if (mode === 'verticale') {
    const debutY = 46;
    const finY = 754;
    const y = Math.round(debutY + (finY - debutY) * ratio);
    const x = Math.round(64 + Math.sin(ratio * Math.PI * 3) * 14);
    return { x, y };
  }

  if (mode === 'hero') {
    // Route sinueuse élégante de bas-gauche vers haut-droite pour le visuel d'accueil
    const debutX = 56;
    const finX = 504;
    const debutY = 368;
    const finY = 66;
    const x = Math.round(debutX + (finX - debutX) * ratio + Math.sin(ratio * Math.PI * 2.5) * 28);
    const y = Math.round(debutY + (finY - debutY) * ratio - Math.cos(ratio * Math.PI * 2) * 16);
    return { x, y };
  }

  // Horizontale (> 1024 px) : route panoramique fluide
  const debutX = 56;
  const finX = 1064;
  const x = Math.round(debutX + (finX - debutX) * ratio);
  const y = Math.round(92 + Math.sin(ratio * Math.PI * 2.5) * 22);
  return { x, y };
}

/**
 * Construit un tracé SVG lisse (polyligne/quadratique) reliant une suite de points.
 *
 * @param {Array<{x: number, y: number}>} points Liste ordonnée de points.
 * @returns {string} Attribut SVG `d`.
 */
export function construireCheminSvg(points) {
  if (!points || points.length === 0) {
    return '';
  }
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }
  const segments = [`M ${points[0].x} ${points[0].y}`];
  for (let i = 1; i < points.length; i += 1) {
    const prec = points[i - 1];
    const curr = points[i];
    const midX = Math.round((prec.x + curr.x) / 2);
    const midY = Math.round((prec.y + curr.y) / 2);
    segments.push(`Q ${prec.x} ${prec.y} ${midX} ${midY}`);
  }
  const dernier = points[points.length - 1];
  segments.push(`L ${dernier.x} ${dernier.y}`);
  return segments.join(' ');
}

/**
 * Construit le modèle complet de la route GPS (viewBox, 5 tronçons colorés,
 * 20 points de passage, 6 postes de contrôle en losange et marqueur GPS).
 *
 * @param {object} [options={}] Paramètres de construction.
 * @param {string|null} [options.phaseActive=null] Identifiant de la phase active (`cadrer`…).
 * @param {'horizontale'|'verticale'|'hero'} [options.mode='horizontale'] Variante géométrique.
 * @param {Array<object>} [options.phases=PHASES] Phases officielles.
 * @param {Array<object>} [options.etapes=ETAPES] Étapes officielles.
 * @returns {object} Modèle géométrique et métier prêt à être rendu en SVG.
 */
export function construireModeleRoute({
  phaseActive = null,
  mode = 'horizontale',
  phases = PHASES,
  etapes = ETAPES
} = {}) {
  const principales = phasesPrincipales(phases);
  const etapesPrincipales = etapes
    .filter((etape) => etape.numero >= 1 && etape.numero <= 20)
    .sort((a, b) => a.numero - b.numero);

  const viewBox =
    mode === 'verticale'
      ? '0 0 360 800'
      : mode === 'hero'
        ? '0 0 560 420'
        : '0 0 1120 184';

  const points = etapesPrincipales.map((etape, index) => {
    const phase = principales.find((p) => p.etapes.includes(etape.numero));
    const coords = coordonneesEtape(index, etapesPrincipales.length, mode);
    return {
      numero: etape.numero,
      intitule: etape.intitule,
      phaseId: phase?.id ?? null,
      phaseNumero: phase?.numero ?? 1,
      estPointDeControle: Boolean(etape.estPointDeControle),
      x: coords.x,
      y: coords.y
    };
  });

  const troncons = principales.map((phase, indexPhase) => {
    const pointsPhase = points.filter((pt) => pt.phaseId === phase.id);
    // Raccorde au point final de la phase précédente pour une route continue sans coupure
    const pointPrecedent =
      indexPhase > 0
        ? points.find((pt) => pt.numero === phase.etapes[0] - 1)
        : null;
    const pointsSegment = pointPrecedent
      ? [pointPrecedent, ...pointsPhase]
      : pointsPhase;
    const pointMilieu =
      pointsPhase[Math.floor(pointsPhase.length / 2)] ?? pointsPhase[0];

    return {
      id: phase.id,
      numero: phase.numero,
      nom: phase.nom,
      href: urlDeLaPhase(phase.id),
      couleurs: COULEURS_PAR_PHASE[phase.numero],
      etapes: [...phase.etapes],
      debut: phase.etapes[0],
      fin: phase.etapes[phase.etapes.length - 1],
      nbControles: pointsPhase.filter((pt) => pt.estPointDeControle).length,
      estActive: phaseActive === phase.id,
      chemin: construireCheminSvg(pointsSegment),
      ancre: pointMilieu ? { x: pointMilieu.x, y: pointMilieu.y } : { x: 0, y: 0 }
    };
  });

  // Marqueur GPS placé sur la première étape de la phase active, ou au départ (étape 1)
  const tronconActif = troncons.find((t) => t.estActive);
  const pointMarqueur = tronconActif
    ? points.find((pt) => pt.numero === tronconActif.debut)
    : points[0];

  return {
    mode,
    viewBox,
    cheminGlobal: construireCheminSvg(points),
    troncons,
    points,
    controles: points.filter((pt) => pt.estPointDeControle),
    marqueur: {
      x: pointMarqueur?.x ?? 0,
      y: pointMarqueur?.y ?? 0,
      phaseId: tronconActif?.id ?? null,
      libelle: tronconActif
        ? `Vous êtes sur la phase ${tronconActif.numero} : ${tronconActif.nom}`
        : "Point de départ de l'itinéraire (Étape 1)"
    }
  };
}
