/**
 * ============================================================================
 *  GABARIT RÉUTILISABLE DES PAGES DE PHASE — GPS INNOPIA
 * ============================================================================
 *  Orchestre les composants interactifs d'une page de phase (1 à 5) :
 *  route d'entrée, bandeau de rôle suivi dans l'onglet, logigramme épinglé, étapes
 *  éclatées, carrousel du kit, vidéo, section propre à la phase, quiz,
 *  suivi de l'étape active et animations uniques au défilement.
 *  Le balisage HTML global est produit par `js/vues/phase-structure.js`.
 */

import {
  phaseParId,
  phasePrecedente,
  phaseSuivante
} from '../logique/navigation.js?v=9.34';
import { monterSuiviRole } from './suivi-role.js?v=9.34';
import { surlignerEtapesRoute } from './route.js?v=9.34';
import {
  monterLogigramme,
  marquerEtapeCouranteLogigramme,
  surlignerRoleLogigramme
} from './logigramme.js?v=9.34';
import {
  monterEtapesEclatees,
  surlignerRoleEtapesEclatees,
  ouvrirEtapeMobile
} from './phase-etapes.js?v=9.34';
import { aApproche, preparerQuiz } from './approche.js?v=9.34';
import { construireStructurePagePhase } from './phase-structure.js?v=9.34';
import { initialiserAnimationsPhase } from '../animations/phase.js?v=9.34';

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

  racine.insertAdjacentHTML('beforeend', construireStructurePagePhase({
    avecEntree: false,
    phase,
    differerVideo: true,
    prec: phasePrecedente(phase.id),
    suiv: phaseSuivante(phase.id),
    chapeau,
    principeARetenir,
    aSectionSpecifique: Boolean(monterSectionSpecifique),
    titreSectionSpecifique,
    surtitreSectionSpecifique,
    aExempleConcret: Boolean(monterExempleConcret),
    aSuiteFin: Boolean(monterSuiteFin)
  }));

  const hoteRoute = document.getElementById('route-entree-phase');
  const hoteRole = document.getElementById('bandeau-role-phase');
  const hoteLogi = document.getElementById('hote-logigramme');
  const hoteSommaire = document.getElementById('hote-sommaire-fixe');
  const hoteEtapes = document.getElementById('hote-etapes-eclatees');
  const hoteKit = document.getElementById('hote-carrousel-kit');
  const hoteSpecifique = document.getElementById('hote-section-specifique');
  const hoteQuiz = document.getElementById('hote-quiz-phase');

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
  hoteRole.addEventListener('click', evenement => {
    const lien = evenement.target.closest('a');
    if (lien?.pathname === location.pathname && lien.hash.startsWith('#etape-')) {
      ouvrirEtapeMobile(hoteEtapes, Number(lien.hash.slice('#etape-'.length)));
    }
  });
  aApproche(hoteKit.closest('section'), async () => {
    const { monterCarrouselKit } = await import('./carrousel-kit.js?v=9.34');
    monterCarrouselKit(hoteKit, phase.id);
  });
  const hoteBande = document.getElementById('hote-bande-dessinee');
  aApproche(hoteBande?.closest('section'), async () => {
    const { monterBandeDessinee } = await import('./bande-dessinee.js?v=9.34');
    monterBandeDessinee(hoteBande, phase.id);
  });
  const video = racine.querySelector('#video-phase template');
  aApproche(video?.closest('section'), () => video.replaceWith(video.content));

  let suivreTableau;
  if (monterSectionSpecifique && hoteSpecifique) {
    suivreTableau = monterSectionSpecifique(hoteSpecifique);
  }

  const hoteExemple = document.getElementById('hote-exemple-concret');
  if (monterExempleConcret && hoteExemple) {
    monterExempleConcret(hoteExemple);
  }

  preparerQuiz(hoteQuiz, {
    identifiant: phase.id,
    titre: titreQuiz,
    phaseNumero: phase.numero
  });

  const hoteSuiteFin = document.getElementById('hote-suite-fin');
  if (monterSuiteFin && hoteSuiteFin) {
    monterSuiteFin(hoteSuiteFin);
  }

  // Synchronisation du rôle suivi dans l'onglet sur la route, le logigramme, le sommaire et les étapes
  monterSuiviRole(hoteRole, phase.id, (resume) => {
    const numeros = resume ? resume.numerosPrincipaux : [];
    const role = resume ? resume.role : null;
    if (phase.id === 'concevoir') suivreTableau?.(role?.id ?? null);
    surlignerEtapesRoute(hoteRoute, numeros, role);
    surlignerRoleLogigramme(hoteLogi, numeros);
    surlignerRoleLogigramme(hoteSommaire, numeros);
    surlignerRoleEtapesEclatees(hoteEtapes, numeros);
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

  initialiserAnimationsPhase(racine);
}
