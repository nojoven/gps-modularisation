/**
 * ============================================================================
 *  VUE EN-TÊTE ET PIED DE PAGE COMMUNS — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Injecte :
 *  - l'en-tête fixe sur une ligne (marque GPS + INNOPIA à gauche, onglets des
 *    6 pages au centre avec pastille colorée et numéro, icône « Réduire les
 *    animations » avec infobulle à droite, ombre au défilement, menu mobile) ;
 *  - le fil d'Ariane sur les pages de phase uniquement ;
 *  - le pied de page sombre (#191929) en trois colonnes (INNOPIA + REGLE_IA,
 *    liens colorés des six pages, mention stockage local).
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
import { EN_BREF, REGLE_IA } from '../../donnees/innopia.js';
import { pictogrammeSvg } from './pictogrammes.js?v=5.0';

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
 * le bouton icône (icône, infobulle, nom accessible) et notifie la page.
 *
 * @param {boolean} actif `true` pour réduire les animations.
 * @param {HTMLButtonElement|null} bouton Bouton icône de l'en-tête.
 */
function appliquerPreferenceAnimations(actif, bouton) {
  document.documentElement.classList.toggle('animations-reduites', actif);
  if (bouton) {
    const libelle = actif
      ? 'Animations réduites (cliquer pour réactiver)'
      : 'Réduire les animations';
    bouton.setAttribute('aria-pressed', String(actif));
    bouton.setAttribute('aria-label', libelle);
    bouton.setAttribute('title', libelle);
    bouton.setAttribute('data-infobulle', libelle);
    bouton.innerHTML = pictogrammeSvg(
      actif ? 'animations-reduites' : 'animations',
      { taille: 19 }
    );
  }
  window.dispatchEvent(
    new CustomEvent('gps:animations-changees', { detail: { reduites: actif } })
  );
}

/**
 * Raccourcit `EN_BREF` (issu de `donnees/innopia.js`) en une phrase unique
 * fidèle pour le pied de page.
 *
 * @returns {string} Présentation d'INNOPIA en une phrase.
 */
function presentationUnePhrase() {
  return EN_BREF.replace('. Elle vise', ' visant');
}

/**
 * Initialise l'en-tête commun fixe, le fil d'Ariane (pages de phase seulement)
 * et le pied de page sombre en trois colonnes.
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
              class="navigation-onglet navigation-phase-${phase.numero}"
              href="${urlDeLaPhase(phase.id)}"${courant}
            >
              <span class="navigation-pastille" style="background-color: var(--phase-${phase.numero});" aria-hidden="true"></span>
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
          <a class="entete-marque" href="index.html">
            <span class="entete-icone" aria-hidden="true">
              ${pictogrammeSvg('marqueur', { taille: 18 })}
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
                <a class="navigation-onglet navigation-accueil" href="index.html"${accueilActif}>Accueil</a>
              </li>
              ${itemsPhasesHtml}
            </ul>
          </nav>

          <div class="entete-actions">
            <button
              type="button"
              id="bouton-animations"
              class="bouton-icone bouton-animations"
              aria-pressed="false"
              aria-label="Réduire les animations"
              title="Réduire les animations"
              data-infobulle="Réduire les animations"
            >
              ${pictogrammeSvg('animations', { taille: 19 })}
            </button>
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
          </div>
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
      boutonMenu.setAttribute('aria-label', estOuvert ? 'Fermer le menu' : 'Ouvrir le menu');
      boutonMenu.innerHTML = `${pictogrammeSvg(estOuvert ? 'fermer' : 'menu', { taille: 18 })}<span>${estOuvert ? 'Fermer' : 'Menu'}</span>`;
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

  // Pied de page sombre (#191929) en trois colonnes sur toutes les pages
  if (conteneurPied) {
    const liensPhasesPied = phases
      .map(
        (phase) => `
        <li>
          <a class="pied-lien" href="${urlDeLaPhase(phase.id)}">
            <span class="pied-pastille" style="background-color: var(--phase-${phase.numero});" aria-hidden="true"></span>
            <span>${phase.numero}. ${phase.nom}</span>
          </a>
        </li>`
      )
      .join('');

    conteneurPied.innerHTML = `
      <footer class="pied-page section-sombre">
        <div class="conteneur pied-grille">
          <div class="pied-colonne">
            <p class="pied-marque">
              <span class="pied-icone" aria-hidden="true">
                ${pictogrammeSvg('marqueur', { taille: 16 })}
              </span>
              <strong>GPS de la modularisation · INNOPIA</strong>
            </p>
            <p class="pied-texte">${presentationUnePhrase()}</p>
            <p class="pied-regle-ia">« ${REGLE_IA} »</p>
          </div>

          <nav class="pied-colonne" aria-label="Navigation de pied de page">
            <h2 class="pied-titre">Les six pages</h2>
            <ul class="pied-liens">
              <li>
                <a class="pied-lien" href="index.html">
                  <span class="pied-pastille pied-pastille-accueil" aria-hidden="true"></span>
                  <span>Accueil</span>
                </a>
              </li>
              ${liensPhasesPied}
            </ul>
          </nav>

          <div class="pied-colonne">
            <h2 class="pied-titre">Stockage local</h2>
            <p class="pied-texte">
              Votre progression, vos scores aux quiz et vos préférences d'affichage sont
              enregistrés uniquement dans ce navigateur : rien n'est synchronisé entre
              appareils et aucune donnée personnelle n'est collectée.
            </p>
          </div>
        </div>
      </footer>
    `;
  }
}
