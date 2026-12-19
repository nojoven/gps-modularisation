/**
 * ============================================================================
 *  LOGIQUE DES RÔLES — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Fonctions pures (sans DOM) pour filtrer les étapes portées par un rôle
 *  officiel du logigramme (y compris les étapes partagées comme l'étape 17),
 *  résumer son périmètre d'intervention et suivre un rôle dans l'onglet.
 */

import { ROLES, ETAPES, PHASES } from '../../donnees/processus.js?v=9.28';
import {
  etapeParNumero,
  phaseParId,
  etapesDeLaPhase,
  phaseDeLEtape,
  urlDeLaPhase
} from './navigation.js?v=9.28';
import {
  CLES_STOCKAGE,
  stockageOnglet,
  lireJSON,
  ecrireJSON,
  supprimerCle
} from './stockage.js?v=9.28';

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
 * Contrôleur qualité pédagogique et Gestionnaire LMS).
 *
 * @param {string} idRole Identifiant du rôle officiel.
 * @param {object} [options={}] Options de filtrage.
 * @param {Array<object>} [options.etapes=ETAPES] Liste des étapes.
 * @param {Array<object>} [options.roles=ROLES] Liste des rôles officiels.
 * @returns {Array<object>} Étapes correspondantes (tableau vide si rôle inconnu).
 */
export function etapesDuRole(
  idRole,
  { etapes = ETAPES, roles = ROLES } = {}
) {
  const role = roleOfficielParId(idRole, roles);
  if (!role) {
    return [];
  }

  return etapes
    .filter(
      (etape) =>
        Array.isArray(etape.porteurs) && etape.porteurs.includes(role.id)
    )
    .sort((a, b) => a.numero - b.numero);
}

/**
 * Retrouve les seuls porteurs de l'étape dans l'ordre officiel des rôles.
 * @param {number|string} numero Numéro de l'étape.
 * @returns {Array<object>} Porteurs ou liste vide pour une étape inconnue.
 */
export function rolesDeLEtape(numero) {
  const etape = etapeParNumero(numero);
  return ROLES.filter((role) => etape?.porteurs.includes(role.id));
}

/**
 * Renvoie les rôles officiels porteurs d'au moins une étape d'une phase donnée,
 * dans l'ordre officiel du logigramme et sans doublon (étape 17 et ses deux
 * rôles compris ; ignore tout identifiant de porteur inconnu).
 *
 * @param {string} idOuClePhase Identifiant (`produire`) ou clé Excel (`PRODUIRE`).
 * @param {object} [options={}] Données injectables pour les tests.
 * @param {Array<object>} [options.etapes=ETAPES] Liste des étapes.
 * @param {Array<object>} [options.phases=PHASES] Liste des phases.
 * @param {Array<object>} [options.roles=ROLES] Liste des rôles officiels.
 * @returns {Array<object>} Rôles officiels concernés (tableau vide si phase inexistante).
 */
export function rolesDeLaPhase(
  idOuClePhase,
  { etapes = ETAPES, phases = PHASES, roles = ROLES } = {}
) {
  const phase = phaseParId(idOuClePhase, phases);
  if (!phase) {
    return [];
  }

  const etapesPhase = etapesDeLaPhase(phase.id, etapes, phases);
  const idsPorteurs = new Set();
  for (const etape of etapesPhase) {
    if (!Array.isArray(etape.porteurs)) {
      continue;
    }
    for (const idPorteur of etape.porteurs) {
      const role = roleOfficielParId(idPorteur, roles);
      if (role) {
        idsPorteurs.add(role.id);
      }
    }
  }

  return roles
    .filter((role) => idsPorteurs.has(role.id))
    .map((role) => ({ ...role }));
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
 * étapes du processus (1 à 20), postes de contrôle, phases concernées et
 * phrase de synthèse.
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

  const etapesPrincipales = etapesDuRole(role.id, {
    etapes,
    roles
  }).map((etape) => enrichirEtape(etape, phases));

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
    toutesEtapes: etapesPrincipales,
    numerosPrincipaux: etapesPrincipales.map((e) => e.numero),
    nombreEtapes: etapesPrincipales.length,
    nombreTotalEtapes: etapesPrincipales.length,
    nombreControles: etapesPrincipales.filter((e) => e.estPointDeControle).length,
    phasesConcernees,
    phraseResume: formaterResumeInterventions(etapesPrincipales.length)
  };
}

/**
 * Lit l'identifiant du rôle suivi dans l'onglet et vérifie qu'il
 * correspond toujours à un rôle officiel connu.
 *
 * @param {object|null} [support] Stockage cible (injectable pour les tests).
 * @param {Array<object>} [roles=ROLES] Liste des rôles officiels.
 * @returns {string|null} Identifiant valide du rôle ou `null`.
 */
export function lireRoleChoisi(support = stockageOnglet(), roles = ROLES) {
  const valeur = lireJSON(CLES_STOCKAGE.roleChoisi, null, support);

  const role = roleOfficielParId(valeur, roles);
  return role ? role.id : null;
}

/**
 * Suit un rôle officiel dans l'onglet, ou efface le choix si
 * `idRole` vaut `null` ou une chaîne vide. Refuse un rôle inconnu.
 *
 * @param {string|null} idRole Identifiant du rôle à enregistrer, ou `null` pour effacer.
 * @param {object|null} [support] Stockage cible (injectable pour les tests).
 * @param {Array<object>} [roles=ROLES] Liste des rôles officiels.
 * @returns {boolean} `true` si l'opération a réussi, `false` sinon.
 */
export function enregistrerRoleChoisi(idRole, support = stockageOnglet(), roles = ROLES) {
  if (idRole === null || idRole === '') {
    return supprimerCle(CLES_STOCKAGE.roleChoisi, support);
  }

  const role = roleOfficielParId(idRole, roles);
  if (!role) {
    return false;
  }

  return ecrireJSON(CLES_STOCKAGE.roleChoisi, role.id, support);
}
