/** Rendu et état accessible de la commande de lecture des deux routes GPS. */
import { pictogrammeSvg } from './pictogrammes.js?v=9.35';

/** Renvoie le bouton masqué jusqu'à la prise en compte des préférences de mouvement. */
export function rendreBoutonLectureRoute() {
  return `
    <button
      type="button"
      class="bouton-icone route-hero-pause"
      data-action="pause-route"
      aria-pressed="false"
      aria-label="Mettre en pause l'animation"
      title="Mettre en pause l'animation"
      data-infobulle="Mettre en pause"
      hidden
    >
      ${pictogrammeSvg('pause', { taille: 15 })}
    </button>`;
}

/**
 * Met à jour l'icône, l'infobulle, `aria-pressed` et le nom accessible du
 * bouton de lecture.
 *
 * @param {HTMLButtonElement|null} bouton Bouton de lecture.
 * @param {boolean} enPause `true` si l'animation est en pause.
 */
export function actualiserBoutonLectureRoute(bouton, enPause) {
  if (!bouton) {
    return;
  }
  const libelle = enPause
    ? "Lancer l'animation"
    : "Mettre en pause l'animation";
  const infobulle = enPause ? 'Lancer' : 'Mettre en pause';
  bouton.setAttribute('aria-pressed', String(enPause));
  bouton.setAttribute('aria-label', libelle);
  bouton.setAttribute('title', libelle);
  bouton.setAttribute('data-infobulle', infobulle);
  bouton.innerHTML = pictogrammeSvg(enPause ? 'lecture' : 'pause', {
    taille: 15
  });
}
