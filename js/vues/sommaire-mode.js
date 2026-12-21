/**
 * ============================================================================
 *  GESTION DU MODE D'AFFICHAGE DU SOMMAIRE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Mesure les hauteurs fixes et la marge gauche réelle du contenu afin de
 *  basculer proprement entre panneau ancré, onglet vertical gauche et bouton
 *  flottant bas gauche, sans aucun chevauchement.
 */

import {
  calculerModeSommaire,
  LARGEUR_SOMMAIRE_ANCRE,
  MARGE_BORD_SOMMAIRE_ANCRE,
  ECART_MIN_SOMMAIRE_ANCRE
} from '../logique/sommaire.js?v=9.32';

/**
 * Calcule la hauteur cumulée des barres fixées en haut (en-tête + sommaire collant de phase).
 *
 * @returns {{hEntete: number, hPhase: number}} Hauteurs mesurées en pixels.
 */
export function calculerHauteursFixes() {
  const entete = document.getElementById('entete-barre-fixe');
  const sommairePhase = document.querySelector('.logi-sommaire-fixe');
  const hEntete = entete ? entete.getBoundingClientRect().height : 66;
  const hPhase = sommairePhase ? sommairePhase.getBoundingClientRect().height : 0;
  return { hEntete, hPhase };
}

/**
 * Mesure la marge gauche réelle du contenu principal afin d'éviter tout chevauchement.
 *
 * @returns {number} Marge gauche disponible en pixels.
 */
function mesurerMargeGaucheContenu() {
  const conteneur = document.querySelector('main .conteneur');
  if (conteneur) {
    const rect = conteneur.getBoundingClientRect();
    if (rect.width > 0) return rect.left;
  }
  const largeurFenetre = document.documentElement.clientWidth || window.innerWidth;
  const largeurConteneur =
    largeurFenetre >= 1600
      ? Math.min(1760, Math.max(0, largeurFenetre - 192))
      : 1200;
  return (largeurFenetre - largeurConteneur) / 2;
}

/**
 * Synchronise les classes et attributs ARIA du sommaire selon la largeur
 * disponible dans la marge gauche.
 *
 * @param {object} ctx Références DOM et état courant du sommaire.
 * @returns {{modeCourant: string, declencheurTiroir: HTMLElement, estOuvert: boolean}} Nouvel état.
 */
export function appliquerModeSommaire({
  panneau,
  voile,
  boutonOuvrir,
  ongletAncre,
  boutonFermer,
  modeCourant,
  estOuvert,
  ancreOuvert
}) {
  const margeGauche = mesurerMargeGaucheContenu();
  const decision = calculerModeSommaire({
    margeGauche,
    largeurPanneau: LARGEUR_SOMMAIRE_ANCRE,
    margeBord: MARGE_BORD_SOMMAIRE_ANCRE,
    ecartMin: ECART_MIN_SOMMAIRE_ANCRE
  });
  const modePrecedent = modeCourant;
  const nouveauMode = decision.mode;

  const { hEntete, hPhase } = calculerHauteursFixes();
  document.documentElement.style.setProperty(
    '--sommaire-ancre-top',
    `${Math.ceil(hEntete + hPhase + 12)}px`
  );

  if (nouveauMode === 'ancre') {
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

    panneau.hidden = !ancreOuvert;
    panneau.classList.toggle('est-ouvert', ancreOuvert);
    panneau.classList.toggle('est-replie', !ancreOuvert);
    ongletAncre.hidden = ancreOuvert;
    ongletAncre.setAttribute('aria-expanded', String(ancreOuvert));

    return {
      modeCourant: nouveauMode,
      declencheurTiroir: ongletAncre,
      estOuvert: ancreOuvert
    };
  }

  const utiliserOngletGauche = margeGauche >= 60;
  const declencheurTiroir = utiliserOngletGauche ? ongletAncre : boutonOuvrir;
  let ouvert = estOuvert;

  ongletAncre.hidden = !utiliserOngletGauche;
  boutonOuvrir.hidden = utiliserOngletGauche;
  ongletAncre.setAttribute('aria-expanded', String(utiliserOngletGauche && ouvert));
  boutonOuvrir.setAttribute('aria-expanded', String(!utiliserOngletGauche && ouvert));

  panneau.classList.remove('est-ancre', 'est-replie');
  panneau.setAttribute('role', 'dialog');
  panneau.setAttribute('aria-modal', 'true');
  panneau.removeAttribute('aria-label');
  boutonFermer?.setAttribute('aria-label', 'Fermer le sommaire');
  boutonFermer?.removeAttribute('title');

  if (modePrecedent === 'ancre') {
    ouvert = false;
    panneau.classList.remove('est-ouvert');
    panneau.hidden = true;
    voile.hidden = true;
    voile.classList.remove('est-visible');
    ongletAncre.setAttribute('aria-expanded', 'false');
    boutonOuvrir.setAttribute('aria-expanded', 'false');
  }

  return {
    modeCourant: nouveauMode,
    declencheurTiroir,
    estOuvert: ouvert
  };
}
