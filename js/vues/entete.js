/**
 * ============================================================================
 *  VUE EN-TÊTE FIXE ET FIL D'ARIANE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Injecte sur les huit pages l'en-tête fixe sur une ligne (`innopia-horizontal.svg`,
 *  huit onglets colorés ≥ 16 px, logos partenaires Région & CCI, interrupteur
 *  d'animations ≥ 16 px et menu mobile) ainsi que le fil d'Ariane sur la page
 *  La modularisation, les cinq pages de phase et Vue d'ensemble (jamais sur l'accueil).
 */

import {
  phasesPrincipales,
  phaseParId,
  urlDeLaPhase
} from '../logique/navigation.js?v=9.36';
import {
  lireAnimationsReduites,
  ecrireAnimationsReduites
} from '../logique/stockage.js?v=9.36';
import { pictogrammeSvg } from './pictogrammes.js?v=9.36';

/**
 * Applique l'état « animations réduites » sur la racine HTML, met à jour
 * l'interrupteur à curseur glissant et notifie la page via `gps:animations-changees`.
 *
 * @param {boolean} appareil Réduction imposée par le système.
 * @param {boolean} reduites `true` pour réduire les animations, `false` pour les activer.
 * @param {HTMLButtonElement|null} bouton Interrupteur de l'en-tête.
 */
function appliquerPreferenceAnimations(appareil, reduites, bouton) {
  const activees = !reduites;
  document.documentElement.classList.toggle('animations-reduites', reduites);
  if (bouton) {
    const texte = appareil
      ? "Animations réduites par le réglage de l'appareil"
      : activees ? 'Animations : activées' : 'Animations : réduites';
    bouton.disabled = appareil;
    bouton.setAttribute('aria-pressed', String(activees));
    bouton.classList.toggle('est-active', activees);
    bouton.setAttribute(
      'title',
      appareil ? texte : activees
        ? 'Cliquer pour réduire les animations'
        : 'Cliquer pour réactiver les animations'
    );
    const libelleEl = bouton.querySelector('[data-libelle-animations]');
    if (libelleEl) {
      libelleEl.textContent = texte;
    }
  }
  window.dispatchEvent(
    new CustomEvent('gps:animations-changees', { detail: { reduites } })
  );
}

/**
 * Monte l'en-tête fixe commun dans `#entete-site` et le fil d'Ariane dans
 * `#fil-ariane` (toutes pages sauf l'accueil).
 *
 * @param {{pageCourante: string}} options `'accueil'`, `'modularisation'`, `'vue-ensemble'` ou id de phase (`cadrer`…).
 */
export function monterEnteteEtAriane({ pageCourante }) {
  const conteneurEntete = document.getElementById('entete-site');
  const conteneurAriane = document.getElementById('fil-ariane');
  const phases = phasesPrincipales();

  if (conteneurEntete) {
    const accueilActif = pageCourante === 'accueil' ? ' aria-current="page"' : '';
    const modularisationActive =
      pageCourante === 'modularisation' ? ' aria-current="page"' : '';
    const vueEnsembleActive =
      pageCourante === 'vue-ensemble' ? ' aria-current="page"' : '';
    const itemsPhasesHtml = phases
      .map((phase) => {
        const courant = phase.id === pageCourante ? ' aria-current="page"' : '';
        return `
          <li>
            <a
              class="navigation-onglet navigation-phase-${phase.numero}"
              href="${urlDeLaPhase(phase.id)}"${courant}
            >
              <span class="navigation-pastille" aria-hidden="true"></span>
              <span class="navigation-numero">${phase.numero}.</span>
              <span>${phase.nom}</span>
            </a>
          </li>`;
      })
      .join('');

    conteneurEntete.innerHTML = `
      <a class="lien-evitement" href="#contenu-principal">Aller au contenu principal</a>
      <header class="entete" id="entete-barre-fixe">
        <div class="conteneur entete-barre">
          <a class="entete-marque" href="index.html" aria-label="INNOPIA — GPS de la modularisation, retour à l'accueil">
            <img
              class="entete-logo-innopia"
              src="images/logos/innopia-horizontal.svg"
              width="1280"
              height="151"
              alt="INNOPIA"
            >
          </a>

          <button
            type="button"
            id="bouton-menu-mobile"
            class="bouton-menu-mobile"
            aria-expanded="false"
            aria-controls="navigation-principale"
            aria-label="Ouvrir le menu"
          >
            ${pictogrammeSvg('menu', { taille: 18 })}
            <span>Menu</span>
          </button>

          <nav
            id="navigation-principale"
            class="navigation-principale"
            aria-label="Navigation principale"
          >
            <ul class="navigation-liste">
              <li>
                <a class="navigation-onglet navigation-accueil" href="index.html"${accueilActif}>Accueil</a>
              </li>
              <li>
                <a class="navigation-onglet navigation-modularisation" href="modularisation.html"${modularisationActive}>Modularisation</a>
              </li>
              ${itemsPhasesHtml}
              <li>
                <a class="navigation-onglet navigation-vue-ensemble" href="vue-ensemble.html"${vueEnsembleActive}>Vue d'ensemble</a>
              </li>
            </ul>

            <div class="entete-partenaires" aria-label="Partenaires institutionnels">
              <img
                class="entete-logo-region"
                src="images/logos/region-normandie.png"
                width="370"
                height="311"
                alt="Région Normandie"
              >
              <img
                class="entete-logo-cci"
                src="images/logos/cci-normandie.png"
                width="132"
                height="30"
                alt="CCI Normandie"
              >
            </div>

            <button
              type="button"
              id="bouton-animations"
              class="interrupteur-animations est-active"
              aria-pressed="true"
            >
              <span class="interrupteur-libelle" data-libelle-animations>Animations : activées</span>
              <span class="interrupteur-piste" aria-hidden="true">
                <span class="interrupteur-curseur"></span>
              </span>
            </button>

            <div class="menu-mobile-partenaires" aria-label="Partenaires institutionnels">
              <img
                class="entete-logo-region"
                src="images/logos/region-normandie.png"
                width="370"
                height="311"
                alt="Région Normandie"
              >
              <img
                class="entete-logo-cci"
                src="images/logos/cci-normandie.png"
                width="132"
                height="30"
                alt="CCI Normandie"
              >
            </div>
          </nav>
        </div>
      </header>
    `;

    const enteteEl = document.getElementById('entete-barre-fixe');
    const actualiserOmbre = () => {
      if (enteteEl) {
        enteteEl.classList.toggle('est-defilee', window.scrollY > 8);
      }
    };
    actualiserOmbre();
    window.addEventListener('scroll', actualiserOmbre, { passive: true });

    const boutonAnimations = document.getElementById('bouton-animations');
    const systeme = window.matchMedia('(prefers-reduced-motion: reduce)');
    let preference = lireAnimationsReduites() ?? false;
    const actualiser = () => appliquerPreferenceAnimations(
      systeme.matches, systeme.matches || preference, boutonAnimations
    );
    systeme.addEventListener('change', actualiser);
    actualiser();

    boutonAnimations?.addEventListener('click', () => {
      preference = !preference;
      ecrireAnimationsReduites(preference);
      actualiser();
    });

    const boutonMenu = document.getElementById('bouton-menu-mobile');
    const nav = document.getElementById('navigation-principale');
    boutonMenu?.addEventListener('click', () => {
      const estOuvert = nav?.classList.toggle('est-ouverte') ?? false;
      boutonMenu.setAttribute('aria-expanded', String(estOuvert));
      boutonMenu.setAttribute('aria-label', estOuvert ? 'Fermer le menu' : 'Ouvrir le menu');
      boutonMenu.innerHTML = `${pictogrammeSvg(estOuvert ? 'fermer' : 'menu', { taille: 18 })}<span>${estOuvert ? 'Fermer' : 'Menu'}</span>`;
    });
    conteneurEntete.addEventListener('keydown', evenement => {
      if (evenement.key !== 'Escape' || !nav.classList.contains('est-ouverte')) return;
      evenement.preventDefault();
      boutonMenu.click();
      boutonMenu.focus();
    });
  }

  // Fil d'Ariane : sur La modularisation, les pages de phase et Vue d'ensemble, jamais sur l'accueil
  if (conteneurAriane) {
    if (pageCourante === 'accueil') {
      conteneurAriane.innerHTML = '';
    } else {
      const phase = phaseParId(pageCourante);
      const libelle =
        pageCourante === 'modularisation'
          ? 'La modularisation'
          : pageCourante === 'vue-ensemble'
            ? "Vue d'ensemble"
            : phase
              ? `Phase ${phase.numero} — ${phase.nom}`
              : '';
      conteneurAriane.innerHTML = `
        <nav class="fil-ariane conteneur" aria-label="Fil d'Ariane">
          <ol>
            <li><a href="index.html">Accueil</a></li>
            <li aria-current="page">${libelle}</li>
          </ol>
        </nav>
      `;
    }
  }
}
