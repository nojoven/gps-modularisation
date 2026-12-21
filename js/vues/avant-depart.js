/**
 * ============================================================================
 *  VUE « AVANT DE PRENDRE LA ROUTE : PRÉPAREZ VOTRE VOYAGE » — CADRER
 * ============================================================================
 *  Section dédiée aux délais et à la préparation dans `phase-1-cadrer.html`,
 *  sans aucune durée, aucun chiffre d'heures ni date :
 *  1. Fiche de cadrage (`FICHE_DE_CADRAGE`) remplie rubrique par rubrique ;
 *  2. Barrière des trois `CONDITIONS_DE_DEMARRAGE` (cases non enregistrées) ;
 *  3. Alerte trafic interactive déléguée à `js/vues/alerte-trafic.js` ;
 *  4. Phrase du kit : « Un calendrier sans temps libéré n'engage personne. »
 *  5. Vidéo des six postes de contrôle, sous l'alerte trafic : la suite
 *     logique du retard, qui naît le plus souvent d'une validation attendue.
 */

import { CONDITIONS_DE_DEMARRAGE } from '../../donnees/kit.js?v=9.34';
import {
  preparerFicheDeCadrage,
  evaluerBarriereDemarrage,
  PHRASE_TEMPS_LIBERE
} from '../logique/fiches.js?v=9.34';
import { pictogrammeSvg } from './pictogrammes.js?v=9.34';
import {
  rendreAlerteTraficHtml,
  brancherAlerteTrafic
} from './alerte-trafic.js?v=9.34';
import { VIDEO_POSTES_DE_CONTROLE } from '../../donnees/medias.js?v=9.34';
import { rendreVideo } from './video.js?v=9.34';

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne sûre.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Monte les trois ateliers de « Avant de prendre la route » dans `conteneur`.
 *
 * @param {HTMLElement|null} conteneur Conteneur hôte sur `phase-1-cadrer.html`.
 */
export function monterAvantDePrendreLaRoute(conteneur) {
  if (!conteneur) {
    return;
  }

  const rubriques = preparerFicheDeCadrage();
  const lignesFicheHtml = rubriques
    .map(
      (r) => `
      <li class="fiche-ligne${r.estCritique ? ' est-critique' : ''}" data-fiche-ligne="${r.index}">
        <span class="fiche-rubrique">
          ${r.estCritique ? `<span class="fiche-picto-alerte" aria-hidden="true">${pictogrammeSvg('alerte', { taille: 16 })}</span>` : ''}
          <strong>${echapperHtml(r.rubrique)}</strong>
        </span>
        <span class="fiche-contenu">${echapperHtml(r.contenu)}</span>
      </li>`
    )
    .join('');

  const conditionsHtml = CONDITIONS_DE_DEMARRAGE.map(
    (texte, idx) => `
      <li class="barriere-condition-item">
        <label class="barriere-label">
          <input type="checkbox" class="barriere-case" data-barriere-case="${idx}">
          <span>${echapperHtml(texte)}</span>
        </label>
      </li>`
  ).join('');

  conteneur.innerHTML = `
    <div class="avant-depart-grille">
      <!-- 1. La fiche de cadrage (remplissage rubrique par rubrique) -->
      <article class="avant-depart-carte" data-anim-fiche>
        <h3 class="avant-depart-entete">
          <span class="avant-depart-icone" aria-hidden="true">
            ${pictogrammeSvg('guide', { taille: 22 })}
          </span>
          1. La fiche de cadrage (étape 1)
        </h3>
        <p class="avant-depart-sous-titre">
          Les trois rubriques en orange conditionnent la faisabilité du chantier.
        </p>

        <ol class="fiche-liste">
          ${lignesFicheHtml}
        </ol>

        <blockquote class="phrase-temps-libere">
          <span class="phrase-temps-icone" aria-hidden="true">
            ${pictogrammeSvg('alerte', { taille: 19 })}
          </span>
          <p>« ${echapperHtml(PHRASE_TEMPS_LIBERE)} »</p>
        </blockquote>
      </article>

      <!-- 2. La barrière des conditions de démarrage -->
      <article class="avant-depart-carte">
        <h3 class="avant-depart-entete">
          <span class="avant-depart-icone" aria-hidden="true">
            ${pictogrammeSvg('humain', { taille: 22 })}
          </span>
          2. La barrière de démarrage
        </h3>
        <p class="avant-depart-sous-titre">
          La réunion de lancement n'a lieu que si les trois conditions sont cochées (cases non enregistrées).
        </p>

        <div class="barriere-scene" data-barriere-scene>
          <svg viewBox="0 0 360 112" class="barriere-svg" role="img" aria-label="Barrière routière de démarrage : abaissée tant que les trois conditions ne sont pas réunies">
            <!-- Route -->
            <rect x="14" y="82" width="332" height="16" rx="8" fill="var(--phase-1-sur-sombre)" />
            <!-- Poteau gauche -->
            <rect x="44" y="42" width="18" height="48" rx="4" fill="var(--couleur-orange-texte)" />
            <!-- Support droit -->
            <rect x="292" y="62" width="12" height="28" rx="3" fill="var(--couleur-orange-texte)" />
            <!-- Bras mobile de la barrière (pivote autour de 53, 52) -->
            <g class="barriere-bras" data-barriere-bras>
              <rect x="52" y="46" width="248" height="12" rx="6" fill="var(--couleur-orange-picto)" />
              <rect x="92" y="46" width="28" height="12" fill="var(--couleur-orange-fond)" />
              <rect x="152" y="46" width="28" height="12" fill="var(--couleur-orange-fond)" />
              <rect x="212" y="46" width="28" height="12" fill="var(--couleur-orange-fond)" />
              <rect x="272" y="46" width="18" height="12" fill="var(--couleur-orange-fond)" />
            </g>
            <circle cx="53" cy="52" r="7" fill="var(--couleur-orange-fond)" stroke="var(--couleur-orange-texte)" stroke-width="3" />
          </svg>
          <p class="barriere-statut" data-barriere-statut aria-live="polite">
            Barrière fermée : encore 3 conditions à réunir avant le lancement.
          </p>
        </div>

        <ul class="barriere-conditions">
          ${conditionsHtml}
        </ul>
      </article>
      <!-- 3. Alerte trafic : effet domino d'un retard -->
      ${rendreAlerteTraficHtml()}
    </div>
    ${rendreVideoPostesHtml()}
  `;

  adapterDeplis(conteneur);

  // --- Interaction 2 : barrière des 3 conditions de démarrage ---
  const cases = Array.from(conteneur.querySelectorAll('[data-barriere-case]'));
  const sceneBarriere = conteneur.querySelector('[data-barriere-scene]');
  const statutBarriere = conteneur.querySelector('[data-barriere-statut]');

  const actualiserBarriere = () => {
    const etat = evaluerBarriereDemarrage(cases.map((c) => c.checked));
    sceneBarriere?.classList.toggle('est-levee', etat.estLevee);
    if (statutBarriere) {
      statutBarriere.textContent = etat.estLevee
        ? 'Barrière levée : les trois conditions sont réunies, la réunion de lancement peut avoir lieu.'
        : `Barrière fermée : encore ${etat.restantes} condition${etat.restantes > 1 ? 's' : ''} à réunir avant le lancement.`;
    }
  };
  cases.forEach((c) => c.addEventListener('change', actualiserBarriere));

  // --- Interaction 3 : alerte trafic (dominos en cascade) ---
  brancherAlerteTrafic(conteneur);
}

/**
 * Rend la vidéo des postes de contrôle : un court texte d'appel à gauche,
 * le lecteur à droite sur grand écran, l'un sous l'autre sur mobile. Rien
 * n'est affiché si la vidéo n'est pas déclarée ou pas valide.
 *
 * @returns {string} HTML du bloc vidéo, ou chaîne vide.
 */
function rendreVideoPostesHtml() {
  const media = VIDEO_POSTES_DE_CONTROLE;
  const lecteur = rendreVideo(media);
  if (!lecteur) return '';
  return `
    <div class="avant-depart-video" id="video-postes-de-controle">
      <div class="avant-depart-video-texte">
        <p class="section-surtitre">En vidéo</p>
        <h3 class="avant-depart-video-titre">${echapperHtml(media.titre)}</h3>
        <p>${echapperHtml(media.description)}</p>
        <p class="avant-depart-video-mention">${echapperHtml(media.mention)}</p>
      </div>
      ${lecteur}
    </div>`;
}

// Réutiliser les éléments en place pour préserver les cases cochées, les
// annonces et les animations lors d'un changement d'orientation.
function adapterDeplis(conteneur) {
  const mobile = window.matchMedia('(max-width: 640px)');
  const etats = new Map();

  function deplierSurMobile(bloc, titre, ouvert) {
    if (mobile.matches) {
      const depli = document.createElement('details');
      const resume = document.createElement('summary');
      depli.open = etats.get(bloc) ?? ouvert;
      resume.append(titre);
      depli.append(resume, ...bloc.childNodes);
      bloc.append(depli);
    } else {
      const depli = bloc.querySelector(':scope > details');
      if (!depli) return;
      etats.set(bloc, depli.open);
      depli.querySelector('summary').remove();
      depli.replaceWith(titre, ...depli.childNodes);
    }
  }

  function adapter() {
    for (const ligne of conteneur.querySelectorAll('[data-fiche-ligne]')) {
      deplierSurMobile(ligne, ligne.querySelector('.fiche-rubrique'), ligne.classList.contains('est-critique'));
    }
    for (const carte of conteneur.querySelectorAll('.avant-depart-carte:not([data-anim-fiche])')) {
      const titre = carte.querySelector('.avant-depart-entete');
      deplierSurMobile(carte, titre, false);
    }
  }

  adapter();
  mobile.addEventListener('change', adapter);
}
