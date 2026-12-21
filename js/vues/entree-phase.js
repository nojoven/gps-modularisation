/** Bandeau de phase, indépendant des fiches, du kit et des schémas suivants. */
import { echapperHtml } from './echapper-html.js?v=9.37';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=9.37';

/** Produit le titre et les emplacements du suivi de rôle et de la route. */
export function rendreEntreePhase(phase, chapeau) {
  const debut = phase.etapes[0];
  const fin = phase.etapes[phase.etapes.length - 1];
  return `
    <!-- 1. Entrée de phase : bandeau coloré + filtre de rôle + route des 5 phases -->
    <section
      class="section-entree-phase phase-fond-${phase.numero}"
      aria-labelledby="titre-phase-${phase.id}"
    >
      <div class="conteneur">
        <div class="entree-phase-entete">
          <div class="bandeau-phase-meta">
            <span class="bandeau-phase-picto phase-picto-${phase.numero}">
              ${pictogrammeSvg(pictoDeLaPhase(phase.numero), { taille: 22 })}
            </span>
            <span class="bandeau-phase-etiquette phase-texte-${phase.numero}">
              Phase ${phase.numero} sur 5 · Étapes ${debut} à ${fin}
            </span>
          </div>
          <h1 id="titre-phase-${phase.id}" class="entree-phase-titre">
            ${echapperHtml(phase.nom)}
          </h1>
          <p class="chapeau entree-phase-chapeau">${echapperHtml(chapeau)}</p>
        </div>

        <div id="bandeau-role-phase"></div>
        <div id="route-entree-phase" class="route-entree-hote" aria-label="Position de la phase ${echapperHtml(phase.nom)} sur la route des cinq phases"></div>
      </div>
    </section>`;
}
