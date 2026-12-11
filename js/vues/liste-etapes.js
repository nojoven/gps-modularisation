/**
 * ============================================================================
 *  VUE BANDEAU ET LISTE DES ÉTAPES DES PAGES DE PHASE — INNOPIA
 * ============================================================================
 *  Affiche le bandeau coloré de chaque phase en tête des cinq pages de phase
 *  (numéro graphique, pictogramme SVG, couleur de phase, plage d'étapes) et
 *  la liste des étapes issue exclusivement de `donnees/processus.js`.
 */

import {
  phaseParId,
  etapesDeLaPhase,
  phasePrecedente,
  phaseSuivante,
  urlDeLaPhase,
  roleParId
} from '../logique/navigation.js';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=8.1';

/**
 * Échappe les caractères spéciaux HTML avant insertion dans le DOM.
 *
 * @param {string} texte Texte brut issu des données.
 * @returns {string} Texte sûr pour le HTML.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Génère les badges de rôles (couleur officielle du logigramme + libellé)
 * pour une liste d'identifiants de rôles.
 *
 * @param {Array<string>} idsRoles Identifiants des rôles porteurs.
 * @returns {string} Fragment HTML des badges.
 */
function rendreBadgesRoles(idsRoles) {
  return idsRoles
    .map((id) => {
      const role = roleParId(id);
      if (!role) {
        return '';
      }
      const fond = role.couleur ? ` style="background-color: ${role.couleur};"` : '';
      return `<span class="badge-role"${fond}>${echapperHtml(role.libelle)}</span>`;
    })
    .join('');
}

/**
 * Génère le HTML d'une liste d'étapes officielle, colorée selon la phase.
 *
 * @param {Array<object>} etapes Étapes à afficher.
 * @param {number|null} [phaseNumero=null] Numéro de phase (1 à 5) pour la pastille.
 * @returns {string} Balise `<ol class="liste-etapes">…</ol>`.
 */
function rendreListeEtapes(etapes, phaseNumero = null) {
  const couleurNum =
    phaseNumero >= 1 && phaseNumero <= 5
      ? ` style="background-color: var(--phase-${phaseNumero}-texte);"`
      : '';

  const items = etapes
    .map((etape) => {
      const badgeControle = etape.estPointDeControle
        ? `<span class="badge-controle"><span class="losange" aria-hidden="true"></span>Poste de contrôle</span>`
        : '';

      return `
        <li id="etape-${etape.numero}" class="carte apparition">
          <div class="etape-entete">
            <span class="etape-numero"${couleurNum} aria-label="Étape ${etape.numero}">${etape.numero}</span>
            <h2 class="etape-titre">${echapperHtml(etape.intitule)}</h2>
            ${badgeControle}
          </div>
          <div class="etape-meta" aria-label="Rôle porteur">
            <span class="texte-secondaire">Porteur :</span>
            ${rendreBadgesRoles(etape.porteurs)}
          </div>
        </li>
      `;
    })
    .join('');

  return `<ol class="liste-etapes">${items}</ol>`;
}

/**
 * Affiche le bandeau coloré d'en-tête d'une page de phase, sa liste d'étapes
 * (plus les étapes 21 à 24 sur Intégrer) et les liens de navigation entre phases.
 *
 * @param {string} idPhase Identifiant de la phase (`cadrer`, `concevoir`…).
 */
export function afficherPagePhaseSocle(idPhase) {
  const cible = document.getElementById('zone-phase');
  const phase = phaseParId(idPhase);
  if (!cible || !phase) {
    return;
  }

  const etapes = etapesDeLaPhase(idPhase);
  const nbControles = etapes.filter((e) => e.estPointDeControle).length;
  const precedente = phasePrecedente(idPhase);
  const suivante = phaseSuivante(idPhase);
  const plage = `${phase.etapes[0]} à ${phase.etapes[phase.etapes.length - 1]}`;
  const numeroFormate = String(phase.numero).padStart(2, '0');

  const badgeControlesBandeau =
    nbControles > 0
      ? `<span class="badge-controle"><span class="losange" aria-hidden="true"></span>${nbControles} poste${nbControles > 1 ? 's' : ''} de contrôle</span>`
      : '';

  let blocApresArrivee = '';
  if (idPhase === 'integrer') {
    const phaseMaj = phaseParId('mettre-a-jour');
    const etapesMaj = etapesDeLaPhase('mettre-a-jour');
    blocApresArrivee = `
      <section id="apres-arrivee" class="section-apres-arrivee section-longue" aria-labelledby="titre-apres-arrivee">
        <h2 id="titre-apres-arrivee">Après la mise en exploitation — ${echapperHtml(phaseMaj.nom)}</h2>
        <p class="texte-secondaire">
          Étapes ${phaseMaj.etapes[0]} à ${phaseMaj.etapes[phaseMaj.etapes.length - 1]} : maintenance et conformité continue une fois la formation en exploitation.
        </p>
        ${rendreListeEtapes(etapesMaj)}
      </section>
    `;
  }

  const lienPrecedent = precedente
    ? `<a class="bouton bouton-secondaire" href="${urlDeLaPhase(precedente.id)}">← Phase précédente : ${echapperHtml(precedente.nom)}</a>`
    : `<a class="bouton bouton-secondaire" href="index.html">← Retour à l'accueil</a>`;

  const lienSuivant = suivante
    ? `<a class="bouton bouton-principal" href="${urlDeLaPhase(suivante.id)}">Phase suivante : ${echapperHtml(suivante.nom)} →</a>`
    : `<a class="bouton bouton-principal" href="index.html">Revenir à l'itinéraire de l'accueil</a>`;

  cible.innerHTML = `
    <header class="bandeau-phase bandeau-phase-${phase.numero} apparition">
      <div class="bandeau-phase-deco" aria-hidden="true">${numeroFormate}</div>
      <div class="bandeau-phase-contenu">
        <div class="bandeau-phase-meta">
          <span class="bandeau-phase-picto">
            ${pictogrammeSvg(pictoDeLaPhase(phase.numero), { taille: 22 })}
          </span>
          <span class="bandeau-phase-etiquette">Phase ${phase.numero} sur 5 · Étapes ${plage}</span>
          ${badgeControlesBandeau}
        </div>
        <h1>${echapperHtml(phase.nom)}</h1>
        <p class="chapeau">
          Les étapes officielles de la phase « ${echapperHtml(phase.nom)} » dans le processus commun de modularisation INNOPIA.
        </p>
      </div>
    </header>

    <section aria-label="Étapes de la phase ${echapperHtml(phase.nom)}">
      ${rendreListeEtapes(etapes, phase.numero)}
    </section>

    ${blocApresArrivee}

    <nav class="navigation-phases" aria-label="Navigation entre phases">
      ${lienPrecedent}
      ${lienSuivant}
    </nav>
  `;
}
