/**
 * ============================================================================
 *  SOMMAIRE LATÉRAL ACCESSIBLE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Monte sur les six pages un seul composant « Sommaire » qui bascule
 *  automatiquement selon la place disponible dans la marge gauche :
 *  - Mode ancré (grand écran, dès que la marge gauche laisse la largeur du
 *    panneau + au moins 24 px d'écart libre) : panneau fixé dans la marge
 *    gauche sous l'en-tête, ouvert par défaut, repliable en un onglet vertical
 *    « Sommaire » (zone cliquable ≥ 44 px, état mémorisé dans localStorage) ;
 *  - Mode tiroir (quand la marge est trop étroite) : bouton flottant en bas à
 *    gauche ouvrant le tiroir latéral avec piège de focus clavier et voile.
 *  Même contenu dans les deux modes (titre, accès direct « Aller à l'étape »,
 *  liste des `h2` avec section active), jamais les deux à la fois.
 */

import {
  extraireEntreesSommaire,
  determinerSectionActive,
  resoudreAccesEtape,
  calculerModeSommaire,
  LARGEUR_SOMMAIRE_ANCRE,
  MARGE_BORD_SOMMAIRE_ANCRE,
  ECART_MIN_SOMMAIRE_ANCRE
} from '../logique/sommaire.js';
import {
  lireSommaireAncreOuvert,
  ecrireSommaireAncreOuvert
} from '../logique/stockage.js';
import { pictogrammeSvg } from './pictogrammes.js?v=8.4';

/** Sélecteur des éléments focusables utilisés pour le piège de focus clavier. */
const SELECTEUR_FOCUSABLES =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Indique si les animations sont réduites (interrupteur global ou système).
 *
 * @returns {boolean} `true` si le défilement doit être instantané.
 */
function estAnimationReduite() {
  return (
    document.documentElement.classList.contains('animations-reduites') ||
    Boolean(
      window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  );
}

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne échappée.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Monte le bouton fixe « Sommaire » et son panneau latéral accessible sur la
 * page courante (incluant l'accès direct par numéro d'étape 1 à 20).
 *
 * @param {{pageCourante?: string|null}} [options={}] Contexte de la page courante.
 * @returns {{detruire: () => void, rafraichir: () => void}} Contrôleur du sommaire.
 */
export function monterSommairePage({ pageCourante = null } = {}) {
  if (document.getElementById('sommaire-flottant-racine')) {
    return { detruire() {}, rafraichir() {} };
  }

  const racine = document.createElement('div');
  racine.id = 'sommaire-flottant-racine';
  racine.innerHTML = `
    <button
      type="button"
      id="bouton-ouvrir-sommaire"
      class="bouton-sommaire-flottant"
      aria-expanded="false"
      aria-controls="panneau-sommaire"
    >
      ${pictogrammeSvg('sommaire', { taille: 19 })}
      <span>Sommaire</span>
    </button>

    <button
      type="button"
      id="onglet-sommaire-ancre"
      class="onglet-sommaire-ancre"
      aria-expanded="false"
      aria-controls="panneau-sommaire"
      hidden
    >
      ${pictogrammeSvg('sommaire', { taille: 18 })}
      <span class="onglet-sommaire-ancre-libelle">Sommaire</span>
    </button>

    <div id="voile-sommaire" class="sommaire-voile" hidden></div>

    <aside
      id="panneau-sommaire"
      class="sommaire-tiroir"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sommaire-titre-page"
      hidden
    >
      <div class="sommaire-tiroir-entete">
        <div class="sommaire-tiroir-titres">
          <p class="sommaire-tiroir-surtitre">Sommaire de la page</p>
          <p id="sommaire-titre-page" class="sommaire-tiroir-titre"></p>
        </div>
        <button
          type="button"
          id="bouton-fermer-sommaire"
          class="bouton-icone"
          aria-label="Fermer le sommaire"
        >
          ${pictogrammeSvg('fermer', { taille: 18 })}
        </button>
      </div>

      <div class="sommaire-acces-etape" role="search" aria-label="Accès direct par numéro d'étape">
        <label for="sommaire-champ-etape" class="sommaire-acces-label">
          Aller à l'étape (1 à 20)
        </label>
        <div class="sommaire-acces-ligne">
          <input
            type="number"
            id="sommaire-champ-etape"
            class="sommaire-acces-champ"
            min="1"
            max="20"
            inputmode="numeric"
            placeholder="Ex. 12"
            aria-describedby="sommaire-acces-message"
          >
          <button
            type="button"
            id="sommaire-aller-etape"
            class="bouton bouton-principal sommaire-acces-bouton"
          >
            Aller
          </button>
        </div>
        <p
          id="sommaire-acces-message"
          class="sommaire-acces-message"
          role="alert"
          aria-live="polite"
          hidden
        ></p>
      </div>

      <nav class="sommaire-tiroir-nav" aria-label="Sommaire de la page">
        <ol id="sommaire-tiroir-liste" class="sommaire-tiroir-liste"></ol>
      </nav>
    </aside>
  `;

  document.body.appendChild(racine);

  const boutonOuvrir = racine.querySelector('#bouton-ouvrir-sommaire');
  const ongletAncre = racine.querySelector('#onglet-sommaire-ancre');
  const boutonFermer = racine.querySelector('#bouton-fermer-sommaire');
  const voile = racine.querySelector('#voile-sommaire');
  const panneau = racine.querySelector('#panneau-sommaire');
  const titrePageEl = racine.querySelector('#sommaire-titre-page');
  const listeEl = racine.querySelector('#sommaire-tiroir-liste');
  const champEtape = racine.querySelector('#sommaire-champ-etape');
  const boutonAllerEtape = racine.querySelector('#sommaire-aller-etape');
  const messageEtape = racine.querySelector('#sommaire-acces-message');

  let modeCourant = 'tiroir';
  let declencheurTiroir = boutonOuvrir;
  let estOuvert = false;
  // En mode ancré : ouvert par défaut sauf préférence explicite `false` mémorisée
  let ancreOuvert = lireSommaireAncreOuvert() !== false;
  let entreesCourantes = [];
  let elementsCibles = new Map();
  let frameRafraichir = 0;

  /** Calcule la hauteur cumulée des barres fixées en haut (en-tête + sommaire collant de phase). */
  const calculerHauteursFixes = () => {
    const entete = document.getElementById('entete-barre-fixe');
    const sommairePhase = document.querySelector('.logi-sommaire-fixe');
    const hEntete = entete ? entete.getBoundingClientRect().height : 66;
    const hPhase = sommairePhase ? sommairePhase.getBoundingClientRect().height : 0;
    return { hEntete, hPhase };
  };

  /** Calcule le décalage vertical supérieur (en-tête + sommaire collant éventuel) et synchronise `scroll-margin-top`. */
  const calculerDecalageHaut = () => {
    const { hEntete, hPhase } = calculerHauteursFixes();
    const marge = Math.ceil(hEntete + hPhase + 24);
    document.body.style.setProperty('--marge-defilement-section', `${marge}px`);
    return marge + 8;
  };

  /** Positionne verticalement le sommaire ancré (et son onglet replié) sous l'en-tête et le bandeau collant. */
  const actualiserPositionAncree = () => {
    const { hEntete, hPhase } = calculerHauteursFixes();
    const topPx = Math.ceil(hEntete + hPhase + 12);
    document.documentElement.style.setProperty('--sommaire-ancre-top', `${topPx}px`);
  };

  /** Mesure la marge gauche réelle du contenu principal afin d'éviter tout chevauchement. */
  const mesurerMargeGaucheContenu = () => {
    const conteneur = document.querySelector('main .conteneur');
    if (conteneur) {
      const rect = conteneur.getBoundingClientRect();
      if (rect.width > 0) {
        return rect.left;
      }
    }
    const largeurFenetre = document.documentElement.clientWidth || window.innerWidth;
    const largeurConteneur =
      largeurFenetre >= 1600
        ? Math.min(1760, Math.max(0, largeurFenetre - 192))
        : 1200;
    return (largeurFenetre - largeurConteneur) / 2;
  };

  /** Applique l'état visuel et ARIA cohérent avec `modeCourant` et l'ouverture courante. */
  const synchroniserModeAffichage = () => {
    if (!panneau || !voile || !boutonOuvrir || !ongletAncre) {
      return;
    }

    const margeGauche = mesurerMargeGaucheContenu();
    const decision = calculerModeSommaire({
      margeGauche,
      largeurPanneau: LARGEUR_SOMMAIRE_ANCRE,
      margeBord: MARGE_BORD_SOMMAIRE_ANCRE,
      ecartMin: ECART_MIN_SOMMAIRE_ANCRE
    });
    const modePrecedent = modeCourant;
    modeCourant = decision.mode;

    actualiserPositionAncree();

    if (modeCourant === 'ancre') {
      // Mode ancré : jamais de bouton flottant bas-gauche ni de voile modal
      declencheurTiroir = ongletAncre;
      boutonOuvrir.hidden = true;
      boutonOuvrir.setAttribute('aria-expanded', 'false');
      voile.hidden = true;
      voile.classList.remove('est-visible');

      panneau.classList.add('est-ancre');
      panneau.removeAttribute('role');
      panneau.removeAttribute('aria-modal');
      panneau.setAttribute('aria-label', 'Sommaire de la page');
      boutonFermer?.setAttribute('aria-label', 'Replier le sommaire');
      boutonFermer?.setAttribute('title', 'Replier le sommaire');

      estOuvert = ancreOuvert;
      if (ancreOuvert) {
        panneau.hidden = false;
        panneau.classList.add('est-ouvert');
        panneau.classList.remove('est-replie');
        ongletAncre.hidden = true;
        ongletAncre.setAttribute('aria-expanded', 'true');
      } else {
        panneau.hidden = true;
        panneau.classList.remove('est-ouvert');
        panneau.classList.add('est-replie');
        ongletAncre.hidden = false;
        ongletAncre.setAttribute('aria-expanded', 'false');
      }
      return;
    }

    // Mode tiroir : si la marge gauche accueille sans chevauchement l'onglet vertical
    // (44 px + 16 px d'écart minimum), affiche l'onglet à gauche ; sinon le bouton bas-gauche.
    const utiliserOngletGauche = margeGauche >= 60;
    declencheurTiroir = utiliserOngletGauche ? ongletAncre : boutonOuvrir;
    ongletAncre.hidden = !utiliserOngletGauche;
    boutonOuvrir.hidden = utiliserOngletGauche;
    ongletAncre.setAttribute('aria-expanded', String(utiliserOngletGauche && estOuvert));
    boutonOuvrir.setAttribute('aria-expanded', String(!utiliserOngletGauche && estOuvert));

    panneau.classList.remove('est-ancre', 'est-replie');
    panneau.setAttribute('role', 'dialog');
    panneau.setAttribute('aria-modal', 'true');
    panneau.removeAttribute('aria-label');
    boutonFermer?.setAttribute('aria-label', 'Fermer le sommaire');
    boutonFermer?.removeAttribute('title');

    if (modePrecedent === 'ancre') {
      // En repassant en mode tiroir, ferme proprement le tiroir par défaut
      estOuvert = false;
      panneau.classList.remove('est-ouvert');
      panneau.hidden = true;
      voile.hidden = true;
      voile.classList.remove('est-visible');
      ongletAncre.setAttribute('aria-expanded', 'false');
      boutonOuvrir.setAttribute('aria-expanded', 'false');
    }
  };

  /** Met en évidence la section en cours de lecture dans le sommaire. */
  const actualiserSectionActive = () => {
    if (entreesCourantes.length === 0 || !listeEl) {
      return;
    }

    const positions = [];
    for (const entree of entreesCourantes) {
      const el = elementsCibles.get(entree.id);
      if (!el) continue;
      const top = el.getBoundingClientRect().top + window.scrollY;
      positions.push({ id: entree.id, top });
    }

    const estEnBas =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 40;
    const idActif = determinerSectionActive(positions, window.scrollY, {
      decalageHaut: calculerDecalageHaut(),
      estEnBas
    });

    listeEl.querySelectorAll('[data-sommaire-cible]').forEach((lien) => {
      const actif = lien.dataset.sommaireCible === idActif;
      lien.classList.toggle('est-active', actif);
      if (actif) {
        lien.setAttribute('aria-current', 'location');
      } else {
        lien.removeAttribute('aria-current');
      }
    });
  };

  /** Relit `h1` et les `h2` de `<main>` pour reconstruire le sommaire. */
  const rafraichir = () => {
    const main = document.querySelector('main');
    if (!main || !listeEl) {
      return;
    }

    const h1 = main.querySelector('h1');
    if (titrePageEl) {
      titrePageEl.textContent = h1?.textContent?.trim() || document.title;
    }

    const noeudsH2 = Array.from(main.querySelectorAll('h2')).filter((h2) => {
      if (h2.closest('[hidden]')) return false;
      return true;
    });

    const titresBruts = noeudsH2.map((h2) => ({
      id: h2.id || '',
      texte: h2.textContent || '',
      cache: Boolean(h2.hidden)
    }));

    const entrees = extraireEntreesSommaire(titresBruts);
    elementsCibles = new Map();

    // Associe chaque entrée à son nœud DOM réel et pose les IDs manquants
    let curseurNoeud = 0;
    for (const entree of entrees) {
      while (curseurNoeud < noeudsH2.length) {
        const candidat = noeudsH2[curseurNoeud];
        curseurNoeud += 1;
        const txt = (candidat.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt === entree.texte) {
          if (!candidat.id || entree.idGenere) {
            candidat.id = entree.id;
          }
          elementsCibles.set(entree.id, candidat);
          break;
        }
      }
    }

    entreesCourantes = entrees;
    listeEl.innerHTML = entrees
      .map(
        (entree, idx) => `
        <li>
          <a
            href="#${echapperHtml(entree.id)}"
            class="sommaire-tiroir-lien"
            data-sommaire-cible="${echapperHtml(entree.id)}"
          >
            <span class="sommaire-tiroir-num" aria-hidden="true">${String(idx + 1).padStart(2, '0')}</span>
            <span class="sommaire-tiroir-texte">${echapperHtml(entree.texte)}</span>
          </a>
        </li>`
      )
      .join('');

    synchroniserModeAffichage();
    actualiserSectionActive();
  };

  /** Ouvre le sommaire (tiroir modal ou panneau ancré). */
  const ouvrir = () => {
    if (!panneau || !voile || !boutonOuvrir || !ongletAncre) {
      return;
    }
    if (modeCourant === 'ancre') {
      ancreOuvert = true;
      ecrireSommaireAncreOuvert(true);
      synchroniserModeAffichage();
      rafraichir();
      boutonFermer?.focus();
      return;
    }
    if (estOuvert) {
      return;
    }
    rafraichir();
    estOuvert = true;
    voile.hidden = false;
    panneau.hidden = false;
    // Déclenche la transition CSS au frame suivant
    requestAnimationFrame(() => {
      panneau.classList.add('est-ouvert');
      voile.classList.add('est-visible');
    });
    declencheurTiroir?.setAttribute('aria-expanded', 'true');
    boutonFermer?.focus();
  };

  /**
   * Ferme le tiroir (en mode tiroir) ou replie le panneau en onglet vertical (en mode ancré).
   *
   * @param {{rendreFocus?: boolean}} [options={}] Rend le focus au déclencheur sauf saut vers un titre.
   */
  const fermer = ({ rendreFocus = true } = {}) => {
    if (!panneau || !voile || !boutonOuvrir || !ongletAncre) {
      return;
    }
    if (modeCourant === 'ancre') {
      ancreOuvert = false;
      ecrireSommaireAncreOuvert(false);
      synchroniserModeAffichage();
      if (rendreFocus) {
        ongletAncre.focus();
      }
      return;
    }
    if (!estOuvert) {
      return;
    }
    estOuvert = false;
    panneau.classList.remove('est-ouvert');
    voile.classList.remove('est-visible');
    panneau.hidden = true;
    voile.hidden = true;
    boutonOuvrir.setAttribute('aria-expanded', 'false');
    ongletAncre.setAttribute('aria-expanded', 'false');
    if (rendreFocus) {
      declencheurTiroir?.focus();
    }
  };

  boutonOuvrir?.addEventListener('click', () => {
    if (estOuvert) {
      fermer({ rendreFocus: true });
    } else {
      ouvrir();
    }
  });

  ongletAncre?.addEventListener('click', () => ouvrir());
  boutonFermer?.addEventListener('click', () => fermer({ rendreFocus: true }));
  voile?.addEventListener('click', () => fermer({ rendreFocus: true }));

  /** Valide le numéro d'étape saisi et mène directement à cette étape. */
  const executerAccesEtape = () => {
    if (!champEtape || !messageEtape) return;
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

    if (res.surPageCourante) {
      if (modeCourant === 'tiroir') {
        fermer({ rendreFocus: false });
      }
      window.dispatchEvent(
        new CustomEvent('gps:ouvrir-etape', { detail: { numero: res.numero } })
      );
      const cible = document.getElementById(res.ancre);
      if (cible) {
        cible.scrollIntoView({
          behavior: estAnimationReduite() ? 'auto' : 'smooth',
          block: 'start'
        });
        if (!cible.hasAttribute('tabindex')) {
          cible.setAttribute('tabindex', '-1');
        }
        cible.focus({ preventScroll: true });
      }
      return;
    }

    window.location.href = res.url;
  };

  boutonAllerEtape?.addEventListener('click', executerAccesEtape);
  champEtape?.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Enter') {
      evenement.preventDefault();
      executerAccesEtape();
    }
  });
  champEtape?.addEventListener('input', () => {
    if (messageEtape && !messageEtape.hidden) {
      messageEtape.hidden = true;
      champEtape.removeAttribute('aria-invalid');
    }
  });

  // Clic sur un titre du sommaire : défilement + focus sur le titre (+ fermeture en mode tiroir uniquement)
  listeEl?.addEventListener('click', (evenement) => {
    const lien = evenement.target.closest('[data-sommaire-cible]');
    if (!lien) {
      return;
    }
    evenement.preventDefault();
    const id = lien.dataset.sommaireCible;
    const cible = elementsCibles.get(id) ?? document.getElementById(id);
    if (modeCourant === 'tiroir') {
      fermer({ rendreFocus: false });
    }

    if (cible) {
      cible.scrollIntoView({
        behavior: estAnimationReduite() ? 'auto' : 'smooth',
        block: 'start'
      });
      if (!cible.hasAttribute('tabindex')) {
        cible.setAttribute('tabindex', '-1');
      }
      cible.focus({ preventScroll: true });
    }
  });

  // Piège de focus clavier + fermeture par Échap (en mode tiroir modal uniquement)
  const surTouche = (evenement) => {
    if (modeCourant !== 'tiroir' || !estOuvert || !panneau) {
      return;
    }
    if (evenement.key === 'Escape') {
      evenement.preventDefault();
      fermer({ rendreFocus: true });
      return;
    }
    if (evenement.key === 'Tab') {
      const focusables = Array.from(panneau.querySelectorAll(SELECTEUR_FOCUSABLES));
      if (focusables.length === 0) {
        return;
      }
      const premier = focusables[0];
      const dernier = focusables[focusables.length - 1];

      if (evenement.shiftKey && document.activeElement === premier) {
        evenement.preventDefault();
        dernier.focus();
      } else if (!evenement.shiftKey && document.activeElement === dernier) {
        evenement.preventDefault();
        premier.focus();
      }
    }
  };
  document.addEventListener('keydown', surTouche);

  // Observe `<main>` pour capter les `h2` injectés après `initialiserMiseEnPage`
  const main = document.querySelector('main');
  const observateur =
    main && typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => {
          cancelAnimationFrame(frameRafraichir);
          frameRafraichir = requestAnimationFrame(rafraichir);
        })
      : null;
  observateur?.observe(main, { childList: true, subtree: true });

  const surRedimensionnement = () => {
    synchroniserModeAffichage();
    actualiserSectionActive();
  };

  window.addEventListener('scroll', actualiserSectionActive, { passive: true });
  window.addEventListener('resize', surRedimensionnement, { passive: true });
  synchroniserModeAffichage();
  rafraichir();

  return {
    rafraichir,
    detruire() {
      cancelAnimationFrame(frameRafraichir);
      observateur?.disconnect();
      document.removeEventListener('keydown', surTouche);
      window.removeEventListener('scroll', actualiserSectionActive);
      window.removeEventListener('resize', surRedimensionnement);
      racine.remove();
    }
  };
}
