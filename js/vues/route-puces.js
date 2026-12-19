/** Boutons numérotés de la route complète. Le losange reste dans la cible carrée. */
import { echapperHtml } from './accueil-roles-rendu.js?v=9.26';
import { pictogrammeSvg } from './pictogrammes.js?v=9.26';

/**
 * Rend les étapes d'une phase en conservant le nom complet pour le lecteur d'écran.
 * @param {Array<object>} points Étapes du modèle de route.
 * @returns {string} Liste des boutons à insérer dans la phase.
 */
export function rendrePucesEtapes(points) {
  return points.map((point) => {
    const controle = point.estPointDeControle;
    const nom = echapperHtml(`Étape ${point.numero}, ${point.intitule}${controle ? ', poste de contrôle' : ''}`);
    return `
      <li class="route-puce-item">
        <button type="button" class="route-puce ${controle ? 'route-puce-controle' : 'route-puce-etape'}"
          data-etape="${point.numero}"
          aria-pressed="false" aria-label="${nom}" title="${nom}">
          ${point.numero}
          ${pictogrammeSvg('marqueur', { taille: 16, classe: 'route-puce-repere' })}
        </button>
      </li>`;
  }).join('');
}

/**
 * Affiche sous le tracé les phases du modèle, ou celles du quiz sans navigation.
 * @param {Array<object>} phases Phases numérotées avec leur éventuel lien.
 * @param {number|null} active Numéro de la phase du quiz, absent sur la vue globale.
 * @returns {string} Pastilles HTML dans l'ordre de la route.
 */
export function rendrePastilles(phases, active = null) {
  const pastilles = phases.map(({ numero, nom, href, estActive }) => {
    const courant = estActive || active === numero ? ' aria-current="page"' : '';
    const style = `style="--trace:var(--phase-${numero});--texte:var(--phase-${numero}-texte)"`;
    const libelle = `${numero}. ${echapperHtml(nom)}`;
    return href
      ? `<a href="${echapperHtml(href)}" ${style}${courant}>${libelle}</a>`
      : `<span ${style}${courant}>${libelle}</span>`;
  });
  return `<div class="route-pastilles">${pastilles.join('')}</div>`;
}
