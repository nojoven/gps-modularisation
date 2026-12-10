/**
 * ============================================================================
 *  LOGIQUE DES RÔLES — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures (sans DOM) pour filtrer les étapes portées par un rôle
 *  officiel du logigramme (y compris les étapes partagées comme l'étape 17),
 *  résumer son périmètre d'intervention et mémoriser le rôle choisi dans le
 *  stockage local protégé.
 */

import { ROLES, ETAPES, PHASES } from '../../donnees/processus.js';
import { phaseDeLEtape, urlDeLaPhase } from './navigation.js';
import {
  CLES_STOCKAGE,
  lireJSON,
  ecrireJSON,
  supprimerCle
} from './stockage.js';

/**
 * Renvoie la liste des rôles officiels dans l'ordre du logigramme.
 *
 * @param {Array<object>} [roles=ROLES] Liste des rôles.
 * @returns {Array<object>} Copie superficielle des rôles officiels.
 */
export function listerRoles(roles = ROLES) {
  return roles.map((role) => ({ ...role }));
}

/**
 * Recherche un rôle officiel par identifiant (insensible à la casse).
 * Renvoie `null` si l'identifiant est absent ou inconnu.
 *
 * @param {string} idRole Identifiant recherché (ex. `'pilote'`).
 * @param {Array<object>} [roles=ROLES] Liste des rôles officiels.
 * @returns {object|null} Le rôle trouvé ou `null`.
 */
export function roleOfficielParId(idRole, roles = ROLES) {
  if (typeof idRole !== 'string' || idRole.trim() === '') {
    return null;
  }
  const normalise = idRole.trim().toLowerCase();
  return roles.find((role) => role.id === normalise) ?? null;
}

/**
 * Renvoie les étapes où le rôle intervient comme porteur, dans l'ordre
 * croissant des numéros. Gère les rôles partagés (ex. étape 17 portée par
 * Contrôleur qualité pédagogique et Gestionnaire LMS, étape 23 partagée).
 *
 * @param {string} idRole Identifiant du rôle officiel.
 * @param {object} [options={}] Options de filtrage.
 * @param {boolean} [options.inclureApresExploitation=false] Inclut les étapes 21 à 24.
 * @param {Array<object>} [options.etapes=ETAPES] Liste des étapes.
 * @param {Array<object>} [options.roles=ROLES] Liste des rôles officiels.
 * @returns {Array<object>} Étapes correspondantes (tableau vide si rôle inconnu).
 */
export function etapesDuRole(
  idRole,
  { inclureApresExploitation = false, etapes = ETAPES, roles = ROLES } = {}
) {
  const role = roleOfficielParId(idRole, roles);
  if (!role) {
    return [];
  }

  return etapes
    .filter((etape) => {
      if (!inclureApresExploitation && etape.numero > 20) {
        return false;
      }
      return Array.isArray(etape.porteurs) && etape.porteurs.includes(role.id);
    })
    .sort((a, b) => a.numero - b.numero);
}

/**
 * Enrichit une étape avec les repères de phase et d'URL nécessaires aux vues.
 *
 * @param {object} etape Étape brute issue de `donnees/processus.js`.
 * @param {Array<object>} phases Liste complète des phases.
 * @returns {object} Étape enrichie.
 */
function enrichirEtape(etape, phases) {
  const phase = phaseDeLEtape(etape.numero, phases);
  const phaseId = phase ? phase.id : null;
  return {
    numero: etape.numero,
    intitule: etape.intitule.replace(/\s*\n\s*/g, ' — '),
    estPointDeControle: Boolean(etape.estPointDeControle),
    estPartagee: Array.isArray(etape.porteurs) && etape.porteurs.length > 1,
    porteurs: [...(etape.porteurs ?? [])],
    phaseId,
    phaseNumero: phase ? phase.numero : null,
    phaseNom: phase ? phase.nom : '',
    url: phaseId ? urlDeLaPhase(phaseId, etape.numero) : null
  };
}

/**
 * Formate la phrase de synthèse « Vous intervenez à N étape(s) ».
 *
 * @param {number} nombre Nombre d'étapes sur l'itinéraire principal (1 à 20).
 * @returns {string} Phrase prête à afficher.
 */
export function formaterResumeInterventions(nombre) {
  const n = Math.max(0, Number(nombre) || 0);
  return n <= 1
    ? `Vous intervenez à ${n} étape`
    : `Vous intervenez à ${n} étapes`;
}

/**
 * Construit le résumé complet des interventions d'un rôle officiel :
 * étapes de l'itinéraire principal (1 à 20), étapes après mise en exploitation
 * (21 à 24), postes de contrôle, phases concernées et phrase de synthèse.
 *
 * @param {string} idRole Identifiant du rôle officiel.
 * @param {object} [options={}] Données injectables pour les tests.
 * @param {Array<object>} [options.etapes=ETAPES] Liste complète des étapes.
 * @param {Array<object>} [options.phases=PHASES] Liste complète des phases.
 * @param {Array<object>} [options.roles=ROLES] Liste des rôles officiels.
 * @returns {object|null} Résumé structuré ou `null` si le rôle est inconnu.
 */
export function resumerRole(
  idRole,
  { etapes = ETAPES, phases = PHASES, roles = ROLES } = {}
) {
  const role = roleOfficielParId(idRole, roles);
  if (!role) {
    return null;
  }

  const toutes = etapesDuRole(role.id, {
    inclureApresExploitation: true,
    etapes,
    roles
  }).map((etape) => enrichirEtape(etape, phases));

  const etapesPrincipales = toutes.filter((e) => e.numero <= 20);
  const etapesApresExploitation = toutes.filter((e) => e.numero > 20);
  const idsPhases = new Set(etapesPrincipales.map((e) => e.phaseId));
  const phasesConcernees = phases
    .filter((phase) => phase.perimetrePrincipal && idsPhases.has(phase.id))
    .map((phase) => ({
      id: phase.id,
      numero: phase.numero,
      nom: phase.nom,
      url: urlDeLaPhase(phase.id)
    }));

  return {
    role: { ...role },
    etapesPrincipales,
    etapesApresExploitation,
    toutesEtapes: toutes,
    numerosPrincipaux: etapesPrincipales.map((e) => e.numero),
    numerosApresExploitation: etapesApresExploitation.map((e) => e.numero),
    nombreEtapes: etapesPrincipales.length,
    nombreTotalEtapes: toutes.length,
    nombreControles: etapesPrincipales.filter((e) => e.estPointDeControle).length,
    phasesConcernees,
    phraseResume: formaterResumeInterventions(etapesPrincipales.length)
  };
}

/**
 * Lit l'identifiant du rôle mémorisé dans le stockage local et vérifie qu'il
 * correspond toujours à un rôle officiel connu.
 *
 * @param {object|null} [support] Stockage cible (injectable pour les tests).
 * @param {Array<object>} [roles=ROLES] Liste des rôles officiels.
 * @returns {string|null} Identifiant valide du rôle ou `null`.
 */
export function lireRoleChoisi(support, roles = ROLES) {
  const valeur =
    support === undefined
      ? lireJSON(CLES_STOCKAGE.roleChoisi, null)
      : lireJSON(CLES_STOCKAGE.roleChoisi, null, support);

  const role = roleOfficielParId(valeur, roles);
  return role ? role.id : null;
}

/**
 * Mémorise un rôle officiel dans le stockage local, ou efface le choix si
 * `idRole` vaut `null` ou une chaîne vide. Refuse un rôle inconnu.
 *
 * @param {string|null} idRole Identifiant du rôle à enregistrer, ou `null` pour effacer.
 * @param {object|null} [support] Stockage cible (injectable pour les tests).
 * @param {Array<object>} [roles=ROLES] Liste des rôles officiels.
 * @returns {boolean} `true` si l'opération a réussi, `false` sinon.
 */
export function enregistrerRoleChoisi(idRole, support, roles = ROLES) {
  if (idRole === null || idRole === '') {
    return support === undefined
      ? supprimerCle(CLES_STOCKAGE.roleChoisi)
      : supprimerCle(CLES_STOCKAGE.roleChoisi, support);
  }

  const role = roleOfficielParId(idRole, roles);
  if (!role) {
    return false;
  }

  return support === undefined
    ? ecrireJSON(CLES_STOCKAGE.roleChoisi, role.id)
    : ecrireJSON(CLES_STOCKAGE.roleChoisi, role.id, support);
}
