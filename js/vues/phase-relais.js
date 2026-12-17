/**
 * ============================================================================
 *  VUE DU CONNECTEUR DE RELAIS ENTRE ÉTAPES — GPS INNOPIA
 * ============================================================================
 *  Rend le bloc animé de passation du livrable lorsque le rôle porteur change
 *  entre deux étapes consécutives de la phase.
 */

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne sûre.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Rend le connecteur de relais animé entre deux étapes lorsque la couleur
 * de rôle change d'une case à la suivante.
 *
 * @param {object} transition Transition issue de `construireRangeeLogigramme`.
 * @returns {string} HTML du connecteur de relais (ou chaîne vide si même rôle).
 */
export function rendreRelaisEntreEtapes(transition) {
  if (!transition || !transition.changementDeRole) {
    return '';
  }
  const source = transition.roleSource;
  const ciblesHtml = transition.rolesCibles.map((role) => `
    <span class="badge-role" style="background-color: ${echapperHtml(role.couleur)};">
      ${echapperHtml(role.libelle)}
    </span>`).join('');

  return `
    <div class="relais-bloc" data-relais-transition="${transition.de}-${transition.vers}">
      <div class="relais-extremite">
        <span class="badge-role" style="background-color: ${echapperHtml(source?.couleur ?? '#EFEFFE')};">
          ${echapperHtml(source?.libelle ?? '')}
        </span>
      </div>

      <div class="relais-piste">
        <div class="relais-ligne" aria-hidden="true"></div>
        <div class="relais-livrable-mobile" data-relais-livrable>
          <span class="relais-livrable-etiquette">Relais du livrable</span>
          <span class="relais-livrable-nom">${echapperHtml(transition.livrableTransmis)}</span>
        </div>
        <span class="relais-fleche-bout" aria-hidden="true">→</span>
      </div>

      <div class="relais-extremite">
        ${ciblesHtml}
      </div>
    </div>
  `;
}
