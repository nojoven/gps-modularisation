/**
 * ============================================================================
 *  VUE ÉCLATÉE PROPRE À LA PHASE 2 (CONCEVOIR) — GPS INNOPIA
 * ============================================================================
 *  Découpage « Référentiel → Blocs de compétences → Modules → Objectifs »
 */

import { rendreTableau } from './tableau-modularisation.js?v=9.37';
import { aApproche } from './approche.js?v=9.37';
import { pictogrammeSvg } from './pictogrammes.js?v=9.37';

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne échappée.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Monte la vue éclatée propre à la phase 2 (Concevoir) :
 * 1. Découpage en quatre niveaux (Référentiel → Blocs de compétences → Modules → Objectifs) ;
 * 2. Ouverture du tableau de modularisation feuille par feuille, éclairée par étape.
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 */
export function monterSchemaConcevoir(conteneur) {
  if (!conteneur) {
    return;
  }

  const niveaux = [
    {
      rang: '01',
      titre: 'Référentiel',
      texte: 'Le référentiel complet du diplôme visé : activités, compétences et évaluation.'
    },
    {
      rang: '02',
      titre: 'Blocs de compétences',
      texte: 'Chaque bloc du référentiel est isolé sans perdre le lien avec la certification.'
    },
    {
      rang: '03',
      titre: 'Modules',
      texte: 'Chaque bloc est découpé en modules ordonnancés dans le parcours.'
    },
    {
      rang: '04',
      titre: 'Objectifs',
      texte: 'Chaque module se précise en objectifs pédagogiques, modalités, contenus et ressources.'
    }
  ];

  const niveauxHtml = niveaux
    .map(
      (n, idx) => `
      <div class="schema-niveau" role="listitem" data-schema-element>
        <span class="schema-niveau-rang">${n.rang}</span>
        <h4 class="schema-niveau-titre">${echapperHtml(n.titre)}</h4>
        <p class="schema-niveau-texte">${echapperHtml(n.texte)}</p>
      </div>
      ${
        idx < niveaux.length - 1
          ? `<div class="schema-fleche-flux" aria-hidden="true">
               <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                 <line x1="4" y1="14" x2="21" y2="14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                 <polyline points="15 8 22 14 15 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
               </svg>
             </div>`
          : ''
      }`
    )
    .join('');

  conteneur.innerHTML = `
    <div class="schema-phase-pile" data-anim-schema="concevoir">
      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-2" aria-hidden="true">
            ${pictogrammeSvg('phase-2', { taille: 22 })}
          </span>
          <div>
            <h3>Du référentiel aux objectifs pédagogiques</h3>
            <p>La phase Concevoir décompose la formation en quatre niveaux emboîtés, sans jamais perdre la couverture du référentiel.</p>
          </div>
        </div>
        <div class="schema-niveaux-grille" role="list" aria-label="Quatre niveaux de découpage de la formation">
          ${niveauxHtml}
        </div>
      </div>

      ${rendreTableau()}
    </div>
  `;
  const tableau = conteneur.querySelector('.mod-tableau');
  let suivre;
  let role;
  aApproche(tableau, async () => {
    const { initialiserTableau } = await import('../animations/tableau-modularisation.js?v=9.37');
    suivre = initialiserTableau(tableau);
    suivre(role);
  });
  return id => {
    role = id;
    suivre?.(role);
  };
}
