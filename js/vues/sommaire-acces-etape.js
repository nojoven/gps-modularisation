/**
 * ============================================================================
 *  CONTRÔLEUR « ALLER À L'ÉTAPE (1 À 20) » — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Gère la saisie, la validation neutre et le saut direct (local ou vers une
 *  autre page de phase) dans le champ d'accès direct du panneau Sommaire.
 */

import { resoudreAccesEtape } from '../logique/sommaire.js?v=9.29';

/**
 * Branche les événements du champ « Aller à l'étape (1 à 20) ».
 *
 * @param {object} options Références DOM et callbacks du sommaire parent.
 * @param {HTMLInputElement|null} options.champEtape Champ numérique.
 * @param {HTMLButtonElement|null} options.boutonAllerEtape Bouton « Aller ».
 * @param {HTMLElement|null} options.messageEtape Zone d'erreur neutre.
 * @param {string|null} options.pageCourante Identifiant de la page courante.
 * @param {() => boolean} options.estAnimationReduite Indique si le défilement doit être instantané.
 * @param {() => void} options.avantSautLocal Action exécutée avant un saut sur la même page (ex. fermer le tiroir).
 */
export function brancherAccesDirectEtape({
  champEtape,
  boutonAllerEtape,
  messageEtape,
  pageCourante,
  estAnimationReduite,
  avantSautLocal
}) {
  if (!champEtape || !messageEtape) {
    return;
  }

  const executerAccesEtape = () => {
    const res = resoudreAccesEtape(champEtape.value, pageCourante);
    if (!res.valide) {
      messageEtape.textContent = res.message;
      messageEtape.hidden = false;
      champEtape.setAttribute('aria-invalid', 'true');
      champEtape.focus();
      return;
    }

    messageEtape.hidden = true;
    messageEtape.textContent = '';
    champEtape.removeAttribute('aria-invalid');
    champEtape.value = '';

    const logigrammeMobile = pageCourante === 'vue-ensemble' && matchMedia('(max-width: 640px)').matches;
    if (res.surPageCourante || logigrammeMobile) {
      avantSautLocal();
      window.dispatchEvent(
        new CustomEvent('gps:ouvrir-etape', { detail: { numero: res.numero } })
      );
      const cible = logigrammeMobile
        ? document.querySelector(`[data-logi-etape="${res.numero}"]`)
        : document.getElementById(res.ancre);
      if (cible) {
        cible.scrollIntoView({
          behavior: estAnimationReduite() ? 'auto' : 'smooth',
          block: 'start'
        });
        if (!logigrammeMobile && !cible.hasAttribute('tabindex')) {
          cible.setAttribute('tabindex', '-1');
        }
        cible.focus({ preventScroll: true });
      }
      return;
    }

    window.location.href = res.url;
  };

  boutonAllerEtape?.addEventListener('click', executerAccesEtape);
  champEtape.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Enter') {
      evenement.preventDefault();
      executerAccesEtape();
    }
  });
  champEtape.addEventListener('input', () => {
    if (!messageEtape.hidden) {
      messageEtape.hidden = true;
      champEtape.removeAttribute('aria-invalid');
    }
  });
}
