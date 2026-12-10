/**
 * ============================================================================
 *  VUE LISTE DES ÉTAPES ET CARTES DE PHASES — GPS DE LA MODULARISATION
 * ============================================================================
 *  Affiche les étapes de chaque phase et les cartes des cinq phases sur
 *  l'accueil exclusivement à partir des données de `donnees/processus.js`.
 */

import {
  phasesPrincipales,
  phaseParId,
  etapesDeLaPhase,
  phasePrecedente,
  phaseSuivante,
  urlDeLaPhase,
  roleParId
} from '../logique/navigation.js';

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
 * Génère les badges de rôles (couleur du logigramme + libellé officiel)
 * pour une liste d'identifiants de rôles.
 *
 * @param {Array<string>} idsRoles Liste des identifiants de rôles porteurs.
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
 * Génère le HTML d'une liste d'étapes officielle.
 *
 * @param {Array<object>} etapes Étapes à afficher.
 * @returns {string} Balise `<ol class="liste-etapes">…</ol>`.
 */
function rendreListeEtapes(etapes) {
  const items = etapes
    .map((etape) => {
      const badgeControle = etape.estPointDeControle
        ? `<span class="badge-controle"><span class="losange" aria-hidden="true"></span>Poste de contrôle</span>`
        : '';

      return `
        <li id="etape-${etape.numero}" class="carte apparition">
          <div class="etape-entete">
            <span class="etape-numero" aria-label="Étape ${etape.numero}">${etape.numero}</span>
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
 * Affiche le contenu socle d'une page de phase : en-tête, liste de ses étapes
 * tirée de `donnees/processus.js`, section « Après la mise en exploitation »
 * (étapes 21 à 24) sur Intégrer, et liens vers les phases adjacentes.
 *
 * @param {string} idPhase Identifiant de la phase (`cadrer`, `concevoir`, etc.).
 */
export function afficherPagePhaseSocle(idPhase) {
  const cible = document.getElementById('zone-phase');
  const phase = phaseParId(idPhase);
  if (!cible || !phase) {
    return;
  }

  const etapes = etapesDeLaPhase(idPhase);
  const precedente = phasePrecedente(idPhase);
  const suivante = phaseSuivante(idPhase);
  const plage = `${phase.etapes[0]} à ${phase.etapes[phase.etapes.length - 1]}`;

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
    : `<a class="bouton bouton-principal" href="index.html">Revenir à la carte de l'accueil</a>`;

  cible.innerHTML = `
    <header class="entete-page apparition">
      <div class="entete-page-meta">
        <span class="etiquette-phase">Phase ${phase.numero} sur 5 · Étapes ${plage}</span>
        <span class="duree-lecture">Lecture indicative : 2 min</span>
      </div>
      <h1>${echapperHtml(phase.nom)}</h1>
      <p class="texte-secondaire">
        Liste officielle des étapes de la phase « ${echapperHtml(phase.nom)} » issue du référentiel du processus INNOP'IA.
      </p>
    </header>

    <section aria-label="Étapes de la phase ${echapperHtml(phase.nom)}">
      ${rendreListeEtapes(etapes)}
    </section>

    ${blocApresArrivee}

    <nav class="navigation-phases" aria-label="Navigation entre phases">
      ${lienPrecedent}
      ${lienSuivant}
    </nav>
  `;
}

/**
 * Affiche sur la page d'accueil la grille des cinq phases principales
 * (squelette du Prompt 2 avant l'enrichissement complet du Prompt 6).
 */
export function afficherPhasesAccueilSocle() {
  const cible = document.getElementById('grille-phases-accueil');
  if (!cible) {
    return;
  }

  const phases = phasesPrincipales();
  cible.innerHTML = phases
    .map((phase) => {
      const debut = phase.etapes[0];
      const fin = phase.etapes[phase.etapes.length - 1];
      const nbEtapes = phase.etapes.length;
      const nbControles = etapesDeLaPhase(phase.id).filter(
        (etape) => etape.estPointDeControle
      ).length;
      const infoControles =
        nbControles > 0
          ? ` · ${nbControles} poste${nbControles > 1 ? 's' : ''} de contrôle`
          : '';

      return `
        <li>
          <a class="carte-lien" href="${urlDeLaPhase(phase.id)}">
            <article class="carte apparition">
              <span class="etiquette-phase">Phase ${phase.numero}</span>
              <h3>${echapperHtml(phase.nom)}</h3>
              <p class="texte-secondaire">
                Étapes ${debut} à ${fin} (${nbEtapes} étapes${infoControles})
              </p>
            </article>
          </a>
        </li>
      `;
    })
    .join('');
}
