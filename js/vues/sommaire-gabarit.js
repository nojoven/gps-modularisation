/**
 * ============================================================================
 *  GABARIT HTML DU SOMMAIRE DE PAGE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fournit le balisage accessible du panneau Sommaire (bouton flottant, onglet
 *  vertical, voile, panneau latéral et champ « Aller à l'étape ») ainsi que le
 *  rendu HTML de la liste ordonnée des titres `h2`.
 */

import { pictogrammeSvg } from './pictogrammes.js?v=9.25';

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
 * Construit le balisage racine complet du composant Sommaire.
 *
 * @returns {string} Balisage HTML à injecter dans `#sommaire-flottant-racine`.
 */
export function construireBalisageSommaire() {
  return `
    <button
      type="button"
      id="bouton-ouvrir-sommaire"
      class="bouton-sommaire-flottant"
      aria-expanded="false"
      aria-controls="panneau-sommaire"
    >
      ${pictogrammeSvg('sommaire', { taille: 19 })}
      <span>Sommaire</span>
    </button>

    <button
      type="button"
      id="onglet-sommaire-ancre"
      class="onglet-sommaire-ancre"
      aria-expanded="false"
      aria-controls="panneau-sommaire"
      hidden
    >
      ${pictogrammeSvg('sommaire', { taille: 18 })}
      <span class="onglet-sommaire-ancre-libelle">Sommaire</span>
    </button>

    <div id="voile-sommaire" class="sommaire-voile" hidden></div>

    <aside
      id="panneau-sommaire"
      class="sommaire-tiroir"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sommaire-titre-page"
      hidden
    >
      <div class="sommaire-tiroir-entete">
        <div class="sommaire-tiroir-titres">
          <p class="sommaire-tiroir-surtitre">Sommaire de la page</p>
          <p id="sommaire-titre-page" class="sommaire-tiroir-titre"></p>
        </div>
        <button
          type="button"
          id="bouton-fermer-sommaire"
          class="bouton-icone"
          aria-label="Fermer le sommaire"
        >
          ${pictogrammeSvg('fermer', { taille: 18 })}
        </button>
      </div>

      <div class="sommaire-acces-etape" role="search" aria-label="Accès direct par numéro d'étape">
        <label for="sommaire-champ-etape" class="sommaire-acces-label">
          Aller à l'étape (1 à 20)
        </label>
        <div class="sommaire-acces-ligne">
          <input
            type="number"
            id="sommaire-champ-etape"
            class="sommaire-acces-champ"
            min="1"
            max="20"
            inputmode="numeric"
            placeholder="Ex. 12"
            aria-describedby="sommaire-acces-message"
          >
          <button
            type="button"
            id="sommaire-aller-etape"
            class="bouton bouton-principal sommaire-acces-bouton"
          >
            Aller
          </button>
        </div>
        <p
          id="sommaire-acces-message"
          class="sommaire-acces-message"
          role="alert"
          aria-live="polite"
          hidden
        ></p>
      </div>

      <nav class="sommaire-tiroir-nav" aria-label="Sommaire de la page">
        <ol id="sommaire-tiroir-liste" class="sommaire-tiroir-liste"></ol>
      </nav>
    </aside>
  `;
}

/**
 * Construit les éléments `<li>` de la liste des titres du sommaire.
 *
 * @param {Array<{id: string, texte: string}>} entrees Entrées issues de `extraireEntreesSommaire`.
 * @returns {string} HTML de la liste.
 */
export function construireListeSommaireHtml(entrees) {
  return entrees
    .map(
      (entree, idx) => `
        <li>
          <a
            href="#${echapperHtml(entree.id)}"
            class="sommaire-tiroir-lien"
            data-sommaire-cible="${echapperHtml(entree.id)}"
          >
            <span class="sommaire-tiroir-num" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span>
            <span class="sommaire-tiroir-texte">${echapperHtml(entree.texte)}</span>
          </a>
        </li>`
    )
    .join('');
}
