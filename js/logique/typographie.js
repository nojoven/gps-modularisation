/** Conventions de lecture des bandes dessinées et des quiz, avant échappement HTML. */

/**
 * Garde la ponctuation française avec le mot qui la précède.
 * @param {string} texte Texte brut de la scène.
 * @returns {string} Texte avec espaces insécables.
 */
export function lierPonctuation(texte) {
  return texte.replace(/[ \t]+(?=[:;?!»])/gu, '\u00a0');
}

/**
 * Retire les coordonnées de cellules sans altérer les références métier.
 * @param {string} source Citation complète du quiz ou de la bande dessinée.
 * @returns {string} Citation destinée au lecteur.
 */
export function sourceLisible(source) {
  return source
    .replace(/\s*\([A-Z]+\d+(?:,\s*[A-Z]+\d+)*\)/g, '')
    .replace(/\bExcel\b/g, 'tableau du processus');
}
