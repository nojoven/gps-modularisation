/**
 * ============================================================================
 *  VUE DE LA PAGE « VUE D'ENSEMBLE » (vue-ensemble.html) — GPS INNOPIA
 * ============================================================================
 *  Monte la page Vue d'ensemble :
 *  1. Entrée sombre courte faisant le lien avec la phase 5 (Intégrer) ;
 *  2. Le suivi de rôle, le logigramme complet et la fiche du rôle suivi ;
 *  3. Les couloirs de rôles puis le quiz de toute la route (`toute-la-route`) ;
 *  4. Navigation de fin vers Intégrer et l'accueil.
 */

import { rendreCouloirs } from './couloirs.js?v=9.34';
import { construireFicheRole } from '../logique/fiche-role.js?v=9.34';
import { rendreFicheRoleHtml } from './fiche-role.js?v=9.34';
import {
  monterLogigrammeComplet,
  surlignerRoleLogigramme
} from './logigramme.js?v=9.34';
import { preparerQuiz } from './approche.js?v=9.34';

/**
 * Monte le contenu complet de `vue-ensemble.html` dans `#vue-ensemble-racine`.
 *
 * @param {HTMLElement|null} conteneur Élément hôte principal.
 */
export function monterPageVueEnsemble(conteneur) {
  if (!conteneur) {
    return;
  }

  conteneur.insertAdjacentHTML('beforeend', `
    <!-- 2. Le logigramme complet des 5 phases -->
    <section
      id="logigramme-complet"
      class="section-bande section-fond-blanc"
      aria-labelledby="titre-logigramme-complet"
    >
      <div class="conteneur">
        <p class="section-surtitre">Vue d'ensemble des 20 étapes</p>
        <h2 id="titre-logigramme-complet">Le logigramme complet des cinq phases</h2>
        <p class="chapeau section-chapeau">
          Les cinq rangées réunies au même endroit : cliquez sur n'importe quelle case pour ouvrir directement l'étape correspondante.
        </p>
        <div id="bandeau-role-ensemble"></div>
        <div id="hote-logigramme-complet"></div>
        <div id="fiche-role-ensemble" class="role-synthese"></div>
      </div>
    </section>

    ${rendreCouloirs()}

    <!-- 3. Le quiz de toute la route -->
    <section
      id="quiz-toute-la-route"
      class="section-bande section-fond-page"
      aria-label="Quiz de toute la route"
    >
      <div class="conteneur">
        <p class="section-surtitre">Bilan de l'itinéraire</p>
        <h2>Quiz de toute la route</h2>
        <p class="chapeau section-chapeau">
          Questions générales et deux questions par phase pour vérifier que vous maîtrisez l'ensemble du processus, de Cadrer jusqu'à la mise en exploitation.
        </p>
        <div id="hote-quiz-toute-la-route"></div>
      </div>
    </section>

    <!-- 4. Navigation de fin de page -->
    <section
      class="section-bande section-fond-teinte"
      aria-label="Poursuivre la navigation"
    >
      <div class="conteneur">
        <nav class="nav-phase-bas" aria-label="Navigation de fin de vue d'ensemble">
          <a class="bouton bouton-secondaire" href="phase-5-integrer.html">
            ← Phase 5 : Intégrer
          </a>
          <a class="bouton bouton-principal" href="index.html">
            Revenir à l'accueil →
          </a>
        </nav>
      </div>
    </section>
  `);

  const hoteLogiComplet = conteneur.querySelector('#hote-logigramme-complet');
  const hoteQuizComplet = conteneur.querySelector('#hote-quiz-toute-la-route');

  monterLogigrammeComplet(hoteLogiComplet);
  brancherChoixPhase(hoteLogiComplet);
  preparerQuiz(hoteQuizComplet, {
    identifiant: 'toute-la-route',
    titre: 'Quiz de toute la route — Les 5 phases',
    phaseNumero: 5
  });
}

/**
 * Identifie les interventions par leur texte et affiche la fiche sous le logigramme.
 * @param {HTMLElement} conteneur Racine de Vue d'ensemble.
 * @param {object|null} resume Résumé du rôle suivi ou null à l'état neutre.
 * @returns {void}
 */
export function actualiserRoleVueEnsemble(conteneur, resume) {
  const logigramme = conteneur.querySelector('#hote-logigramme-complet');
  const fiche = conteneur.querySelector('#fiche-role-ensemble');
  afficherEtape(logigramme, resume?.numerosPrincipaux[0] ?? 1);
  surlignerRoleLogigramme(logigramme, resume?.numerosPrincipaux ?? []);
  logigramme.querySelectorAll('.suivi-repere').forEach(repere => repere.remove());
  if (!resume) {
    fiche.innerHTML = `<a href="#selecteur-role-phase">Choisissez un rôle dans le bandeau</a> pour consulter sa fiche.`;
    return;
  }

  logigramme.querySelectorAll('.est-etape-du-role .logi-case-entete').forEach(entete => {
    const repere = document.createElement('span');
    repere.className = 'suivi-repere';
    repere.textContent = 'Votre étape';
    entete.append(repere);
  });
  fiche.innerHTML = rendreFicheRoleHtml(construireFicheRole(resume.role.id));
  // Le suivi est déjà actif et se pilote depuis le bandeau.
  fiche.querySelector('.fiche-suivi').remove();
}

/** Sélectionne une rangée sans masquer les autres sur grand écran. */
function choisirPhase(hote, phase) {
  hote.querySelectorAll('[data-choix-phase]').forEach(bouton => {
    bouton.setAttribute('aria-pressed', String(bouton.dataset.choixPhase === phase));
  });
  hote.querySelectorAll('[data-logi-complet-phase]').forEach(ligne => {
    ligne.classList.toggle('est-affichee', ligne.dataset.logiCompletPhase === phase);
  });
}

/** Retrouve la phase dans le logigramme, sans dupliquer les plages d’étapes. */
function afficherEtape(hote, numero) {
  const carte = hote.querySelector(`[data-logi-etape="${Number(numero)}"]`);
  if (carte) {
    choisirPhase(hote, carte.closest('[data-logi-complet-phase]').dataset.logiCompletPhase);
  }
  return carte;
}

/** Synchronise les commandes avec le sommaire et les liens directs. */
function brancherChoixPhase(hote) {
  choisirPhase(hote, '1');
  hote.querySelector('.logi-choix').addEventListener('click', evenement => {
    const bouton = evenement.target.closest('[data-choix-phase]');
    if (bouton) choisirPhase(hote, bouton.dataset.choixPhase);
  });
  window.addEventListener('gps:ouvrir-etape', evenement => {
    afficherEtape(hote, evenement.detail.numero);
  });
  const rejoindre = () => {
    const numero = location.hash.match(/^#etape-(\d+)$/)?.[1];
    if (numero && matchMedia('(max-width: 640px)').matches) {
      afficherEtape(hote, numero)?.scrollIntoView();
    }
  };
  window.addEventListener('hashchange', rejoindre);
  requestAnimationFrame(rejoindre);
}
