/**
 * ============================================================================
 *  VUE EN-TÊTE ET PIED DE PAGE COMMUNS — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Injecte :
 *  - l'en-tête fixe sur une ligne (marque GPS + INNOPIA à gauche, onglets des
 *    6 pages au centre avec pastille colorée et numéro, véritable interrupteur
 *    avec curseur glissant et libellé « Animations : activées / réduites » à
 *    droite, replacé dans le menu replié sur mobile, ombre au défilement) ;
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
import { EN_BREF, REGLE_IA, ACCOMPAGNEMENT } from '../../donnees/innopia.js';
import { pictogrammeSvg } from './pictogrammes.js?v=8.0';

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
 * l'interrupteur à curseur glissant (libellé, `aria-pressed`, classe visuelle)
 * et notifie la page via `gps:animations-changees`.
 *
 * @param {boolean} reduites `true` pour réduire les animations, `false` pour les activer.
 * @param {HTMLButtonElement|null} bouton Interrupteur de l'en-tête.
 */
function appliquerPreferenceAnimations(reduites, bouton) {
  const activees = !reduites;
  document.documentElement.classList.toggle('animations-reduites', reduites);
  if (bouton) {
    const texte = activees ? 'Animations : activées' : 'Animations : réduites';
    bouton.setAttribute('aria-pressed', String(activees));
    bouton.classList.toggle('est-active', activees);
    bouton.setAttribute(
      'title',
      activees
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
              ${itemsPhasesHtml}
            </ul>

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

  // Pied de page sombre (#191929) commun aux six pages : INNOPIA + aide + 6 pages + stockage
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

    const supportsAideHtml = ACCOMPAGNEMENT.supports
      .map(
        (support) => `
        <li class="pied-support-item">
          <span>${support}</span>
          <span class="pied-badge-bientot">bientôt disponible</span>
        </li>`
      )
      .join('');

    conteneurPied.innerHTML = `
      <footer class="pied-page section-sombre">
        <div class="conteneur">
          <div id="ou-trouver-aide" class="pied-aide-bandeau" aria-labelledby="titre-pied-aide">
            <div class="pied-aide-pilotes">
              <h2 id="titre-pied-aide" class="pied-titre pied-titre-aide">
                <span aria-hidden="true">${pictogrammeSvg('aide', { taille: 17 })}</span>
                <span>Où trouver de l'aide</span>
              </h2>
              <p class="pied-texte">${ACCOMPAGNEMENT.pilotes}</p>
              <p class="pied-aide-message">${ACCOMPAGNEMENT.message}</p>
            </div>

            <div class="pied-aide-supports">
              <h3 class="pied-titre">Supports d'appropriation</h3>
              <ul class="pied-supports-liste">
                ${supportsAideHtml}
              </ul>
            </div>
          </div>

          <div class="pied-grille">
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
        </div>
      </footer>
    `;
  }
}
