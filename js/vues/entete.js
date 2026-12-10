/**
 * ============================================================================
 *  VUE EN-TÊTE ET PIED DE PAGE COMMUNS — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Injecte l'en-tête commun sur une ligne (titre « GPS de la modularisation ·
 *  INNOPIA », menu dont l'élément actif tient lieu de marqueur de position,
 *  numéro et couleur pour chaque phase, interrupteur « Réduire les animations »,
 *  version mobile), le fil d'Ariane sur les pages de phase uniquement, et le
 *  pied de page sur chacune des six pages.
 */

import {
  phasesPrincipales,
  phaseParId,
  urlDeLaPhase
} from '../logique/navigation.js';
import {
  lireAnimationsReduites,
  ecrireAnimationsReduites
} from '../logique/stockage.js';
import { pictogrammeSvg } from './pictogrammes.js';

/**
 * Détermine l'état initial de la préférence « Réduire les animations » :
 * choix explicite mémorisé dans localStorage, ou sinon réglage du système.
 *
 * @returns {boolean} `true` si les animations doivent être réduites.
 */
function etatInitialAnimations() {
  const memorise = lireAnimationsReduites();
  if (memorise !== null) {
    return memorise;
  }
  return Boolean(
    window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Applique l'état « animations réduites » sur la racine HTML, met à jour
 * l'interrupteur et notifie les scripts d'animation de la page.
 *
 * @param {boolean} actif `true` pour réduire les animations.
 * @param {HTMLButtonElement|null} bouton Bouton interrupteur de l'en-tête.
 */
function appliquerPreferenceAnimations(actif, bouton) {
  document.documentElement.classList.toggle('animations-reduites', actif);
  if (bouton) {
    bouton.setAttribute('aria-pressed', String(actif));
    bouton.textContent = actif
      ? 'Animations réduites : activé'
      : 'Réduire les animations';
  }
  window.dispatchEvent(
    new CustomEvent('gps:animations-changees', { detail: { reduites: actif } })
  );
}

/**
 * Initialise l'en-tête commun, le fil d'Ariane (pages de phase seulement)
 * et le pied de page.
 *
 * @param {{pageCourante: string}} options `'accueil'` ou id de phase (`cadrer`…).
 */
export function initialiserMiseEnPage({ pageCourante }) {
  const conteneurEntete = document.getElementById('entete-site');
  const conteneurAriane = document.getElementById('fil-ariane');
  const conteneurPied = document.getElementById('pied-page');
  const phases = phasesPrincipales();

  if (conteneurEntete) {
    const accueilActif = pageCourante === 'accueil' ? ' aria-current="page"' : '';
    const itemsPhasesHtml = phases
      .map((phase) => {
        const courant = phase.id === pageCourante ? ' aria-current="page"' : '';
        return `
          <li>
            <a
              class="navigation-lien navigation-lien-phase navigation-phase-${phase.numero}"
              href="${urlDeLaPhase(phase.id)}"${courant}
            >
              <span class="navigation-pastille" style="background-color: var(--phase-${phase.numero});" aria-hidden="true"></span>
              <span>${phase.numero}. ${phase.nom}</span>
            </a>
          </li>`;
      })
      .join('');

    conteneurEntete.innerHTML = `
      <a class="lien-evitement" href="#contenu-principal">Aller au contenu principal</a>
      <header class="entete">
        <div class="conteneur entete-barre">
          <a class="entete-marque" href="index.html">
            <span class="entete-icone" aria-hidden="true">
              ${pictogrammeSvg('marqueur', { taille: 20 })}
            </span>
            <span>GPS de la modularisation · INNOPIA</span>
          </a>

          <nav
            id="navigation-principale"
            class="navigation-principale"
            aria-label="Navigation principale"
          >
            <ul class="navigation-liste">
              <li>
                <a class="navigation-lien" href="index.html"${accueilActif}>Accueil</a>
              </li>
              ${itemsPhasesHtml}
            </ul>
          </nav>

          <div class="entete-actions">
            <button
              type="button"
              id="bouton-animations"
              class="bouton-animations"
              aria-pressed="false"
            >
              Réduire les animations
            </button>
            <button
              type="button"
              id="bouton-menu-mobile"
              class="bouton-menu-mobile"
              aria-expanded="false"
              aria-controls="navigation-principale"
            >
              Menu
            </button>
          </div>
        </div>
      </header>
    `;

    const boutonAnimations = document.getElementById('bouton-animations');
    let animationsReduites = etatInitialAnimations();
    appliquerPreferenceAnimations(animationsReduites, boutonAnimations);

    boutonAnimations?.addEventListener('click', () => {
      animationsReduites = !animationsReduites;
      ecrireAnimationsReduites(animationsReduites);
      appliquerPreferenceAnimations(animationsReduites, boutonAnimations);
    });

    const boutonMenu = document.getElementById('bouton-menu-mobile');
    const nav = document.getElementById('navigation-principale');
    boutonMenu?.addEventListener('click', () => {
      const estOuvert = nav?.classList.toggle('est-ouverte') ?? false;
      boutonMenu.setAttribute('aria-expanded', String(estOuvert));
      boutonMenu.textContent = estOuvert ? 'Fermer' : 'Menu';
    });
  }

  // Fil d'Ariane : uniquement sur les pages de phase, jamais sur l'accueil
  if (conteneurAriane) {
    if (pageCourante === 'accueil') {
      conteneurAriane.innerHTML = '';
    } else {
      const phase = phaseParId(pageCourante);
      const libelle = phase ? `Phase ${phase.numero} — ${phase.nom}` : '';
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

  if (conteneurPied) {
    conteneurPied.innerHTML = `
      <footer class="pied-page">
        <div class="conteneur">
          <p>
            <strong>GPS de la modularisation INNOPIA</strong> — Guide pédagogique des quatre centres du consortium.
          </p>
          <p>
            Votre progression et vos préférences sont enregistrées uniquement dans ce navigateur :
            rien n'est synchronisé entre appareils et aucune donnée personnelle n'est collectée.
          </p>
        </div>
      </footer>
    `;
  }
}
