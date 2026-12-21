/**
 * ============================================================================
 *  CONTRÔLEUR DU SOMMAIRE DE PAGE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Orchestre le sommaire accessible sur les huit pages : bascule automatique
 *  déléguée à `sommaire-mode.js`, accès direct par numéro d'étape délégué à
 *  `sommaire-acces-etape.js`, suivi de la section active au défilement et
 *  piège de focus clavier en mode tiroir.
 */

import {
  extraireEntreesSommaire,
  determinerSectionActive
} from '../logique/sommaire.js?v=9.36';
import {
  lireSommaireAncreOuvert,
  ecrireSommaireAncreOuvert
} from '../logique/stockage.js?v=9.36';
import {
  construireBalisageSommaire,
  construireListeSommaireHtml
} from './sommaire-gabarit.js?v=9.36';
import { viserAncre } from './mise-en-page.js?v=9.36';
import { brancherAccesDirectEtape } from './sommaire-acces-etape.js?v=9.36';
import {
  calculerHauteursFixes,
  appliquerModeSommaire
} from './sommaire-mode.js?v=9.36';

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
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

/**
 * Monte le composant Sommaire accessible sur la page courante.
 *
 * @param {{pageCourante?: string|null, barre?: HTMLElement}} [options={}] Contexte de la page courante.
 * @returns {{detruire: () => void, rafraichir: () => void}} Contrôleur du sommaire.
 */
export function monterSommairePage({ pageCourante = null, barre = document.body } = {}) {
  if (document.getElementById('sommaire-flottant-racine')) {
    return { detruire() {}, rafraichir() {} };
  }

  const racine = document.createElement('div');
  racine.id = 'sommaire-flottant-racine';
  racine.innerHTML = construireBalisageSommaire();
  barre.appendChild(racine);

  const boutonOuvrir = racine.querySelector('#bouton-ouvrir-sommaire');
  const ongletAncre = racine.querySelector('#onglet-sommaire-ancre');
  const boutonFermer = racine.querySelector('#bouton-fermer-sommaire');
  const voile = racine.querySelector('#voile-sommaire');
  const panneau = racine.querySelector('#panneau-sommaire');
  const titrePageEl = racine.querySelector('#sommaire-titre-page');
  const listeEl = racine.querySelector('#sommaire-tiroir-liste');

  let modeCourant = 'tiroir';
  let declencheurTiroir = boutonOuvrir;
  let estOuvert = false;
  let ancreOuvert = lireSommaireAncreOuvert() !== false;
  let entreesCourantes = [];
  let elementsCibles = new Map();
  let frameRafraichir = 0;

  const calculerDecalageHaut = () => {
    const { hEntete, hPhase } = calculerHauteursFixes();
    const hauteur = Math.ceil(hEntete + hPhase);
    document.documentElement.style.setProperty('--hauteur-barres', `${hauteur}px`);
    return hauteur + 32;
  };

  const synchroniserModeAffichage = () => {
    if (!panneau || !voile || !boutonOuvrir || !ongletAncre) return;
    const maj = appliquerModeSommaire({
      panneau,
      voile,
      boutonOuvrir,
      ongletAncre,
      boutonFermer,
      modeCourant,
      estOuvert,
      ancreOuvert
    });
    modeCourant = maj.modeCourant;
    declencheurTiroir = maj.declencheurTiroir;
    estOuvert = maj.estOuvert;
  };

  const actualiserSectionActive = () => {
    if (entreesCourantes.length === 0 || !listeEl) return;
    const positions = [];
    for (const entree of entreesCourantes) {
      const el = elementsCibles.get(entree.id);
      if (el) positions.push({ id: entree.id, top: el.getBoundingClientRect().top + window.scrollY });
    }
    const estEnBas =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
    const idActif = determinerSectionActive(positions, window.scrollY, {
      decalageHaut: calculerDecalageHaut(),
      estEnBas
    });
    listeEl.querySelectorAll('[data-sommaire-cible]').forEach((lien) => {
      const actif = lien.dataset.sommaireCible === idActif;
      lien.classList.toggle('est-active', actif);
      if (actif) lien.setAttribute('aria-current', 'location');
      else lien.removeAttribute('aria-current');
    });
  };

  const rafraichir = () => {
    const main = document.querySelector('main');
    if (!main || !listeEl) return;
    const h1 = main.querySelector('h1');
    if (titrePageEl) titrePageEl.textContent = h1?.textContent?.trim() || document.title;

    const noeudsH2 = Array.from(main.querySelectorAll('h2')).filter((h2) => !h2.closest('[hidden]'));
    const entrees = extraireEntreesSommaire(
      noeudsH2.map((h2) => ({ id: h2.id || '', texte: h2.textContent || '', cache: Boolean(h2.hidden) }))
    );

    elementsCibles = new Map();
    let curseur = 0;
    for (const entree of entrees) {
      while (curseur < noeudsH2.length) {
        const candidat = noeudsH2[curseur++];
        if ((candidat.textContent || '').replace(/\s+/g, ' ').trim() === entree.texte) {
          if (!candidat.id || entree.idGenere) candidat.id = entree.id;
          elementsCibles.set(entree.id, candidat);
          break;
        }
      }
    }

    entreesCourantes = entrees;
    listeEl.innerHTML = construireListeSommaireHtml(entrees);
    synchroniserModeAffichage();
    actualiserSectionActive();
  };

  const ouvrir = () => {
    if (!panneau || !voile || !boutonOuvrir || !ongletAncre) return;
    if (modeCourant === 'ancre') {
      ancreOuvert = true;
      ecrireSommaireAncreOuvert(true);
      synchroniserModeAffichage();
      rafraichir();
      boutonFermer?.focus();
      return;
    }
    if (estOuvert) return;
    rafraichir();
    estOuvert = true;
    voile.hidden = false;
    panneau.hidden = false;
    requestAnimationFrame(() => {
      panneau.classList.add('est-ouvert');
      voile.classList.add('est-visible');
    });
    declencheurTiroir?.setAttribute('aria-expanded', 'true');
    boutonFermer?.focus();
  };

  const fermer = ({ rendreFocus = true } = {}) => {
    if (!panneau || !voile || !boutonOuvrir || !ongletAncre) return;
    if (modeCourant === 'ancre') {
      ancreOuvert = false;
      ecrireSommaireAncreOuvert(false);
      synchroniserModeAffichage();
      if (rendreFocus) ongletAncre.focus();
      return;
    }
    if (!estOuvert) return;
    estOuvert = false;
    panneau.classList.remove('est-ouvert');
    voile.classList.remove('est-visible');
    panneau.hidden = true;
    voile.hidden = true;
    boutonOuvrir.setAttribute('aria-expanded', 'false');
    ongletAncre.setAttribute('aria-expanded', 'false');
    if (rendreFocus) declencheurTiroir?.focus();
  };

  boutonOuvrir?.addEventListener('click', () => (estOuvert ? fermer({ rendreFocus: true }) : ouvrir()));
  ongletAncre?.addEventListener('click', () => ouvrir());
  boutonFermer?.addEventListener('click', () => fermer({ rendreFocus: true }));
  voile?.addEventListener('click', () => fermer({ rendreFocus: true }));

  brancherAccesDirectEtape({
    champEtape: racine.querySelector('#sommaire-champ-etape'),
    boutonAllerEtape: racine.querySelector('#sommaire-aller-etape'),
    messageEtape: racine.querySelector('#sommaire-acces-message'),
    pageCourante,
    estAnimationReduite,
    avantSautLocal: () => {
      if (modeCourant === 'tiroir') fermer({ rendreFocus: false });
    }
  });

  listeEl?.addEventListener('click', (evenement) => {
    const lien = evenement.target.closest('[data-sommaire-cible]');
    if (!lien) return;
    evenement.preventDefault();
    const id = lien.dataset.sommaireCible;
    const cible = elementsCibles.get(id) ?? document.getElementById(id);
    if (modeCourant === 'tiroir') fermer({ rendreFocus: false });
    if (cible) {
      viserAncre(cible, estAnimationReduite() ? 'instant' : 'smooth');
      if (!cible.hasAttribute('tabindex')) cible.setAttribute('tabindex', '-1');
      cible.focus({ preventScroll: true });
    }
  });

  const surTouche = (evenement) => {
    if (modeCourant !== 'tiroir' || !estOuvert || !panneau) return;
    if (evenement.key === 'Escape') {
      evenement.preventDefault();
      fermer({ rendreFocus: true });
      return;
    }
    if (evenement.key === 'Tab') {
      const focusables = Array.from(panneau.querySelectorAll(SELECTEUR_FOCUSABLES));
      if (focusables.length === 0) return;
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

  // Le changement de barre peut modifier la marge après l’événement resize.
  const largeur = new ResizeObserver(synchroniserModeAffichage);
  if (main) largeur.observe(main);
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
      largeur.disconnect();
      window.removeEventListener('resize', surRedimensionnement);
      racine.remove();
    }
  };
}
