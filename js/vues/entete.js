/**
 * ============================================================================
 *  VUE EN-TÊTE, PIED DE PAGE ET NAVIGATION COMMUNE — GPS INNOPIA
 * ============================================================================
 *  Injecte sur les six pages :
 *  - l'en-tête fixe sur une ligne (sans augmenter sa hauteur) : logo
 *    vectoriel INNOPIA (`innopia-horizontal-slogan.svg` dès 1440 px,
 *    `innopia-horizontal.svg` en dessous), six onglets colorés (≥ 16 px),
 *    logos institutionnels `region-normandie.png` et `cci-normandie.png`
 *    (dans l'en-tête quand la ligne le permet sans rétrécir les onglets,
 *    sinon en bas du menu mobile déplié), interrupteur d'animations (≥ 16 px) ;
 *  - le fil d'Ariane sur les pages de phase uniquement ;
 *  - le pied de page sombre (#191929) : « Où trouver de l'aide », colonne
 *    marque avec `innopia-horizontal-slogan.svg` sur plaque blanche, texte,
 *    `REGLE_IA`, puis `region-normandie.png` (sur plaque blanche) et
 *    `cci-normandie.png` alignés, colonne « Les six pages » avec pastilles
 *    numérotées, pictogrammes et `aria-current`, colonne « Stockage local »,
 *    et dernière ligne discrète centrée avec `gia-icone.png` à droite du texte ;
 *  - les boutons fixes « Haut / Bas de page » et le sommaire (ancré sur grand
 *    écran dès que la marge gauche le permet, ou tiroir flottant sinon).
 */

import {
  phasesPrincipales,
  phaseParId,
  urlDeLaPhase
} from '../logique/navigation.js';
import {
  lireAnimationsReduites,
  ecrireAnimationsReduites,
  effacerProgression
} from '../logique/stockage.js';
import { EN_BREF, REGLE_IA, ACCOMPAGNEMENT } from '../../donnees/innopia.js';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=8.4';
import { monterNavigationDefilement } from './defilement.js?v=8.4';
import { monterSommairePage } from './sommaire.js?v=8.4';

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
 * Initialise l'en-tête commun fixe, le fil d'Ariane (pages de phase seulement),
 * le pied de page institutionnel et les commandes flottantes (sommaire et
 * haut/bas de page).
 *
 * @param {{pageCourante: string}} options `'accueil'` ou id de phase (`cadrer`…).
 */
export function initialiserMiseEnPage({ pageCourante }) {
  const conteneurEntete = document.getElementById('entete-site');
  const conteneurAriane = document.getElementById('fil-ariane');
  const conteneurPied = document.getElementById('pied-page');
  const phases = phasesPrincipales();

  // Indique aux styles si un sommaire collant de phase coexiste avec l'en-tête
  document.body.classList.toggle('page-phase', pageCourante !== 'accueil');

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
          <a class="entete-marque" href="index.html" aria-label="INNOPIA — GPS de la modularisation, retour à l'accueil">
            <picture class="entete-logo-picture">
              <source
                media="(min-width: 1440px)"
                srcset="images/logos/innopia-horizontal-slogan.svg"
                width="866"
                height="135"
              >
              <img
                class="entete-logo-innopia"
                src="images/logos/innopia-horizontal.svg"
                width="1249"
                height="135"
                alt="INNOPIA"
              >
            </picture>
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

  // Pied de page sombre (#191929) commun aux six pages
  if (conteneurPied) {
    const accueilActifPied = pageCourante === 'accueil' ? ' aria-current="page"' : '';
    const liensPhasesPied = phases
      .map((phase) => {
        const courant = phase.id === pageCourante ? ' aria-current="page"' : '';
        return `
        <li>
          <a class="pied-lien pied-lien-phase-${phase.numero}" href="${urlDeLaPhase(phase.id)}"${courant}>
            <span class="pied-num-pastille" style="background-color: var(--phase-${phase.numero}-texte);" aria-hidden="true">${phase.numero}</span>
            <span class="pied-lien-picto" aria-hidden="true">${pictogrammeSvg(pictoDeLaPhase(phase.numero), { taille: 16 })}</span>
            <span class="pied-lien-libelle">${phase.numero}. ${phase.nom}</span>
          </a>
        </li>`;
      })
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
            <div class="pied-colonne pied-colonne-marque">
              <div class="pied-plaque-marque">
                <img
                  class="pied-logo-innopia"
                  src="images/logos/innopia-horizontal-slogan.svg"
                  width="866"
                  height="135"
                  loading="lazy"
                  alt="INNOPIA"
                >
              </div>
              <p class="pied-texte">${presentationUnePhrase()}</p>
              <p class="pied-regle-ia">« ${REGLE_IA} »</p>
              <div class="pied-partenaires-ligne" aria-label="Partenaires institutionnels">
                <span class="pied-plaque-partenaire">
                  <img
                    class="pied-logo-region"
                    src="images/logos/region-normandie.png"
                    width="370"
                    height="311"
                    loading="lazy"
                    alt="Région Normandie"
                  >
                </span>
                <img
                  class="pied-logo-cci"
                  src="images/logos/cci-normandie.png"
                  width="132"
                  height="30"
                  loading="lazy"
                  alt="CCI Normandie"
                >
              </div>
            </div>

            <nav class="pied-colonne" aria-label="Navigation de pied de page">
              <h2 class="pied-titre">Les six pages</h2>
              <ul class="pied-liens">
                <li>
                  <a class="pied-lien pied-lien-accueil" href="index.html"${accueilActifPied}>
                    <span class="pied-num-pastille pied-num-accueil" aria-hidden="true">•</span>
                    <span class="pied-lien-picto" aria-hidden="true">${pictogrammeSvg('marqueur', { taille: 16 })}</span>
                    <span class="pied-lien-libelle">Accueil</span>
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
              <div class="pied-effacer-zone">
                <button
                  type="button"
                  id="bouton-effacer-progression"
                  class="bouton-pied-effacer"
                  aria-haspopup="dialog"
                >
                  Effacer ma progression
                </button>
                <p
                  id="retour-effacer-progression"
                  class="pied-retour-effacement"
                  role="status"
                  aria-live="polite"
                  hidden
                ></p>
              </div>
            </div>
          </div>

          <div class="pied-mention-ia">
            <p class="pied-mention-ia-texte">
              Site réalisé avec l'aide de l'intelligence artificielle ; contenus issus des documents officiels du processus.
            </p>
            <img
              class="pied-logo-ia"
              src="images/logos/gia-icone.png"
              width="58"
              height="72"
              loading="lazy"
              alt="GIA : réalisé avec l'aide de l'intelligence artificielle"
            >
          </div>
        </div>
      </footer>

      <div id="voile-effacer-progression" class="dialogue-voile" hidden></div>
      <div
        id="dialogue-effacer-progression"
        class="dialogue-confirmation"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialogue-effacer-titre"
        aria-describedby="dialogue-effacer-desc"
        hidden
      >
        <h2 id="dialogue-effacer-titre" class="dialogue-confirmation-titre">
          Effacer votre progression ?
        </h2>
        <p id="dialogue-effacer-desc" class="dialogue-confirmation-texte">
          Vos meilleurs scores aux quiz et le rôle choisi seront effacés de ce
          navigateur. Votre réglage d'animations est conservé.
        </p>
        <div class="dialogue-confirmation-actions">
          <button
            type="button"
            id="dialogue-effacer-annuler"
            class="bouton bouton-secondaire"
          >
            Annuler
          </button>
          <button
            type="button"
            id="dialogue-effacer-confirmer"
            class="bouton bouton-alerte"
          >
            Effacer ma progression
          </button>
        </div>
      </div>
    `;

    const boutonEffacer = document.getElementById('bouton-effacer-progression');
    const retourEffacer = document.getElementById('retour-effacer-progression');
    const voileDialogue = document.getElementById('voile-effacer-progression');
    const dialogue = document.getElementById('dialogue-effacer-progression');
    const boutonAnnuler = document.getElementById('dialogue-effacer-annuler');
    const boutonConfirmer = document.getElementById('dialogue-effacer-confirmer');

    const fermerDialogue = () => {
      if (!dialogue || !voileDialogue || dialogue.hidden) return;
      dialogue.hidden = true;
      voileDialogue.hidden = true;
      boutonEffacer?.focus();
    };

    const ouvrirDialogue = () => {
      if (!dialogue || !voileDialogue) return;
      voileDialogue.hidden = false;
      dialogue.hidden = false;
      // Focus initial sur « Annuler » pour éviter une suppression accidentelle
      boutonAnnuler?.focus();
    };

    boutonEffacer?.addEventListener('click', ouvrirDialogue);
    boutonAnnuler?.addEventListener('click', fermerDialogue);
    voileDialogue?.addEventListener('click', fermerDialogue);

    boutonConfirmer?.addEventListener('click', () => {
      effacerProgression();
      fermerDialogue();
      if (retourEffacer) {
        retourEffacer.textContent =
          'Votre progression, vos scores et votre rôle choisi ont été effacés de ce navigateur.';
        retourEffacer.hidden = false;
      }
      window.dispatchEvent(new CustomEvent('gps:progression-effacee'));
    });

    document.addEventListener('keydown', (evenement) => {
      if (!dialogue || dialogue.hidden) return;
      if (evenement.key === 'Escape') {
        evenement.preventDefault();
        fermerDialogue();
        return;
      }
      if (evenement.key === 'Tab') {
        const focusables = [boutonAnnuler, boutonConfirmer].filter(Boolean);
        if (focusables.length < 2) return;
        if (evenement.shiftKey && document.activeElement === focusables[0]) {
          evenement.preventDefault();
          focusables[1].focus();
        } else if (!evenement.shiftKey && document.activeElement === focusables[1]) {
          evenement.preventDefault();
          focusables[0].focus();
        }
      }
    });
  }

  // Navigation flottante transversale (identique sur les six pages)
  monterNavigationDefilement();
  monterSommairePage({ pageCourante });
}
