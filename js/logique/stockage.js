/**
 * ============================================================================
 *  STOCKAGE LOCAL ET SUIVI DANS L’ONGLET — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Encapsule les accès à `localStorage` et `sessionStorage` dans un `try/catch` et permet
 *  d'injecter un stockage en mémoire dans les tests unitaires sans navigateur.
 *  Aucune donnée personnelle n'est jamais enregistrée.
 */

/** Clés du navigateur. Seul le rôle suivi utilise le stockage de session. */
export const CLES_STOCKAGE = Object.freeze({
  animationsReduites: 'gps-innopia:animations-reduites',
  roleChoisi: 'gps-innopia:role-choisi',
  progression: 'gps-innopia:progression',
  meilleursScores: 'gps-innopia:meilleurs-scores',
  sommaireAncreOuvert: 'gps-innopia:sommaire-ancre-ouvert'
});

/**
 * Crée un stockage en mémoire compatible avec l'API `Storage` (`getItem`,
 * `setItem`, `removeItem`). Utile pour les tests unitaires hors navigateur.
 *
 * @param {Record<string, string>} [initial={}] Valeurs initiales optionnelles.
 * @returns {{getItem: Function, setItem: Function, removeItem: Function}} Adaptateur mémoire.
 */
export function creerStockageMemoire(initial = {}) {
  const donnees = new Map(Object.entries(initial));
  return {
    getItem(cle) {
      return donnees.has(cle) ? donnees.get(cle) : null;
    },
    setItem(cle, valeur) {
      donnees.set(String(cle), String(valeur));
    },
    removeItem(cle) {
      donnees.delete(cle);
    }
  };
}

/**
 * Renvoie le support de stockage par défaut (`globalThis.localStorage`) s'il
 * est accessible, ou `null` dans les environnements sans stockage.
 *
 * @returns {Storage|null} Support disponible ou `null`.
 */
function supportParDefaut() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Accède au stockage propre à l'onglet, même si le navigateur en interdit l'accès.
 * @returns {Storage|null} Support de session ou null en cas de refus.
 */
export function stockageOnglet() {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Lit une valeur JSON depuis le stockage en toute sécurité.
 * En cas d'erreur d'accès, d'absence ou de JSON invalide, renvoie `valeurParDefaut`.
 *
 * @template T
 * @param {string} cle Clé à lire.
 * @param {T} valeurParDefaut Valeur de repli.
 * @param {object|null} [support=supportParDefaut()] Stockage cible (injectable).
 * @returns {T} Valeur désérialisée ou `valeurParDefaut`.
 */
export function lireJSON(cle, valeurParDefaut, support = supportParDefaut()) {
  if (!support || typeof support.getItem !== 'function') {
    return valeurParDefaut;
  }
  try {
    const brut = support.getItem(cle);
    if (brut === null || brut === undefined) {
      return valeurParDefaut;
    }
    return JSON.parse(brut);
  } catch {
    return valeurParDefaut;
  }
}

/**
 * Écrit une valeur sérialisée en JSON dans le stockage en toute sécurité.
 *
 * @param {string} cle Clé à enregistrer.
 * @param {*} valeur Valeur sérialisable en JSON.
 * @param {object|null} [support=supportParDefaut()] Stockage cible (injectable).
 * @returns {boolean} `true` si l'écriture a réussi, `false` sinon.
 */
export function ecrireJSON(cle, valeur, support = supportParDefaut()) {
  if (!support || typeof support.setItem !== 'function') {
    return false;
  }
  try {
    support.setItem(cle, JSON.stringify(valeur));
    return true;
  } catch {
    return false;
  }
}

/**
 * Supprime une clé du stockage en toute sécurité.
 *
 * @param {string} cle Clé à supprimer.
 * @param {object|null} [support=supportParDefaut()] Stockage cible (injectable).
 * @returns {boolean} `true` si la suppression a réussi, `false` sinon.
 */
export function supprimerCle(cle, support = supportParDefaut()) {
  if (!support || typeof support.removeItem !== 'function') {
    return false;
  }
  try {
    support.removeItem(cle);
    return true;
  } catch {
    return false;
  }
}

/**
 * Lit la préférence utilisateur « Réduire les animations ».
 * Renvoie `null` si l'utilisateur n'a pas encore fait de choix explicite
 * (ce qui permet de suivre `prefers-reduced-motion` par défaut).
 *
 * @param {object|null} [support=supportParDefaut()] Stockage cible.
 * @returns {boolean|null} `true`, `false`, ou `null` si non défini.
 */
export function lireAnimationsReduites(support = supportParDefaut()) {
  const valeur = lireJSON(CLES_STOCKAGE.animationsReduites, null, support);
  return typeof valeur === 'boolean' ? valeur : null;
}

/**
 * Enregistre la préférence utilisateur « Réduire les animations ».
 *
 * @param {boolean} actif `true` pour réduire les animations, `false` sinon.
 * @param {object|null} [support=supportParDefaut()] Stockage cible.
 * @returns {boolean} `true` si l'enregistrement a réussi.
 */
export function ecrireAnimationsReduites(actif, support = supportParDefaut()) {
  return ecrireJSON(CLES_STOCKAGE.animationsReduites, Boolean(actif), support);
}

/**
 * Lit l'état mémorisé du sommaire ancré sur grand écran (`true` = ouvert,
 * `false` = replié en onglet vertical, `null` = aucun choix encore mémorisé,
 * donc ouvert par défaut).
 *
 * @param {object|null} [support=supportParDefaut()] Stockage cible.
 * @returns {boolean|null} `true`, `false`, ou `null` si non défini.
 */
export function lireSommaireAncreOuvert(support = supportParDefaut()) {
  const valeur = lireJSON(CLES_STOCKAGE.sommaireAncreOuvert, null, support);
  return typeof valeur === 'boolean' ? valeur : null;
}

/**
 * Enregistre l'état ouvert ou replié du sommaire ancré sur grand écran.
 *
 * @param {boolean} ouvert `true` pour ouvert, `false` pour replié.
 * @param {object|null} [support=supportParDefaut()] Stockage cible.
 * @returns {boolean} `true` si l'enregistrement a réussi.
 */
export function ecrireSommaireAncreOuvert(ouvert, support = supportParDefaut()) {
  return ecrireJSON(CLES_STOCKAGE.sommaireAncreOuvert, Boolean(ouvert), support);
}

/**
 * Efface la progression pédagogique et les scores mémorisés (sans toucher
 * à la préférence d'accessibilité « Réduire les animations »).
 *
 * @param {object|null} [support=supportParDefaut()] Stockage cible.
 * @param {object|null} [session=stockageOnglet()] Stockage de l'onglet.
 * @returns {boolean} `true` si toutes les suppressions ont réussi.
 */
export function effacerProgression(support = supportParDefaut(), session = stockageOnglet()) {
  const r1 = supprimerCle(CLES_STOCKAGE.progression, support);
  const r2 = supprimerCle(CLES_STOCKAGE.meilleursScores, support);
  const r3 = supprimerCle(CLES_STOCKAGE.roleChoisi, support);
  const suiviEfface = supprimerCle(CLES_STOCKAGE.roleChoisi, session);
  return r1 && r2 && r3 && suiviEfface;
}
