/** Boutons numérotés de la route complète. Le losange reste dans la cible carrée. */
import { echapperHtml } from './accueil-roles-rendu.js?v=9.19';
import { pictogrammeSvg } from './pictogrammes.js?v=9.19';

/**
 * Rend les étapes d'une phase en conservant le nom complet pour le lecteur d'écran.
 * @param {Array<object>} points Étapes du modèle de route.
 * @param {string} couleur Couleur du tronçon.
 * @returns {string} Liste des boutons à insérer dans la phase.
 */
export function rendrePucesEtapes(points, couleur) {
  return points.map((point) => {
    const controle = point.estPointDeControle;
    const nom = echapperHtml(`Étape ${point.numero}, ${point.intitule}${controle ? ', poste de contrôle' : ''}`);
    return `
      <li class="route-puce-item">
        <button type="button" class="route-puce ${controle ? 'route-puce-controle' : 'route-puce-etape'}"
          style="--couleur-troncon: ${echapperHtml(couleur)}" data-etape="${point.numero}"
          aria-pressed="false" aria-label="${nom}" title="${nom}">
          ${point.numero}
          ${pictogrammeSvg('marqueur', { taille: 16, classe: 'route-puce-repere' })}
        </button>
      </li>`;
  }).join('');
}
