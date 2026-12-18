/**
 * ============================================================================
 *  VUE « ALERTE TRAFIC » (EFFET DOMINO D'UN RETARD) — PHASE CADRER
 * ============================================================================
 *  Atelier interactif de `avant-depart.js` : un clic sur une étape (1 à 20)
 *  la place « en retard » et fait basculer une à une toutes les étapes qui en
 *  dépendent en orange jusqu'à la mise en exploitation, sans jamais contourner
 *  un poste de contrôle.
 */

import { propagerRetard } from '../logique/retard.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.22';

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
 * Indique si les animations sont réduites (préférence système ou en-tête).
 *
 * @returns {boolean} `true` si les animations doivent être réduites.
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
 * Construit le fragment HTML de l'atelier « 3. Alerte trafic ».
 *
 * @returns {string} HTML de la carte alerte trafic.
 */
export function rendreAlerteTraficHtml() {
  const etatInitialDomino = propagerRetard(1);
  const dominosHtml = etatInitialDomino.toutesEtapes
    .map((etape) => {
      const classeForme = etape.estPointDeControle
        ? 'domino-etape domino-controle'
        : 'domino-etape';
      return `
        <button
          type="button"
          class="${classeForme}"
          data-domino-etape="${etape.numero}"
          aria-pressed="false"
          title="Étape ${etape.numero} (${echapperHtml(etape.phaseNom)}) : ${echapperHtml(etape.intitule)}"
        >
          ${etape.estPointDeControle ? '<span class="losange" aria-hidden="true"></span>' : ''}
          <span class="domino-num">${etape.numero}</span>
        </button>`;
    })
    .join('');

  return `
    <article class="avant-depart-carte alerte-trafic-carte">
      <div class="alerte-trafic-entete">
        <div class="avant-depart-entete">
          <span class="avant-depart-icone avant-depart-icone-alerte" aria-hidden="true">
            ${pictogrammeSvg('alerte', { taille: 22 })}
          </span>
          <div>
            <h3>3. Alerte trafic : un retard décale toute la route</h3>
            <p class="avant-depart-sous-titre">
              Cliquez sur une étape pour la mettre « en retard » et observer l'effet domino sur toutes les étapes qui en dépendent, jusqu'à la mise en exploitation.
            </p>
          </div>
        </div>
        <button type="button" class="bouton bouton-secondaire bouton-petit" data-domino-reset hidden>
          Réinitialiser la route
        </button>
      </div>

      <div class="dominos-grille" role="group" aria-label="Les vingt étapes de la route — cliquer pour simuler un retard">
        ${dominosHtml}
      </div>

      <p class="dominos-resume" data-domino-resume aria-live="polite">
        Sélectionnez n'importe quelle étape (1 à 20) pour visualiser la propagation d'un retard sans contourner aucun poste de contrôle.
      </p>
    </article>
  `;
}

/**
 * Branche les interactions de cascade domino dans le conteneur donné.
 *
 * @param {HTMLElement} conteneur Conteneur contenant le HTML d'alerte trafic.
 */
export function brancherAlerteTrafic(conteneur) {
  const boutonsDominos = Array.from(
    conteneur.querySelectorAll('[data-domino-etape]')
  );
  const resumeDomino = conteneur.querySelector('[data-domino-resume]');
  const boutonReset = conteneur.querySelector('[data-domino-reset]');
  let timersDomino = [];

  const nettoyerTimers = () => {
    timersDomino.forEach((id) => window.clearTimeout(id));
    timersDomino = [];
  };

  const reinitialiserDominos = () => {
    nettoyerTimers();
    boutonsDominos.forEach((btn) => {
      btn.classList.remove('est-en-retard', 'est-impactee');
      btn.setAttribute('aria-pressed', 'false');
    });
    if (boutonReset) boutonReset.hidden = true;
    if (resumeDomino) {
      resumeDomino.textContent =
        "Sélectionnez n'importe quelle étape (1 à 20) pour visualiser la propagation d'un retard sans contourner aucun poste de contrôle.";
      resumeDomino.classList.remove('est-alerte');
    }
  };

  const declencherRetard = (numero) => {
    nettoyerTimers();
    const propagation = propagerRetard(numero);
    if (!propagation) {
      return;
    }

    const reduit = estAnimationReduite();
    const etatsParNum = new Map(
      propagation.toutesEtapes.map((e) => [e.numero, e])
    );

    boutonsDominos.forEach((btn) => {
      const num = Number(btn.dataset.dominoEtape);
      const info = etatsParNum.get(num);
      btn.classList.remove('est-en-retard', 'est-impactee');
      btn.setAttribute('aria-pressed', String(num === numero));

      if (!info || info.etat === 'normale') {
        return;
      }
      if (info.etat === 'en-retard') {
        btn.classList.add('est-en-retard');
        return;
      }
      if (reduit) {
        btn.classList.add('est-impactee');
      } else {
        const delai = info.rangDomino * 55;
        const timerId = window.setTimeout(() => {
          btn.classList.add('est-impactee');
        }, delai);
        timersDomino.push(timerId);
      }
    });

    if (boutonReset) boutonReset.hidden = false;
    if (resumeDomino) {
      resumeDomino.textContent = propagation.resume;
      resumeDomino.classList.add('est-alerte');
    }
  };

  boutonsDominos.forEach((btn) => {
    btn.addEventListener('click', () => {
      declencherRetard(Number(btn.dataset.dominoEtape));
    });
  });
  boutonReset?.addEventListener('click', reinitialiserDominos);
}
