/**
 * ============================================================================
 *  VUE ÉCLATÉE PROPRE À LA PHASE 4 (PRODUIRE) — GPS INNOPIA
 * ============================================================================
 *  Boucle « Bac à sable → Recettage → Ajustement → Publication définitive »
 *  (précédée de la conception à l'étape 13), reliée de carte en carte et
 *  jouée une seule fois au défilement.
 */

import { ROLES } from '../../donnees/processus.js?v=9.32';
import { etapeParNumero } from '../logique/navigation.js?v=9.32';
import { pictogrammeSvg } from './pictogrammes.js?v=9.32';

/**
 * Retourne la couleur officielle d'un rôle.
 *
 * @param {string} idRole Identifiant du rôle.
 * @returns {string} Couleur hexadécimale.
 */
function couleurRole(idRole) {
  return ROLES.find((r) => r.id === idRole)?.couleur ?? 'var(--phase-4-fond)';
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
 * Publication définitive (17), avec transmission des commentaires de 15 à 16.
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
            <p class="boucle-retour-legende">
              Boucle de qualité : chaque commentaire laissé au recettage (étape 15) déclenche un ajustement (étape 16) avant la publication définitive.
            </p>

            <div class="boucle-produire-grille">
              <div class="boucle-noeud" data-schema-element data-teinte="lms">
                <span class="boucle-etape-badge">Étape 14</span>
                <h4>Bac à sable</h4>
                <p>1ère publication en brouillon sur le LMS avec zone de commentaires ouverte et mail M7.</p>
              </div>

              <div class="boucle-liaison" aria-hidden="true">
                <span class="boucle-fleche" data-liaison="14-15"></span>
              </div>

              <div class="boucle-noeud est-controle" data-schema-element data-teinte="equipe">
                <span class="badge-controle"><span class="losange" aria-hidden="true"></span>Étape 15 · Contrôle</span>
                <h4>Recettage</h4>
                <p>Relecture par l'équipe pédagogique, feuille 04 de la grille qualité et commentaires dans le LMS.</p>
              </div>

              <div class="boucle-liaison" aria-hidden="true">
                <span class="boucle-fleche" data-liaison="15-16"></span>
                <span class="boucle-fleche boucle-commentaire" data-liaison="15-16"><span>commentaire</span></span>
              </div>

              <div class="boucle-noeud" data-schema-element data-teinte="concepteur">
                <span class="boucle-etape-badge">Étape 16</span>
                <h4>Ajustement</h4>
                <p>Réajustement des CAPSULES et NON CAPSULES jusqu'à ce que chaque commentaire soit traité.</p>
              </div>

              <div class="boucle-liaison" aria-hidden="true">
                <span class="boucle-fleche" data-liaison="16-17"></span>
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
