/**
 * ============================================================================
 *  VUE EN-TÊTE ET PIED DE PAGE COMMUNS — GPS DE LA MODULARISATION INNOP'IA
 * ============================================================================
 *  Injecte l'en-tête commun (nom du site, menu Accueil + 5 phases, marqueur
 *  « Vous êtes ici », interrupteur « Réduire les animations », menu mobile),
 *  le fil d'Ariane et le pied de page sur chacune des six pages.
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
 * Applique l'état « animations réduites » sur la racine HTML et met à jour
 * le bouton interrupteur, puis notifie les scripts d'animation de la page.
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
 * Construit le libellé du marqueur « Vous êtes ici » pour la page courante.
 *
 * @param {string} pageCourante `'accueil'` ou identifiant d'une phase.
 * @returns {string} Libellé lisible par l'utilisateur.
 */
function libellePositionCourante(pageCourante) {
  if (pageCourante === 'accueil') {
    return 'Accueil';
  }
  const phase = phaseParId(pageCourante);
  return phase ? `Phase ${phase.numero} — ${phase.nom}` : 'Accueil';
}

/**
 * Initialise l'en-tête commun, le fil d'Ariane, le pied de page et les
 * interactions associées (menu mobile et interrupteur d'animations).
 *
 * @param {{pageCourante: string}} options Page active (`'accueil'` ou id de phase).
 */
export function initialiserMiseEnPage({ pageCourante }) {
  const conteneurEntete = document.getElementById('entete-site');
  const conteneurAriane = document.getElementById('fil-ariane');
  const conteneurPied = document.getElementById('pied-page');
  const phases = phasesPrincipales();
  const libellePosition = libellePositionCourante(pageCourante);

  if (conteneurEntete) {
    const liensNavigation = [
      { id: 'accueil', libelle: 'Accueil', href: 'index.html' },
      ...phases.map((phase) => ({
        id: phase.id,
        libelle: `${phase.numero}. ${phase.nom}`,
        href: urlDeLaPhase(phase.id)
      }))
    ];

    const itemsHtml = liensNavigation
      .map((item) => {
        const courant = item.id === pageCourante ? ' aria-current="page"' : '';
        return `<li><a class="navigation-lien" href="${item.href}"${courant}>${item.libelle}</a></li>`;
      })
      .join('');

    conteneurEntete.innerHTML = `
      <a class="lien-evitement" href="#contenu-principal">Aller au contenu principal</a>
      <header class="entete">
        <div class="conteneur">
          <div class="entete-barre">
            <a class="entete-marque" href="index.html">
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" fill="#4F46E5"/>
                <circle cx="12" cy="9" r="1.4" fill="#F17127"/>
              </svg>
              <span>GPS de la modularisation · INNOP'IA</span>
            </a>

            <div class="entete-actions">
              <span class="marqueur-position" aria-label="Position actuelle">
                <span aria-hidden="true">●</span>
                Vous êtes ici : ${libellePosition}
              </span>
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

          <nav
            id="navigation-principale"
            class="navigation-principale"
            aria-label="Navigation principale des phases"
          >
            <ul class="navigation-liste">${itemsHtml}</ul>
          </nav>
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
      boutonMenu.textContent = estOuvert ? 'Fermer le menu' : 'Menu';
    });
  }

  if (conteneurAriane) {
    const elementsAriane =
      pageCourante === 'accueil'
        ? '<li aria-current="page">Accueil</li>'
        : `<li><a href="index.html">Accueil</a></li><li aria-current="page">${libellePosition}</li>`;

    conteneurAriane.innerHTML = `
      <nav class="fil-ariane conteneur" aria-label="Fil d'Ariane">
        <ol>${elementsAriane}</ol>
      </nav>
    `;
  }

  if (conteneurPied) {
    conteneurPied.innerHTML = `
      <footer class="pied-page">
        <div class="conteneur">
          <p>
            <strong>GPS de la modularisation INNOP'IA</strong> — Guide pédagogique du consortium.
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
