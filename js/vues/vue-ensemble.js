/**
 * ============================================================================
 *  VUE DE LA PAGE « VUE D'ENSEMBLE » (vue-ensemble.html) — GPS INNOPIA
 * ============================================================================
 *  Monte la page Vue d'ensemble :
 *  1. Entrée sombre courte faisant le lien avec la phase 5 (Intégrer) ;
 *  2. Le suivi de rôle, le logigramme complet et la fiche du rôle suivi ;
 *  3. Les couloirs de rôles puis le quiz de toute la route (`toute-la-route`) ;
 *  4. Navigation de fin vers Intégrer et l'accueil.
 */

import { rendreCouloirs } from './couloirs.js?v=9.23';
import { TEXTES_COULOIRS } from '../../donnees/couloirs.js?v=9.23';
import { echapperHtml } from './accueil-roles-rendu.js?v=9.23';
import { construireFicheRole } from '../logique/fiche-role.js?v=9.23';
import { rendreFicheRoleHtml } from './fiche-role.js?v=9.23';
import {
  monterLogigrammeComplet,
  surlignerRoleLogigramme
} from './logigramme.js?v=9.23';
import { monterQuiz } from './quiz.js?v=9.23';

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
      viewBox="0 0 420 74"
      role="img"
      aria-label="Cinq phases de Cadrer à Intégrer et six postes de contrôle en losange aux étapes 5, 8, 11, 15, 18 et 20"
    >
      <rect x="8" y="24" width="66" height="8" rx="4" fill="var(--couleur-texte-secondaire-sombre)" />
      <rect x="82" y="24" width="84" height="8" rx="4" fill="var(--couleur-texte-secondaire-sombre)" />
      <rect x="174" y="24" width="76" height="8" rx="4" fill="var(--couleur-texte-secondaire-sombre)" />
      <rect x="258" y="24" width="84" height="8" rx="4" fill="var(--couleur-texte-secondaire-sombre)" />
      <rect x="350" y="24" width="62" height="8" rx="4" fill="var(--couleur-texte-secondaire-sombre)" />

      <g transform="translate(116,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(158,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(220,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(300,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(362,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>
      <g transform="translate(402,28) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="var(--couleur-orange-picto)" /></g>

      <g font-family="Source Sans 3, system-ui, sans-serif" font-size="13" font-weight="700" fill="#F8F8FC" text-anchor="middle">
        <text x="41" y="58">1</text>
        <text x="124" y="58">2</text>
        <text x="212" y="58">3</text>
        <text x="300" y="58">4</text>
        <text x="381" y="58">5</text>
      </g>
      <g font-family="Source Sans 3, system-ui, sans-serif" font-size="11" font-weight="700" fill="var(--couleur-texte-secondaire-sombre)" text-anchor="middle">
        <text x="116" y="13">5</text>
        <text x="158" y="13">8</text>
        <text x="220" y="13">11</text>
        <text x="300" y="13">15</text>
        <text x="362" y="13">18</text>
        <text x="402" y="13">20</text>
      </g>
    </svg>
  `;
}

/**
 * Monte le contenu complet de `vue-ensemble.html` dans `#vue-ensemble-racine`.
 *
 * @param {HTMLElement|null} conteneur Élément hôte principal.
 */
export function monterPageVueEnsemble(conteneur) {
  if (!conteneur) {
    return;
  }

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

        <aside class="entree-vue-ensemble-repere" aria-label="Repères de cette page">
          ${rendreSchemaEntreeSvg()}
          <p class="entree-vue-ensemble-repere-titre">Sur cette page</p>
          <ol class="entree-vue-ensemble-repere-liste">
            <li><a href="#logigramme-complet">Le logigramme complet des cinq phases</a></li>
            <li><a href="#couloirs">${echapperHtml(TEXTES_COULOIRS.titre)}</a></li>
            <li><a href="#quiz-toute-la-route">Quiz de toute la route</a></li>
          </ol>
        </aside>
      </div>
    </section>

    <!-- 2. Le logigramme complet des 5 phases -->
    <section
      id="logigramme-complet"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-logigramme-complet"
    >
      <div class="conteneur">
        <p class="section-surtitre">Vue d'ensemble des 20 étapes</p>
        <h2 id="titre-logigramme-complet">Le logigramme complet des cinq phases</h2>
        <p class="chapeau section-chapeau">
          Les cinq rangées réunies au même endroit : cliquez sur n'importe quelle case pour ouvrir directement l'étape correspondante.
        </p>
        <div id="bandeau-role-ensemble"></div>
        <div id="hote-logigramme-complet"></div>
        <div id="fiche-role-ensemble" class="role-synthese"></div>
      </div>
    </section>

    ${rendreCouloirs()}

    <!-- 3. Le quiz de toute la route -->
    <section
      id="quiz-toute-la-route"
      class="section-bande section-fond-page"
      aria-label="Quiz de toute la route"
    >
      <div class="conteneur">
        <p class="section-surtitre">Bilan de l'itinéraire</p>
        <h2>Quiz de toute la route</h2>
        <p class="chapeau section-chapeau">
          Questions générales et deux questions par phase pour vérifier que vous maîtrisez l'ensemble du processus, de Cadrer jusqu'à la mise en exploitation.
        </p>
        <div id="hote-quiz-toute-la-route"></div>
      </div>
    </section>

    <!-- 4. Navigation de fin de page -->
    <section
      class="section-bande section-fond-teinte"
      aria-label="Poursuivre la navigation"
    >
      <div class="conteneur">
        <nav class="nav-phase-bas" aria-label="Navigation de fin de vue d'ensemble">
          <a class="bouton bouton-secondaire" href="phase-5-integrer.html">
            ← Phase 5 : Intégrer
          </a>
          <a class="bouton bouton-principal" href="index.html">
            Revenir à l'accueil →
          </a>
        </nav>
      </div>
    </section>
  `;

  const hoteLogiComplet = conteneur.querySelector('#hote-logigramme-complet');
  const hoteQuizComplet = conteneur.querySelector('#hote-quiz-toute-la-route');

  monterLogigrammeComplet(hoteLogiComplet);
  monterQuiz(hoteQuizComplet, {
    identifiant: 'toute-la-route',
    titre: 'Quiz de toute la route — Les 5 phases',
    phaseNumero: 5
  });
}

/**
 * Identifie les interventions par leur texte et affiche la fiche sous le logigramme.
 * @param {HTMLElement} conteneur Racine de Vue d'ensemble.
 * @param {object|null} resume Résumé du rôle suivi ou null à l'état neutre.
 * @returns {void}
 */
export function actualiserRoleVueEnsemble(conteneur, resume) {
  const logigramme = conteneur.querySelector('#hote-logigramme-complet');
  const fiche = conteneur.querySelector('#fiche-role-ensemble');
  surlignerRoleLogigramme(logigramme, resume?.numerosPrincipaux ?? []);
  logigramme.querySelectorAll('.suivi-repere').forEach(repere => repere.remove());
  if (!resume) {
    fiche.innerHTML = `<a href="#selecteur-role-phase">Choisissez un rôle dans le bandeau</a> pour consulter sa fiche.`;
    return;
  }

  logigramme.querySelectorAll('.est-etape-du-role .logi-case-entete').forEach(entete => {
    const repere = document.createElement('span');
    repere.className = 'suivi-repere';
    repere.textContent = 'Votre étape';
    entete.append(repere);
  });
  fiche.innerHTML = rendreFicheRoleHtml(construireFicheRole(resume.role.id));
  // Le suivi est déjà actif et se pilote depuis le bandeau.
  fiche.querySelector('.fiche-suivi').remove();
}
