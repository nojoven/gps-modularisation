/**
 * ============================================================================
 *  VUE PIED DE PAGE SOMBRE ET EFFACEMENT PROGRESSION — GPS INNOPIA
 * ============================================================================
 *  Injecte le pied de page commun aux sept pages : bandeau « Où trouver de
 *  l'aide », colonne marque (`innopia-horizontal-slogan.svg` + Région + CCI),
 *  colonne « Les sept pages », colonne « Stockage local » avec bouton « Effacer
 *  ma progression » et son dialogue modal accessible, et dernière ligne IA
 *  (`label-ia.png`).
 */

import { phasesPrincipales, urlDeLaPhase } from '../logique/navigation.js';
import { effacerProgression } from '../logique/stockage.js';
import { EN_BREF, REGLE_IA, ACCOMPAGNEMENT } from '../../donnees/innopia.js';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=9.0';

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
 * Branche le dialogue modal accessible de confirmation « Effacer ma progression ».
 */
function brancherDialogueEffacement() {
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

/**
 * Monte le pied de page institutionnel sombre commun aux sept pages dans `#pied-page`.
 *
 * @param {{pageCourante: string}} options `'accueil'`, `'modularisation'` ou identifiant de phase.
 */
export function monterPiedDePage({ pageCourante }) {
  const conteneurPied = document.getElementById('pied-page');
  if (!conteneurPied) {
    return;
  }

  const phases = phasesPrincipales();
  const accueilActifPied = pageCourante === 'accueil' ? ' aria-current="page"' : '';
  const modularisationActivePied =
    pageCourante === 'modularisation' ? ' aria-current="page"' : '';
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
                  width="862"
                  height="151"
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
              <h2 class="pied-titre">Les sept pages</h2>
              <ul class="pied-liens">
                <li>
                  <a class="pied-lien pied-lien-accueil" href="index.html"${accueilActifPied}>
                    <span class="pied-num-pastille pied-num-accueil" aria-hidden="true">•</span>
                    <span class="pied-lien-picto" aria-hidden="true">${pictogrammeSvg('marqueur', { taille: 16 })}</span>
                    <span class="pied-lien-libelle">Accueil</span>
                  </a>
                </li>
                <li>
                  <a class="pied-lien pied-lien-accueil" href="modularisation.html"${modularisationActivePied}>
                    <span class="pied-num-pastille pied-num-accueil" aria-hidden="true">•</span>
                    <span class="pied-lien-picto" aria-hidden="true">${pictogrammeSvg('role', { taille: 16 })}</span>
                    <span class="pied-lien-libelle">La modularisation</span>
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
              src="images/logos/label-ia.png"
              width="456"
              height="98"
              loading="lazy"
              alt="GIA : généré par l'intelligence artificielle"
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

  brancherDialogueEffacement();
}
