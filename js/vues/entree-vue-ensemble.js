/** Entrée de Vue d'ensemble, indépendante du logigramme et des couloirs. */
import { TEXTES_COULOIRS } from '../../donnees/couloirs.js?v=9.36';
import { echapperHtml } from './echapper-html.js?v=9.36';

/**
 * Construit le mini-schéma SVG synoptique des cinq phases et six losanges de
 * contrôle dans l'entrée sombre (sans texte redondant ni donnée inventée).
 *
 * @returns {string} Balisage SVG décoratif (`aria-hidden="true"`).
 */
function rendreSchemaEntreeSvg() {
  return `
    <svg
      class="entree-vue-ensemble-svg"
      viewBox="0 -25 420 114"
      role="img"
      aria-label="Cinq phases de Cadrer à Intégrer et six postes de contrôle en losange aux étapes 5, 8, 11, 15, 18 et 20"
    >
      <rect x="8" y="24" width="66" height="8" rx="4" fill="var(--phase-1-sur-sombre)" />
      <rect x="82" y="24" width="84" height="8" rx="4" fill="var(--phase-2-sur-sombre)" />
      <rect x="174" y="24" width="76" height="8" rx="4" fill="var(--phase-3-sur-sombre)" />
      <rect x="258" y="24" width="84" height="8" rx="4" fill="var(--phase-4-sur-sombre)" />
      <rect x="350" y="24" width="62" height="8" rx="4" fill="var(--phase-5-sur-sombre)" />

      <g transform="translate(116,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(158,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(220,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(300,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(362,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(402,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>

      <g font-family="Source Sans 3, system-ui, sans-serif" font-size="19" font-weight="700" fill="#F8F8FC" text-anchor="middle">
        <text x="41" y="68">1</text>
        <text x="124" y="68">2</text>
        <text x="212" y="68">3</text>
        <text x="300" y="68">4</text>
        <text x="381" y="68">5</text>
      </g>
      <g font-family="Source Sans 3, system-ui, sans-serif" font-size="18" font-weight="700" fill="var(--couleur-lien-sur-sombre)" text-anchor="middle">
        <text x="116" y="7">5</text>
        <text x="158" y="7">8</text>
        <text x="220" y="7">11</text>
        <text x="300" y="7">15</text>
        <text x="362" y="7">18</text>
        <text x="402" y="7">20</text>
      </g>
    </svg>
  `;
}

/** Affiche le titre, le synoptique et les accès directs. */
export function monterEntreeVueEnsemble(conteneur) {
  conteneur.innerHTML = `
    <!-- 1. Entrée sombre : lien avec la phase 5 (Intégrer) -->
    <section
      class="section-bande section-sombre entree-vue-ensemble"
      aria-labelledby="titre-vue-ensemble"
    >
      <div class="conteneur entree-vue-ensemble-grille">
        <div>
          <p class="section-surtitre section-surtitre-sombre">Après la phase 5 : Intégrer</p>
          <h1 id="titre-vue-ensemble" class="entree-vue-ensemble-titre">Vue d'ensemble</h1>
          <p class="chapeau entree-vue-ensemble-chapeau">
            Toute la route réunie au même endroit, phase par phase, suivie du quiz de toute la route.
          </p>
          <div class="entree-vue-ensemble-actions">
            <a class="bouton bouton-principal" href="#logigramme-complet">
              Voir le logigramme complet ↓
            </a>
            <a class="bouton bouton-secondaire" href="#quiz-toute-la-route">
              Accéder au quiz de toute la route ↓
            </a>
          </div>
        </div>

        <div role="note" class="entree-vue-ensemble-repere" aria-label="Repères de cette page">
          ${rendreSchemaEntreeSvg()}
          <p class="entree-vue-ensemble-repere-titre">Sur cette page</p>
          <ol class="entree-vue-ensemble-repere-liste">
            <li><a href="#logigramme-complet">Le logigramme complet des cinq phases</a></li>
            <li><a href="#couloirs">${echapperHtml(TEXTES_COULOIRS.titre)}</a></li>
            <li><a href="#quiz-toute-la-route">Quiz de toute la route</a></li>
          </ol>
        </div>
      </div>
    </section>`;
}
