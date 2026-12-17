/**
 * ============================================================================
 *  VUE CARROUSEL SPLIDE « LES PIÈCES DU KIT POUR CETTE PHASE » — INNOPIA
 * ============================================================================
 *  Monte un carrousel accessible Splide (`@splidejs/splide`) rassemblant les
 *  pièces du kit utiles à la phase et les modèles de mails recopiés mot pour
 *  mot depuis `sources/Kit_lancement_modularisation_INNOPIA2_v2.html`, avec un
 *  bouton « Copier » produisant un retour immédiat.
 */

import Splide from '../../vendor/splide/splide.esm.js';
import { piecesDuKitPourPhase, mailsPourPhase } from '../logique/fiches.js';
import { pictogrammeSvg } from './pictogrammes.js?v=9.10';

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
 * Copie un texte dans le presse-papiers avec repli sûr si `navigator.clipboard`
 * est indisponible.
 *
 * @param {string} texte Texte brut à copier.
 * @returns {Promise<boolean>} `true` si la copie a réussi.
 */
async function copierTexte(texte) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(texte);
      return true;
    }
  } catch {
    // Repli ci-dessous
  }
  try {
    const zone = document.createElement('textarea');
    zone.value = texte;
    zone.setAttribute('readonly', '');
    zone.style.position = 'fixed';
    zone.style.opacity = '0';
    document.body.appendChild(zone);
    zone.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(zone);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Rend une diapositive Splide pour une pièce du kit.
 *
 * @param {object} piece Pièce issue de `piecesDuKitPourPhase`.
 * @returns {string} HTML de la diapositive `<li>`.
 */
function rendreSlidePiece(piece) {
  return `
    <li class="splide__slide">
      <article class="kit-carte">
        <div class="kit-carte-entete">
          <span class="kit-badge">Pièce du kit · § ${echapperHtml(piece.section)}</span>
          <span class="kit-etapes">Étapes ${echapperHtml(piece.etapes)}</span>
        </div>
        <h3 class="kit-carte-titre">${echapperHtml(piece.piece)}</h3>
        <p class="kit-carte-meta">
          <span aria-hidden="true">${pictogrammeSvg('role', { taille: 16 })}</span>
          <span>Utilisateur principal : <strong>${echapperHtml(piece.utilisateur)}</strong></span>
        </p>
      </article>
    </li>
  `;
}

/**
 * Rend une diapositive Splide pour un modèle de mail complet (mot pour mot)
 * avec son bouton « Copier ».
 *
 * @param {object} mail Mail enrichi issu de `mailsPourPhase`.
 * @returns {string} HTML de la diapositive `<li>`.
 */
function rendreSlideMail(mail) {
  const paragraphesHtml = mail.paragraphes
    .map((p) => `<p>${echapperHtml(p)}</p>`)
    .join('');

  const listeHtml =
    mail.liste && mail.liste.length > 0
      ? `<ul class="kit-mail-liste">${mail.liste.map((item) => `<li>${echapperHtml(item)}</li>`).join('')}</ul>`
      : '';

  const suiteHtml =
    mail.suiteParagraphes && mail.suiteParagraphes.length > 0
      ? mail.suiteParagraphes.map((p) => `<p>${echapperHtml(p)}</p>`).join('')
      : '';

  const etapesTexte =
    mail.etapes.length > 1
      ? `Étapes ${mail.etapes.join(' et ')}`
      : `Étape ${mail.etapes[0]}`;

  return `
    <li class="splide__slide">
      <article class="kit-carte kit-carte-mail">
        <div class="kit-carte-entete">
          <div>
            <span class="kit-badge kit-badge-mail">Modèle ${echapperHtml(mail.id)} · ${echapperHtml(etapesTexte)}</span>
            <p class="kit-mail-routage">${echapperHtml(mail.de)} → ${echapperHtml(mail.a)}</p>
          </div>
          <button
            type="button"
            class="bouton bouton-secondaire bouton-petit kit-bouton-copier"
            data-copier-mail="${echapperHtml(mail.id)}"
          >
            Copier le mail
          </button>
        </div>

        <h3 class="kit-carte-titre">${echapperHtml(mail.id)} — ${echapperHtml(mail.titre)}</h3>

        <div class="kit-mail-corps">
          <p class="kit-mail-objet"><strong>Objet :</strong> ${echapperHtml(mail.objet)}</p>
          ${paragraphesHtml}
          ${listeHtml}
          ${suiteHtml}
        </div>
      </article>
    </li>
  `;
}

/**
 * Monte le carrousel Splide des pièces du kit et mails d'une phase.
 *
 * @param {HTMLElement|null} conteneur Conteneur cible.
 * @param {string} idPhase Identifiant de la phase (`cadrer` à `integrer`).
 * @returns {{detruire: () => void}|null} Contrôleur Splide.
 */
export function monterCarrouselKit(conteneur, idPhase) {
  if (!conteneur) {
    return null;
  }

  const pieces = piecesDuKitPourPhase(idPhase);
  const mails = mailsPourPhase(idPhase);
  const mailsParId = new Map(mails.map((m) => [m.id, m]));

  const slidesHtml = [
    ...mails.map(rendreSlideMail),
    ...pieces.map(rendreSlidePiece)
  ].join('');

  conteneur.innerHTML = `
    <div class="splide kit-carrousel" aria-label="Les pièces du kit pour cette phase">
      <div class="splide__track">
        <ul class="splide__list">
          ${slidesHtml}
        </ul>
      </div>
    </div>
  `;

  // Boutons « Copier le mail » avec retour immédiat < 0,1 s
  conteneur.querySelectorAll('[data-copier-mail]').forEach((bouton) => {
    bouton.addEventListener('click', async () => {
      const mail = mailsParId.get(bouton.dataset.copierMail);
      if (!mail) {
        return;
      }
      const ok = await copierTexte(mail.texteBrut);
      bouton.textContent = ok ? 'Copié ✓' : 'Sélection impossible';
      bouton.classList.toggle('est-copie', ok);
      window.setTimeout(() => {
        bouton.textContent = 'Copier le mail';
        bouton.classList.remove('est-copie');
      }, 1800);
    });
  });

  const racineSplide = conteneur.querySelector('.splide');
  if (!racineSplide) {
    return null;
  }

  const splide = new Splide(racineSplide, {
    type: 'slide',
    perPage: 2,
    perMove: 1,
    gap: '1.25rem',
    pagination: true,
    arrows: true,
    reducedMotion: {
      speed: 0,
      rewindSpeed: 0
    },
    i18n: {
      prev: 'Pièce précédente',
      next: 'Pièce suivante',
      first: 'Aller à la première pièce',
      last: 'Aller à la dernière pièce',
      slideX: 'Aller à la pièce %s',
      pageX: 'Aller à la page %s',
      carousel: 'Carrousel des pièces du kit',
      slideLabel: '%s sur %s'
    },
    breakpoints: {
      960: {
        perPage: 1
      }
    }
  });
  splide.mount();

  return {
    detruire() {
      splide.destroy(true);
    }
  };
}
