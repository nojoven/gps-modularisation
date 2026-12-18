/**
 * ============================================================================
 *  VUE ÉCLATÉE PROPRE À LA PHASE 4 (PRODUIRE) — GPS INNOPIA
 * ============================================================================
 *  Boucle « Bac à sable → Recettage → Ajustement → Publication définitive »
 *  (précédée de la conception à l'étape 13), dessinée comme une boucle mais
 *  jouée une seule fois au défilement.
 */

import { ROLES } from '../../donnees/processus.js';
import { etapeParNumero } from '../logique/navigation.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.22';

/**
 * Retourne la couleur officielle d'un rôle.
 *
 * @param {string} idRole Identifiant du rôle.
 * @returns {string} Couleur hexadécimale.
 */
function couleurRole(idRole) {
  return ROLES.find((r) => r.id === idRole)?.couleur ?? '#EFEFFE';
}

/** Retourne le libellé officiel d'un rôle du processus. */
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

  const badgesSortie = etapeParNumero(17).porteurs.map((id) => `
    <span class="badge-role" style="background-color: ${echapperHtml(couleurRole(id))};">
      ${echapperHtml(libelleRole(id))}
    </span>
  `).join('');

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
              <!-- Arc de reprise du recettage (15) vers l’ajustement (16) -->
              <path
                class="schema-trace-svg boucle-produire-arc"
                d="M 330 48 C 380 8, 500 8, 550 48"
                fill="none"
                stroke="#B4500F"
                stroke-width="3"
                stroke-dasharray="7 6"
                stroke-linecap="round"
              />
              <polyline
                points="536 50 550 48 545 36"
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

              <div class="boucle-noeud est-sortie" data-schema-element>
                <span class="boucle-etape-badge">Étape 17 · Sortie</span>
                <h4>Publication définitive</h4>
                <p>2ème publication au catalogue régional et mise en place des liens dans les parcours de formation.</p>
                <div class="boucle-porteurs">${badgesSortie}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
