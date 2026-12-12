/**
 * ============================================================================
 *  GABARIT RÉUTILISABLE DES PAGES DE PHASE — GPS INNOPIA
 * ============================================================================
 *  Orchestre les composants interactifs d'une page de phase (1 à 5) :
 *  route d'entrée, bandeau de rôle mémorisé, logigramme épinglé, étapes
 *  éclatées, carrousel du kit, vidéo, section propre à la phase, quiz,
 *  suivi de l'étape active et animations uniques au défilement.
 *  Le balisage HTML global est produit par `js/vues/phase-structure.js`.
 */

import {
  phaseParId,
  phasePrecedente,
  phaseSuivante
} from '../logique/navigation.js';
import {
  listerRoles,
  resumerRole,
  lireRoleChoisi,
  enregistrerRoleChoisi
} from '../logique/roles.js';
import { monterRoute, surlignerEtapesRoute } from './route.js?v=9.0';
import {
  monterLogigramme,
  marquerEtapeCouranteLogigramme,
  surlignerRoleLogigramme
} from './logigramme.js?v=9.0';
import {
  monterEtapesEclatees,
  surlignerRoleEtapesEclatees,
  ouvrirEtapeMobile
} from './phase-etapes.js?v=9.0';
import { monterCarrouselKit } from './carrousel-kit.js?v=9.0';
import { monterVideo } from './video.js?v=9.0';
import { monterQuiz } from './quiz.js?v=9.0';
import { construireStructurePagePhase } from './phase-structure.js?v=9.0';
import { initialiserAnimationsPhase } from '../animations/phase.js?v=9.0';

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
 * Construit le bandeau de rôle actif (et le sélecteur pour changer de rôle)
 * en haut de la page de phase.
 *
 * @param {HTMLElement|null} conteneur Élément hôte.
 * @param {string} idPhase Phase courante.
 * @param {(resume: object|null) => void} surChangement Callback déclenché à chaque changement.
 */
function monterBandeauRolePhase(conteneur, idPhase, surChangement) {
  if (!conteneur) {
    return;
  }

  const roles = listerRoles();
  const optionsHtml = roles
    .map(
      (r) => `<option value="${echapperHtml(r.id)}">${echapperHtml(r.libelle)}</option>`
    )
    .join('');

  const rendre = (idRole) => {
    const resume = idRole ? resumerRole(idRole) : null;
    const etapesDansCettePhase = resume
      ? resume.etapesPrincipales.filter((e) => e.phaseId === idPhase)
      : [];

    const infoRoleHtml = resume
      ? `
        <span class="badge-role" style="background-color: ${echapperHtml(resume.role.couleur)};">
          ${echapperHtml(resume.role.libelle)}
        </span>
        <span class="bandeau-role-info">
          ${
            etapesDansCettePhase.length > 0
              ? `Vos étapes dans cette phase (${etapesDansCettePhase.map((e) => e.numero).join(', ')}) sont surlignées.`
              : "Vous n'êtes pas porteur d'étape dans cette phase."
          }
        </span>`
      : `
        <span class="bandeau-role-info">
          Aucun rôle sélectionné : choisissez votre rôle pour surligner vos étapes.
        </span>`;

    conteneur.innerHTML = `
      <div class="bandeau-role-phase">
        <div class="bandeau-role-gauche">
          ${infoRoleHtml}
        </div>
        <div class="bandeau-role-droite">
          <label class="sr-seulement" for="selecteur-role-phase">Changer de rôle</label>
          <select id="selecteur-role-phase" class="selecteur-role-phase" aria-label="Changer de rôle">
            <option value="">Tous les rôles</option>
            ${optionsHtml}
          </select>
        </div>
      </div>
    `;

    const selecteur = conteneur.querySelector('#selecteur-role-phase');
    if (selecteur) {
      selecteur.value = resume ? resume.role.id : '';
      selecteur.addEventListener('change', () => {
        const nouveau = selecteur.value || null;
        enregistrerRoleChoisi(nouveau);
        rendre(nouveau);
      });
    }

    surChangement(resume);
  };

  rendre(lireRoleChoisi());

  window.addEventListener('gps:progression-effacee', () => {
    rendre(null);
  });
}

/**
 * Monte l'ensemble du gabarit d'une page de phase.
 *
 * @param {object} config Configuration de la page de phase.
 */
export function monterPagePhase({
  idPhase,
  chapeau,
  principeARetenir,
  titreQuiz,
  monterSectionSpecifique = null,
  titreSectionSpecifique = '',
  surtitreSectionSpecifique = '',
  monterExempleConcret = null,
  monterSuiteFin = null
}) {
  const racine = document.getElementById('page-phase-racine');
  const phase = phaseParId(idPhase);
  if (!racine || !phase) {
    return;
  }

  racine.innerHTML = construireStructurePagePhase({
    phase,
    prec: phasePrecedente(phase.id),
    suiv: phaseSuivante(phase.id),
    chapeau,
    principeARetenir,
    aSectionSpecifique: Boolean(monterSectionSpecifique),
    titreSectionSpecifique,
    surtitreSectionSpecifique,
    aExempleConcret: Boolean(monterExempleConcret),
    aSuiteFin: Boolean(monterSuiteFin)
  });

  const hoteRoute = document.getElementById('route-entree-phase');
  const hoteRole = document.getElementById('bandeau-role-phase');
  const hoteLogi = document.getElementById('hote-logigramme');
  const hoteSommaire = document.getElementById('hote-sommaire-fixe');
  const hoteEtapes = document.getElementById('hote-etapes-eclatees');
  const hoteKit = document.getElementById('hote-carrousel-kit');
  const hoteVideo = document.getElementById('hote-video-phase');
  const hoteSpecifique = document.getElementById('hote-section-specifique');
  const hoteQuiz = document.getElementById('hote-quiz-phase');

  monterRoute(hoteRoute, {
    variante: 'entree-phase',
    phaseActive: phase.id,
    animer: false
  });
  const modeleLogi = monterLogigramme(hoteLogi, phase.id, hoteSommaire);
  monterEtapesEclatees(hoteEtapes, modeleLogi);

  // Sur mobile : un clic sur une case du logigramme ou du sommaire collant ouvre l'étape ciblée
  const surClicCaseEtape = (evenement) => {
    const lien = evenement.target.closest('[data-logi-etape], [data-sommaire-etape]');
    if (!lien) return;
    const num = Number(lien.dataset.logiEtape ?? lien.dataset.sommaireEtape);
    if (Number.isInteger(num)) {
      ouvrirEtapeMobile(hoteEtapes, num);
    }
  };
  hoteLogi?.addEventListener('click', surClicCaseEtape);
  hoteSommaire?.addEventListener('click', surClicCaseEtape);
  monterCarrouselKit(hoteKit, phase.id);
  monterVideo(hoteVideo, phase.id);

  if (monterSectionSpecifique && hoteSpecifique) {
    monterSectionSpecifique(hoteSpecifique);
  }

  const hoteExemple = document.getElementById('hote-exemple-concret');
  if (monterExempleConcret && hoteExemple) {
    monterExempleConcret(hoteExemple);
  }

  monterQuiz(hoteQuiz, {
    identifiant: phase.id,
    titre: titreQuiz,
    phaseNumero: phase.numero
  });

  const hoteSuiteFin = document.getElementById('hote-suite-fin');
  const suiteFinRefs =
    monterSuiteFin && hoteSuiteFin ? monterSuiteFin(hoteSuiteFin) ?? {} : {};
  const hoteLogiComplet = suiteFinRefs.conteneurLogigrammeComplet ?? null;

  // Synchronisation du rôle mémorisé sur la route, le logigramme, le sommaire, les étapes et le logigramme complet
  monterBandeauRolePhase(hoteRole, phase.id, (resume) => {
    const numeros = resume ? resume.numerosPrincipaux : [];
    const role = resume ? resume.role : null;
    surlignerEtapesRoute(hoteRoute, numeros, role);
    surlignerRoleLogigramme(hoteLogi, numeros);
    surlignerRoleLogigramme(hoteSommaire, numeros);
    surlignerRoleEtapesEclatees(hoteEtapes, numeros);
    if (hoteLogiComplet) {
      surlignerRoleLogigramme(hoteLogiComplet, numeros);
    }
  });

  // Suivi de l'étape active dans la rangée et le sommaire collant du logigramme
  const cartesEtapes = Array.from(
    hoteEtapes.querySelectorAll('[data-etape-section]')
  );
  if (cartesEtapes.length > 0) {
    const premiere = Number(cartesEtapes[0].dataset.etapeSection);
    marquerEtapeCouranteLogigramme(hoteLogi, premiere);
    marquerEtapeCouranteLogigramme(hoteSommaire, premiere);
    if (typeof IntersectionObserver !== 'undefined') {
      const observateur = new IntersectionObserver(
        (entrees) => {
          for (const entree of entrees) {
            if (entree.isIntersecting) {
              const num = Number(entree.target.dataset.etapeSection);
              marquerEtapeCouranteLogigramme(hoteLogi, num);
              marquerEtapeCouranteLogigramme(hoteSommaire, num);
            }
          }
        },
        { rootMargin: '-25% 0px -55% 0px', threshold: 0 }
      );
      cartesEtapes.forEach((el) => observateur.observe(el));
    }
  }

  initialiserAnimationsPhase(racine, { phaseActiveNumero: phase.numero });
}
