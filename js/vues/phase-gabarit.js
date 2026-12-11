/**
 * ============================================================================
 *  GABARIT RÉUTILISABLE DES PAGES DE PHASE — GPS INNOPIA
 * ============================================================================
 *  Orchestre toutes les sections d'une page de phase (1 à 5) selon la même
 *  architecture et le rythme alterné de `AGENTS.md § 2` :
 *  1. Entrée colorée + route des 5 phases + sélecteur de rôle mémorisé ;
 *  2. Logigramme officiel en vue éclatée épinglée + sommaire collant ;
 *  3. Vues éclatées par étape + relais de livrable + postes de contrôle ;
 *  4. Carrousel Splide « Les pièces du kit pour cette phase » ;
 *  5. Vidéo explicative (`donnees/medias.js`) ;
 *  6. Section sombre « Le principe à retenir » ;
 *  7. Section propre à la phase (ex. « Avant de prendre la route » sur Cadrer) ;
 *  8. Quiz de la phase ;
 *  9. Lien « Phase suivante ».
 */

import {
  phaseParId,
  phasePrecedente,
  phaseSuivante,
  urlDeLaPhase
} from '../logique/navigation.js';
import {
  listerRoles,
  resumerRole,
  lireRoleChoisi,
  enregistrerRoleChoisi
} from '../logique/roles.js';
import { monterRoute, surlignerEtapesRoute } from './route.js?v=8.4';
import {
  monterLogigramme,
  marquerEtapeCouranteLogigramme,
  surlignerRoleLogigramme
} from './logigramme.js?v=8.4';
import {
  monterEtapesEclatees,
  surlignerRoleEtapesEclatees,
  ouvrirEtapeMobile
} from './phase-etapes.js?v=8.4';
import { monterCarrouselKit } from './carrousel-kit.js?v=8.4';
import { monterVideo } from './video.js?v=8.4';
import { monterQuiz } from './quiz.js?v=8.4';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=8.4';
import { initialiserAnimationsPhase } from '../animations/phase.js?v=8.4';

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
 * Construit le bandeau de rôle actif (et le bouton discret pour changer de rôle)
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
 * @param {string} config.idPhase Identifiant de phase (`cadrer` à `integrer`).
 * @param {string} config.chapeau Présentation courte de la phase.
 * @param {object} config.principeARetenir `{ titre, texte, details }` pour la section sombre.
 * @param {string} config.titreQuiz Titre affiché dans le bloc quiz.
 * @param {(conteneur: HTMLElement) => void} [config.monterSectionSpecifique] Callback optionnel pour la section propre à la phase.
 * @param {string} [config.titreSectionSpecifique] Titre de la section spécifique.
 * @param {string} [config.surtitreSectionSpecifique] Sur-titre de la section spécifique.
 */
export function monterPagePhase({
  idPhase,
  chapeau,
  principeARetenir,
  titreQuiz,
  monterSectionSpecifique = null,
  titreSectionSpecifique = '',
  surtitreSectionSpecifique = '',
  monterSuiteFin = null
}) {
  const racine = document.getElementById('page-phase-racine');
  const phase = phaseParId(idPhase);
  if (!racine || !phase) {
    return;
  }

  const prec = phasePrecedente(phase.id);
  const suiv = phaseSuivante(phase.id);
  const debut = phase.etapes[0];
  const fin = phase.etapes[phase.etapes.length - 1];

  const sectionSpecifiqueHtml = monterSectionSpecifique
    ? `
      <section
        id="section-specifique-phase"
        class="section-bande section-fond-page"
        aria-labelledby="titre-section-specifique"
      >
        <div class="conteneur">
          <p class="section-surtitre">${echapperHtml(surtitreSectionSpecifique)}</p>
          <h2 id="titre-section-specifique">${echapperHtml(titreSectionSpecifique)}</h2>
          <div id="hote-section-specifique"></div>
        </div>
      </section>`
    : '';

  const fondQuiz = monterSectionSpecifique
    ? 'section-fond-blanc'
    : 'section-fond-page';
  const fondNav = monterSectionSpecifique
    ? 'section-fond-teinte'
    : 'section-fond-blanc';

  racine.innerHTML = `
    <!-- 1. Entrée de phase : bandeau coloré + route des 5 phases + filtre de rôle -->
    <section
      class="section-entree-phase phase-fond-${phase.numero}"
      aria-labelledby="titre-phase-${phase.id}"
    >
      <div class="conteneur">
        <div class="entree-phase-entete">
          <div class="bandeau-phase-meta">
            <span class="bandeau-phase-picto phase-picto-${phase.numero}">
              ${pictogrammeSvg(pictoDeLaPhase(phase.numero), { taille: 22 })}
            </span>
            <span class="bandeau-phase-etiquette phase-texte-${phase.numero}">
              Phase ${phase.numero} sur 5 · Étapes ${debut} à ${fin}
            </span>
          </div>
          <h1 id="titre-phase-${phase.id}" class="entree-phase-titre">
            ${echapperHtml(phase.nom)}
          </h1>
          <p class="chapeau entree-phase-chapeau">${echapperHtml(chapeau)}</p>
        </div>

        <div id="route-entree-phase" class="route-entree-hote" aria-label="Position de la phase ${echapperHtml(phase.nom)} sur la route des cinq phases"></div>
        <div id="bandeau-role-phase"></div>
      </div>
    </section>

    <!-- 2. Rangée du logigramme officiel en vue éclatée épinglée -->
    <section
      id="logigramme-phase"
      class="section-bande section-fond-blanc section-logigramme"
      aria-label="Logigramme de la phase ${echapperHtml(phase.nom)}"
    >
      <div class="conteneur" id="hote-logigramme"></div>
    </section>

    <!-- Sommaire fixé en haut au défilement après ouverture du logigramme -->
    <div id="hote-sommaire-fixe" class="logi-sommaire-hote"></div>

    <!-- 3. Vue éclatée de chaque étape + relais de livrable -->
    <section
      id="etapes-phase"
      class="section-bande section-fond-page"
      aria-labelledby="titre-etapes-detail"
    >
      <div class="conteneur">
        <p class="section-surtitre">Vue éclatée étape par étape</p>
        <h2 id="titre-etapes-detail">Qui fait quoi dans ${echapperHtml(phase.nom)}</h2>
        <div id="hote-etapes-eclatees"></div>
      </div>
    </section>

    <!-- 4. Carrousel Splide « Les pièces du kit pour cette phase » -->
    <section
      id="pieces-du-kit"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-kit-phase"
    >
      <div class="conteneur">
        <p class="section-surtitre">Boîte à outils de la phase</p>
        <h2 id="titre-kit-phase">Les pièces du kit pour cette phase</h2>
        <p class="chapeau section-chapeau">
          Retrouvez les modèles de mails prêts à copier et les documents du kit qui outillent les étapes ${debut} à ${fin}.
        </p>
        <div id="hote-carrousel-kit"></div>
      </div>
    </section>

    <!-- 5. Emplacement vidéo explicative -->
    <section
      id="video-phase"
      class="section-bande section-fond-teinte"
      aria-labelledby="titre-video-phase"
    >
      <div class="conteneur">
        <p class="section-surtitre">En vidéo</p>
        <h2 id="titre-video-phase">Comprendre la phase ${echapperHtml(phase.nom)} en un coup d'œil</h2>
        <div id="hote-video-phase"></div>
      </div>
    </section>

    <!-- 6. Section sombre : Le principe à retenir -->
    <section
      id="principe-a-retenir"
      class="section-bande section-sombre"
      aria-labelledby="titre-principe-retenir"
    >
      <div class="conteneur principe-grille">
        <div>
          <p class="section-surtitre section-surtitre-sombre">Le principe à retenir</p>
          <h2 id="titre-principe-retenir" class="principe-titre">
            ${echapperHtml(principeARetenir.titre)}
          </h2>
          <p class="principe-texte">${echapperHtml(principeARetenir.texte)}</p>
        </div>
        <div class="principe-visuel" aria-hidden="true">
          <div class="principe-medaillon">
            <span class="principe-medaillon-num">0${phase.numero}</span>
            <span class="principe-medaillon-picto">
              ${pictogrammeSvg(pictoDeLaPhase(phase.numero), { taille: 34 })}
            </span>
            <span class="principe-medaillon-nom">${echapperHtml(phase.nom)}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. Section propre à la phase -->
    ${sectionSpecifiqueHtml}

    <!-- 8. Quiz de la phase -->
    <section
      id="quiz-phase"
      class="section-bande ${fondQuiz}"
      aria-label="Quiz de la phase ${echapperHtml(phase.nom)}"
    >
      <div class="conteneur">
        <div id="hote-quiz-phase"></div>
      </div>
    </section>

    <!-- 8b. Sections complémentaires de fin (ex. mention DEPLOIEMENT, logigramme complet et quiz global sur Intégrer) -->
    ${monterSuiteFin ? '<div id="hote-suite-fin"></div>' : ''}

    <!-- 9. Navigation vers la phase suivante -->
    <section
      class="section-bande ${fondNav}"
      aria-label="Poursuivre l'itinéraire"
    >
      <div class="conteneur">
        <nav class="nav-phase-bas" aria-label="Navigation entre phases">
          ${
            prec
              ? `<a class="bouton bouton-secondaire" href="${urlDeLaPhase(prec.id)}">← Phase précédente : ${echapperHtml(prec.nom)}</a>`
              : `<a class="bouton bouton-secondaire" href="index.html">← Retour à l'accueil</a>`
          }
          ${
            suiv
              ? `<a class="bouton bouton-principal" href="${urlDeLaPhase(suiv.id)}">Phase suivante : ${echapperHtml(suiv.nom)} →</a>`
              : `<a class="bouton bouton-principal" href="index.html">Revenir à l'accueil →</a>`
          }
        </nav>
      </div>
    </section>
  `;

  // Montage de tous les composants interactifs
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

  // Animations uniques au défilement (sans boucle)
  initialiserAnimationsPhase(racine, { phaseActiveNumero: phase.numero });
}
