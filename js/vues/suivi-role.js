/** Bandeau partagé des phases et de Vue d'ensemble. Le rôle seul est mémorisé dans l'onglet. */
import { listerRoles, resumerRole, lireRoleChoisi, enregistrerRoleChoisi } from '../logique/roles.js';
import { calculerSuiviRole } from '../logique/suivi-role.js?v=9.18';
import { echapperHtml } from './accueil-roles-rendu.js?v=9.18';
import { pictogrammeSvg } from './pictogrammes.js?v=9.18';

function lienNavigation(destination, sens) {
  if (!destination) return '';
  const precedent = sens === 'precedente';
  const libelle = precedent ? 'Étape précédente' : 'Étape suivante';
  const detail = destination.numero
    ? `${destination.numero} · ${destination.phaseNom}`
    : "Vue d'ensemble";
  return `<a class="suivi-direction" data-${sens} href="${echapperHtml(destination.url)}"
             aria-label="${libelle}" aria-describedby="suivi-${sens}">
    <span>${libelle}</span>
    <strong id="suivi-${sens}">${echapperHtml(detail)}</strong>
  </a>`;
}

/**
 * Rend les liens de la page ou indique que le rôle n'y intervient pas.
 * @param {object} suivi Navigation du rôle sur cette page.
 * @param {object} role Rôle suivi.
 * @returns {string} Contenu du repère de la page.
 */
export function liensEtapes(suivi, role) {
  if (!suivi.etapes.length) {
    return `Le rôle ${echapperHtml(role.libelle)} n'intervient pas dans cette phase.`;
  }
  return suivi.etapes.map(({ numero, url, intitule }) => `
    <a class="suivi-etape" href="${echapperHtml(url)}" title="${echapperHtml(intitule)}"
       ${numero === suivi.courante ? 'aria-current="step"' : ''}>Étape ${numero}</a>`).join('');
}

/**
 * Monte le sélecteur commun et synchronise la page avec le rôle de l'onglet.
 * @param {HTMLElement} hote Conteneur du bandeau.
 * @param {string|null} idPhase Identifiant de phase, ou null sur Vue d'ensemble.
 * @param {Function} surChangement Met à jour le surlignage et la fiche éventuelle.
 * @returns {void}
 */
export function monterSuiviRole(hote, idPhase, surChangement) {
  const options = listerRoles().map(role =>
    `<option value="${echapperHtml(role.id)}">${echapperHtml(role.libelle)}</option>`
  ).join('');
  hote.innerHTML = `
    <div class="bandeau-role-phase suivi-role">
      <div class="bandeau-role-gauche">
        ${pictogrammeSvg('role', { taille: 22 })}
        <label for="selecteur-role-phase">Suivi du rôle</label>
        <span class="badge-role" hidden></span>
      </div>
      <select id="selecteur-role-phase" class="selecteur-role-phase">
        <option value="">Choisir un rôle</option>
        ${options}
      </select>
      <div class="bandeau-role-info" aria-live="polite"></div>
      <div class="suivi-emplacement">
        <nav class="suivi-commandes" aria-label="Parcours du rôle" hidden>
          <span data-directions></span>
          <button type="button" class="suivi-arret">Arrêter le suivi</button>
        </nav>
      </div>
      <p class="suivi-erreur" role="alert" hidden>Le stockage de l'onglet est indisponible.</p>
    </div>`;

  const selecteur = hote.querySelector('select');
  const badge = hote.querySelector('.badge-role');
  const info = hote.querySelector('.bandeau-role-info');
  const commandes = hote.querySelector('nav');
  const directions = hote.querySelector('[data-directions]');
  const erreur = hote.querySelector('.suivi-erreur');
  let resume = null;

  function actualiserEtapes(numero) {
    const suivi = calculerSuiviRole(resume, idPhase, numero);
    info.innerHTML = suivi ? liensEtapes(suivi, resume.role) : 'Choisissez un rôle pour suivre ses étapes dans cet onglet.';
    if (suivi && !idPhase) {
      info.insertAdjacentHTML('beforeend', '<a href="#fiche-role">Voir ma fiche</a>');
    }
    directions.innerHTML = suivi
      ? lienNavigation(suivi.precedente, 'precedente') + lienNavigation(suivi.suivante, 'suivante')
      : '';
  }

  function lireAncre() {
    const numero = Number(window.location.hash.match(/^#etape-(\d+)$/)?.[1]);
    actualiserEtapes(numero);
  }

  function synchroniser() {
    resume = resumerRole(lireRoleChoisi());
    selecteur.value = resume?.role.id ?? '';
    badge.hidden = commandes.hidden = !resume;
    badge.textContent = resume?.role.libelle ?? '';
    badge.style.backgroundColor = resume?.role.couleur ?? '';
    lireAncre();
    surChangement(resume);
  }

  function choisir(id) {
    erreur.hidden = enregistrerRoleChoisi(id);
    synchroniser();
  }

  selecteur.addEventListener('change', () => choisir(selecteur.value || null));
  hote.querySelector('.suivi-arret').addEventListener('click', () => {
    choisir(null);
    selecteur.focus();
  });
  window.addEventListener('gps:progression-effacee', synchroniser);
  window.addEventListener('pageshow', evenement => {
    if (evenement.persisted) synchroniser();
  });

  synchroniser();
  if (!idPhase) return;

  // Le champ d'accès direct du sommaire ouvre une fiche sans changer l'URL.
  window.addEventListener('gps:ouvrir-etape', evenement => actualiserEtapes(evenement.detail.numero));
  // Conserver l'accès clavier à la suite du parcours après chaque saut d'ancre.
  function ciblerSuite() {
    if (resume && info.querySelector('[aria-current]')) {
      directions.querySelector('[data-suivante]').focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', () => {
    lireAncre();
    ciblerSuite();
  });

  // Au changement de page, les polices peuvent déplacer la cible du saut initial.
  window.addEventListener('load', async () => {
    if (!resume || !info.querySelector('[aria-current]')) return;
    const cible = document.getElementById(location.hash.slice(1));
    await document.fonts.ready;
    if (cible?.matches(':target') && resume) {
      cible.scrollIntoView({ block: 'start', behavior: 'instant' });
      ciblerSuite();
    }
  }, { once: true });

  // Pendant la lecture, les mêmes commandes restent accessibles sous le sommaire.
  const section = document.getElementById('etapes-phase');
  const observateur = new IntersectionObserver(([entree]) => {
    hote.classList.toggle('suivi-en-lecture', entree.isIntersecting);
  }, { rootMargin: '-160px 0px -150px 0px' });
  observateur.observe(section);
}
