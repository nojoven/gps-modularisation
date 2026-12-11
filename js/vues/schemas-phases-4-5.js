/**
 * ============================================================================
 *  VUES ÉCLATÉES PROPRES AUX PHASES 4 (PRODUIRE) ET 5 (INTÉGRER)
 * ============================================================================
 *  - Produire : boucle « Bac à sable → Recettage → Ajustement → Publication
 *    définitive » (précédée de la conception), dessinée comme une boucle mais
 *    jouée une seule fois au défilement.
 *  - Intégrer : alignement des trois occurrences de la codification unique
 *    (tableau de modularisation, tableau d'import, LMS) puis arrivée à
 *    destination (étape 20).
 *  - Suite de fin sur Intégrer :
 *      1. « Après l'arrivée » (étapes 21 à 24, Mettre à jour) en cycle fermé
 *         joué une seule fois ;
 *      2. Le logigramme complet rassemblant les cinq rangées officielles ;
 *      3. Le quiz de toute la route (`toute-la-route`).
 */

import { ROLES } from '../../donnees/processus.js';
import { etapesDeLaPhase, roleParId } from '../logique/navigation.js';
import { monterLogigrammeComplet } from './logigramme.js?v=8.0';
import { monterQuiz } from './quiz.js?v=8.0';
import { pictogrammeSvg } from './pictogrammes.js?v=8.0';

/**
 * Retourne la couleur officielle d'un rôle.
 *
 * @param {string} idRole Identifiant du rôle.
 * @returns {string} Couleur hexadécimale.
 */
function couleurRole(idRole) {
  return ROLES.find((r) => r.id === idRole)?.couleur ?? '#EFEFFE';
}

/**
 * Retourne le libellé officiel d'un rôle.
 *
 * @param {string} idRole Identifiant du rôle.
 * @returns {string} Libellé officiel.
 */
function libelleRole(idRole) {
  return ROLES.find((r) => r.id === idRole)?.libelle ?? '';
}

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
 * Monte la vue éclatée propre à la phase 4 (Produire) :
 * Conception (13) → Bac à sable (14) → Recettage (15 ★) → Ajustement (16) →
 * Publication définitive (17), avec arc de reprise dessiné en boucle mais joué
 * une seule fois au défilement.
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 */
export function monterSchemaProduire(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = `
    <div class="schema-phase-pile" data-anim-schema="produire">
      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-4" aria-hidden="true">
            ${pictogrammeSvg('phase-4', { taille: 22 })}
          </span>
          <div>
            <h3>Du bac à sable à la publication définitive</h3>
            <p>Aucune ressource n'est publiée au catalogue sans passage en mode bac à sable, recettage par l'équipe pédagogique et prise en compte de tous les commentaires.</p>
          </div>
        </div>

        <div class="boucle-produire-schema">
          <div class="boucle-produire-entree" data-schema-element>
            <span class="boucle-etape-badge">Étape 13 · Entrée</span>
            <h4>Conception (CAPSULES et NON CAPSULES)</h4>
            <p>
              Produites à partir des feuilles Modules et du prompt Digitalisation, avec recette croisée entre concepteurs.
            </p>
          </div>

          <div class="boucle-produire-cadre">
            <svg
              class="boucle-produire-svg"
              viewBox="0 0 880 76"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              <path
                class="schema-trace-svg"
                d="M 60 58 L 820 58"
                fill="none"
                stroke="#C7C7DA"
                stroke-width="3"
                stroke-linecap="round"
              />
              <!-- Arc de reprise 15 → 16 → retour 14 si des ajustements sont demandés -->
              <path
                class="schema-trace-svg boucle-produire-arc"
                d="M 620 48 C 560 8, 300 8, 220 48"
                fill="none"
                stroke="#B4500F"
                stroke-width="3"
                stroke-dasharray="7 6"
                stroke-linecap="round"
              />
              <polyline
                points="232 39 218 49 235 52"
                fill="none"
                stroke="#B4500F"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <p class="boucle-retour-legende">
              Boucle de qualité : chaque commentaire laissé au recettage (étape 15) déclenche un ajustement (étape 16) avant la publication définitive.
            </p>

            <div class="boucle-produire-grille">
              <div class="boucle-noeud" data-schema-element style="--couleur-case-role: ${echapperHtml(couleurRole('lms'))};">
                <span class="boucle-etape-badge">Étape 14</span>
                <h4>Bac à sable</h4>
                <p>1ère publication en brouillon sur le LMS avec zone de commentaires ouverte et mail M7.</p>
              </div>

              <div class="boucle-noeud est-controle" data-schema-element style="--couleur-case-role: ${echapperHtml(couleurRole('equipe'))};">
                <span class="badge-controle"><span class="losange" aria-hidden="true"></span>Étape 15 · Contrôle</span>
                <h4>Recettage</h4>
                <p>Relecture par l'équipe pédagogique, feuille 04 de la grille qualité et commentaires dans le LMS.</p>
              </div>

              <div class="boucle-noeud" data-schema-element style="--couleur-case-role: ${echapperHtml(couleurRole('concepteur'))};">
                <span class="boucle-etape-badge">Étape 16</span>
                <h4>Ajustement</h4>
                <p>Réajustement des CAPSULES et NON CAPSULES jusqu'à ce que chaque commentaire soit traité.</p>
              </div>

              <div class="boucle-noeud est-sortie" data-schema-element style="--couleur-case-role: ${echapperHtml(couleurRole('lms'))};">
                <span class="boucle-etape-badge">Étape 17 · Sortie</span>
                <h4>Publication définitive</h4>
                <p>2ème publication au catalogue régional et mise en place des liens dans les parcours de formation.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Monte la vue éclatée propre à la phase 5 (Intégrer) :
 * Alignement des trois occurrences de la codification unique (tableau de
 * modularisation, tableau d'import, LMS) puis arrivée à destination (étape 20).
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 */
export function monterSchemaIntegrer(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = `
    <div class="schema-phase-pile" data-anim-schema="integrer">
      <div class="schema-bloc-carte">
        <div class="schema-bloc-entete">
          <span class="schema-bloc-picto phase-picto-5" aria-hidden="true">
            ${pictogrammeSvg('phase-5', { taille: 22 })}
          </span>
          <div>
            <h3>La codification unique : trois supports qui doivent s'aligner</h3>
            <p>Avant la mise en exploitation (étape 20), le pilote vérifie que la même codification relie exactement le tableau, l'import et les ressources publiées sur le LMS.</p>
          </div>
        </div>

        <div class="alignement-codes">
          <div class="alignement-rail" data-code-ligne>
            <div class="alignement-support">
              <span class="alignement-etape">Phases 2 à 4</span>
              <strong>Tableau de modularisation</strong>
            </div>
            <div class="alignement-code-bloc" data-code-jeton>
              <span class="alignement-code-puce">Code module · OP</span>
              <span class="alignement-code-etat">Défini dès la conception</span>
            </div>
          </div>

          <div class="alignement-rail" data-code-ligne>
            <div class="alignement-support">
              <span class="alignement-etape">Étape 19</span>
              <strong>Tableau d'import (feuille 6)</strong>
            </div>
            <div class="alignement-code-bloc" data-code-jeton>
              <span class="alignement-code-puce">Code module · OP</span>
              <span class="alignement-code-etat">Injecté dans l'application INNOPIA</span>
            </div>
          </div>

          <div class="alignement-rail" data-code-ligne>
            <div class="alignement-support">
              <span class="alignement-etape">Étape 17</span>
              <strong>Catalogue LMS</strong>
            </div>
            <div class="alignement-code-bloc" data-code-jeton>
              <span class="alignement-code-puce">Code module · OP</span>
              <span class="alignement-code-etat">Pointe une ressource publiée</span>
            </div>
          </div>

          <div class="alignement-arrivee" data-schema-element>
            <span class="badge-controle"><span class="losange" aria-hidden="true"></span>Étape 20 · Arrivée</span>
            <div>
              <h4>Mise en exploitation de la formation modularisée</h4>
              <p>Rendu POSI et Formation vérifié, codification identique sur les trois supports, chaque ligne importée reliée à une ressource publiée, puis mail M9 au consortium (copie commanditaire).</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Monte les trois sections de fin spécifiques à la page Intégrer :
 * 1. « Après l'arrivée » (étapes 21 à 24 : Mettre à jour, cycle fermé joué une fois) ;
 * 2. « Le logigramme complet des cinq phases » (5 rangées rassemblées) ;
 * 3. « Quiz de toute la route » (`toute-la-route`).
 *
 * @param {HTMLElement|null} conteneur Conteneur de suite de fin dans `phase-gabarit.js`.
 * @returns {{conteneurLogigrammeComplet: HTMLElement|null}} Références pour synchroniser le filtre de rôle.
 */
export function monterSuiteIntegrer(conteneur) {
  if (!conteneur) {
    return { conteneurLogigrammeComplet: null };
  }

  const etapesMaj = etapesDeLaPhase('mettre-a-jour');
  const cartesMajHtml = etapesMaj
    .map((etape) => {
      const porteurs = (etape.porteurs ?? [])
        .map((id) => roleParId(id))
        .filter(Boolean);
      const badges = porteurs
        .map(
          (r) =>
            `<span class="badge-role" style="background-color: ${echapperHtml(r.couleur)};">${echapperHtml(r.libelle)}</span>`
        )
        .join('');
      const actions = (etape.actions ?? [])
        .map((a) => `<li>${echapperHtml(a)}</li>`)
        .join('');
      const moyens = (etape.moyens ?? []).join(' · ');

      return `
        <article class="cycle-maj-carte" data-schema-element>
          <div class="cycle-maj-entete">
            <span class="cycle-maj-num">Étape ${etape.numero}</span>
            <div class="cycle-maj-badges">${badges}</div>
          </div>
          <h4>${echapperHtml(etape.intitule)}</h4>
          <ul class="etape-liste-puces">${actions}</ul>
          <p class="cycle-maj-moyen"><strong>Moyen :</strong> ${echapperHtml(moyens)}</p>
        </article>
      `;
    })
    .join('');

  conteneur.innerHTML = `
    <!-- Section A : Après l'arrivée (étapes 21 à 24) -->
    <section
      id="apres-arrivee"
      class="section-bande section-fond-teinte"
      aria-labelledby="titre-apres-arrivee"
    >
      <div class="conteneur" data-anim-schema="apres-arrivee">
        <p class="section-surtitre">Après la mise en exploitation · Étapes 21 à 24</p>
        <h2 id="titre-apres-arrivee">Après l'arrivée : maintenir la formation à jour</h2>
        <p class="chapeau section-chapeau">
          Une fois la formation en exploitation, un cycle continu de quatre étapes permet de corriger toute anomalie ou obsolescence et de vérifier la conformité catalogue / application tous les trimestres.
        </p>

        <div class="cycle-maj-visuel" aria-hidden="true">
          <svg viewBox="0 0 840 96" class="cycle-maj-svg">
            <rect
              class="schema-trace-svg"
              x="28"
              y="18"
              width="784"
              height="60"
              rx="30"
              fill="none"
              stroke="#4F46E5"
              stroke-width="3"
              stroke-dasharray="10 6"
            />
            <polygon points="220,10 234,18 220,26" fill="#4F46E5" />
            <polygon points="440,10 454,18 440,26" fill="#4F46E5" />
            <polygon points="660,10 674,18 660,26" fill="#4F46E5" />
            <polygon points="420,70 406,78 420,86" fill="#4F46E5" />
          </svg>
          <p class="cycle-maj-legende">
            Cycle fermé : 21 Signalement → 22 Nouvelle version → 23 Validation et retrait de l'ancienne → 24 Revue trimestrielle → retour en 21 si besoin.
          </p>
        </div>

        <div class="cycle-maj-grille">
          ${cartesMajHtml}
        </div>
      </div>
    </section>

    <!-- Section B : Le logigramme complet des 5 phases -->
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
        <div id="hote-logigramme-complet"></div>
      </div>
    </section>

    <!-- Section C : Le quiz de toute la route -->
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
  `;

  const hoteLogiComplet = conteneur.querySelector('#hote-logigramme-complet');
  const hoteQuizComplet = conteneur.querySelector('#hote-quiz-toute-la-route');

  monterLogigrammeComplet(hoteLogiComplet);
  monterQuiz(hoteQuizComplet, {
    identifiant: 'toute-la-route',
    titre: 'Quiz de toute la route — Les 5 phases',
    phaseNumero: 5
  });

  return { conteneurLogigrammeComplet: hoteLogiComplet };
}
