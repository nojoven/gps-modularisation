/**
 * ============================================================================
 *  LOGIQUE DE CONTRASTE WCAG 2.1 — GPS DE LA MODULARISATION INNOP'IA
 * ============================================================================
 *  Fonctions pures pour calculer les ratios de contraste entre deux couleurs
 *  hexadécimales et extraire les variables CSS de `css/variables.css`.
 */

/** Seuil de contraste WCAG AA pour un texte courant. */
export const SEUIL_AA_TEXTE_NORMAL = 4.5;

/** Seuil de contraste WCAG AA pour un grand texte (≥ 24 px ou ≥ 19 px gras). */
export const SEUIL_AA_GRAND_TEXTE = 3.0;

/**
 * Convertit une couleur hexadécimale (`#RGB` ou `#RRGGBB`) en composantes RGB
 * comprises entre 0 et 255.
 *
 * @param {string} hex Couleur hexadécimale commençant par `#`.
 * @returns {{r: number, g: number, b: number}} Composantes rouge, vert, bleu.
 * @throws {RangeError} Si le format hexadécimal n'est pas valide.
 */
export function hexVersRgb(hex) {
  if (typeof hex !== 'string') {
    throw new RangeError('La couleur doit être une chaîne hexadécimale.');
  }
  const nettoye = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(nettoye)) {
    throw new RangeError(`Couleur hexadécimale invalide : « ${hex} »`);
  }
  const complet =
    nettoye.length === 3
      ? nettoye
          .split('')
          .map((c) => c + c)
          .join('')
      : nettoye;
  return {
    r: parseInt(complet.slice(0, 2), 16),
    g: parseInt(complet.slice(2, 4), 16),
    b: parseInt(complet.slice(4, 6), 16)
  };
}

/**
 * Linéarise un canal sRGB (0..255) selon la spécification WCAG 2.1.
 *
 * @param {number} canal Valeur entière entre 0 et 255.
 * @returns {number} Valeur linéarisée entre 0 et 1.
 */
function lineariserCanal(canal) {
  const srgb = canal / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * Calcule la luminance relative d'une couleur hexadécimale selon WCAG 2.1.
 *
 * @param {string} hex Couleur hexadécimale (`#RGB` ou `#RRGGBB`).
 * @returns {number} Luminance relative comprise entre 0 (noir) et 1 (blanc).
 */
export function luminanceRelative(hex) {
  const { r, g, b } = hexVersRgb(hex);
  return (
    0.2126 * lineariserCanal(r) +
    0.7152 * lineariserCanal(g) +
    0.0722 * lineariserCanal(b)
  );
}

/**
 * Calcule le ratio de contraste WCAG 2.1 entre deux couleurs hexadécimales.
 * Le résultat est compris entre 1 (identiques) et 21 (noir sur blanc).
 *
 * @param {string} couleurA Première couleur hexadécimale.
 * @param {string} couleurB Seconde couleur hexadécimale.
 * @returns {number} Ratio de contraste arrondi à deux décimales.
 */
export function ratioDeContraste(couleurA, couleurB) {
  const lumA = luminanceRelative(couleurA);
  const lumB = luminanceRelative(couleurB);
  const claire = Math.max(lumA, lumB);
  const sombre = Math.min(lumA, lumB);
  const ratio = (claire + 0.05) / (sombre + 0.05);
  return Math.round(ratio * 100) / 100;
}

/**
 * Indique si le contraste entre une couleur de texte et une couleur de fond
 * respecte le niveau WCAG AA (4,5:1 pour texte normal, 3:1 pour grand texte).
 *
 * @param {string} hexTexte Couleur du texte.
 * @param {string} hexFond Couleur du fond.
 * @param {boolean} [grandTexte=false] `true` pour appliquer le seuil grand texte.
 * @returns {boolean} `true` si le seuil WCAG AA est atteint.
 */
export function respecteAA(hexTexte, hexFond, grandTexte = false) {
  const seuil = grandTexte ? SEUIL_AA_GRAND_TEXTE : SEUIL_AA_TEXTE_NORMAL;
  return ratioDeContraste(hexTexte, hexFond) >= seuil;
}

/**
 * Extrait toutes les variables CSS hexadécimales (`--nom: #HEX;`) d'une feuille CSS.
 * Permet aux tests de vérifier automatiquement les couleurs déclarées dans `variables.css`.
 *
 * @param {string} contenuCss Contenu texte de la feuille CSS.
 * @returns {Record<string, string>} Dictionnaire `{ '--nom': '#HEX' }`.
 */
export function extraireCouleursVariablesCss(contenuCss) {
  const resultat = {};
  if (typeof contenuCss !== 'string') {
    return resultat;
  }
  const motif = /(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?)\s*;/g;
  let correspondance;
  while ((correspondance = motif.exec(contenuCss)) !== null) {
    resultat[correspondance[1]] = correspondance[2].toUpperCase();
  }
  return resultat;
}
