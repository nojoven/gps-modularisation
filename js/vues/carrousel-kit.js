/** Modèles de mails à copier dans Splide et liste compacte des pièces de la phase. */

import Splide from '../../vendor/splide/splide.esm.js';
import { piecesDuKitPourPhase, mailsPourPhase } from '../logique/fiches.js?v=9.37';
import { pictogrammeSvg } from './pictogrammes.js?v=9.37';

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

function rendreListePieces(pieces) {
  const lignes = pieces.map(({ section, piece, etapes, utilisateur }) => `
    <li>
      <span class="kit-badge">§ ${echapperHtml(section)}</span>
      <strong>${echapperHtml(piece)}</strong>
      <span class="kit-etapes">${/^\d+$/.test(etapes) ? 'Étape' : 'Étapes'} ${echapperHtml(etapes)}</span>
      <span class="kit-utilisateur">
        ${pictogrammeSvg('role', { taille: 18 })}
        <span><span class="sr-seulement">Utilisateur principal </span>${echapperHtml(utilisateur)}</span>
      </span>
    </li>`).join('');

  return `
    <h3 id="titre-liste-kit">Dans le kit de lancement, pour cette phase</h3>
    <ul class="kit-pieces" aria-labelledby="titre-liste-kit">${lignes}</ul>`;
}

/**
 * Rend une diapositive Splide pour un modèle de mail complet (mot pour mot)
 * avec son bouton « Copier ».
 *
 * @param {object} mail Mail enrichi issu de `mailsPourPhase`.
 * @returns {string} HTML de la diapositive neutre.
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
    <div class="splide__slide">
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
    </div>
  `;
}

/**
 * Construit les deux parties du kit. Une phase sans mail garde uniquement sa liste.
 * @param {string} idPhase Identifiant de phase.
 * @param {object[]} mails Modèles complets de cette phase.
 * @returns {string} Balisage du kit.
 */
export function rendreKitPhase(idPhase, mails = mailsPourPhase(idPhase)) {
  const liste = rendreListePieces(piecesDuKitPourPhase(idPhase));
  if (!mails.length) return liste;

  return `
    <div class="kit-avec-mails">
      <div class="splide kit-carrousel" aria-label="Modèles de mails de cette phase">
        <p class="kit-position" role="status" aria-live="polite" aria-atomic="true">Modèle 1 sur ${mails.length}</p>
        <div class="splide__track">
          <div class="splide__list">${mails.map(rendreSlideMail).join('')}</div>
        </div>
      </div>
      <div>${liste}</div>
    </div>`;
}

/**
 * Monte les pièces du kit et le carrousel de mails d'une phase.
 *
 * @param {HTMLElement|null} conteneur Conteneur cible.
 * @param {string} idPhase Identifiant de la phase (`cadrer` à `integrer`).
 * @returns {{detruire: () => void}|null} Contrôleur Splide si la phase possède des mails.
 */
export function monterCarrouselKit(conteneur, idPhase) {
  if (!conteneur) return null;

  const mails = mailsPourPhase(idPhase);
  conteneur.innerHTML = rendreKitPhase(idPhase, mails);
  if (!mails.length) return null;

  const mailsParId = new Map(mails.map((m) => [m.id, m]));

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
  const splide = new Splide(racineSplide, {
    type: 'slide',
    perPage: 1,
    perMove: 1,
    gap: '1.25rem',
    pagination: mails.length > 1,
    arrows: mails.length > 1,
    reducedMotion: {
      speed: 0,
      rewindSpeed: 0
    },
    i18n: {
      prev: 'Mail précédent',
      next: 'Mail suivant',
      first: 'Aller au premier mail',
      last: 'Aller au dernier mail',
      slideX: 'Aller au mail %s',
      pageX: 'Aller à la page %s',
      carousel: 'Carrousel des modèles de mails',
      slideLabel: '%s sur %s'
    }
  });
  const position = racineSplide.querySelector('.kit-position');
  splide.on('moved', (index) => {
    position.textContent = `Modèle ${index + 1} sur ${mails.length}`;
  });
  splide.mount();

  return {
    detruire() {
      splide.destroy(true);
    }
  };
}
