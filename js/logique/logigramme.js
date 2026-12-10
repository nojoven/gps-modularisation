/**
 * ============================================================================
 *  LOGIQUE DU LOGIGRAMME ET DES POSTES DE CONTRÔLE — INNOPIA
 * ============================================================================
 *  Fonctions pures (sans DOM) reconstruisant la rangée du logigramme officiel
 *  pour chacune des cinq phases depuis `donnees/processus.js` et `donnees/kit.js` :
 *  - formes (`rectangle` pour une étape, `losange` pour un poste de contrôle) ;
 *  - couleurs officielles des rôles porteurs (`ROLES[].couleur`) ;
 *  - ordre strict des étapes et détection des passages de relais ;
 *  - filtrage propre des `POINTS_OUVERTS` (sans `?` ni mention « à confirmer ») ;
 *  - modèle des trois réponses d'un poste de contrôle avec demi-tour en cas de refus.
 */

import {
  ETAPES,
  PHASES,
  ROLES,
  DESTINATAIRES_COLLECTIFS
} from '../../donnees/processus.js';
import { QUI_FAIT_QUOI, STATUTS_DE_VALIDATION } from '../../donnees/kit.js';
import { phaseParId, etapesDeLaPhase, roleParId } from './navigation.js';

/** Postes de contrôle explicitement cités par la revue de validation du kit (§ 6). */
export const POSTES_AVEC_REVUE_KIT = Object.freeze([5, 8, 11, 15, 20]);

/**
 * Surcharge de couleur de case issue du logigramme PDF officiel lorsque
 * plusieurs porteurs figurent dans l'Excel (étape 17 : couleur Gestionnaire LMS).
 */
const COULEUR_ROLE_LOGIGRAMME_PAR_ETAPE = Object.freeze({
  17: 'lms'
});

/**
 * Nettoie un libellé issu de l'Excel pour l'affichage public, conformément à
 * `AGENTS.md § 5` (supprime le point d'interrogation des points ouverts sans
 * prendre parti, et reformule la ligne EVAL de l'étape 19 comme le kit).
 *
 * @param {string} texte Chaîne issue de l'Excel.
 * @param {number} numeroEtape Numéro d'étape concerné.
 * @returns {string} Texte prêt pour l'affichage.
 */
export function nettoyerTexteEtape(texte, numeroEtape) {
  const brut = String(texte ?? '').trim();
  if (numeroEtape === 19 && /parcours\s+EVAL/i.test(brut) && brut.endsWith('?')) {
    return "Et, s'il est retenu, saisit le parcours d'évaluation";
  }
  return brut.replace(/\s*\?+\s*$/, '').trim();
}

/**
 * Reconstruit le modèle complet de la rangée du logigramme officiel pour une
 * phase principale donnée (1 à 5), prêt pour la vue et les animations.
 *
 * @param {string} idPhase Identifiant de la phase (`cadrer` à `integrer`).
 * @param {object} [sources={}] Sources injectables pour les tests.
 * @param {Array<object>} [sources.etapes=ETAPES] Étapes officielles.
 * @param {Array<object>} [sources.phases=PHASES] Phases officielles.
 * @param {Array<object>} [sources.roles=ROLES] Rôles officiels.
 * @param {Array<object>} [sources.collectifs=DESTINATAIRES_COLLECTIFS] Destinataires collectifs.
 * @param {Array<object>} [sources.quiFaitQuoi=QUI_FAIT_QUOI] Données complémentaires du kit.
 * @returns {object|null} Modèle de la rangée ou `null` si phase inconnue / hors périmètre principal.
 */
export function construireRangeeLogigramme(
  idPhase,
  {
    etapes = ETAPES,
    phases = PHASES,
    roles = ROLES,
    collectifs = DESTINATAIRES_COLLECTIFS,
    quiFaitQuoi = QUI_FAIT_QUOI
  } = {}
) {
  const phase = phaseParId(idPhase, phases);
  if (!phase || !phase.perimetrePrincipal) {
    return null;
  }

  const etapesPhase = etapesDeLaPhase(phase.id, etapes, phases);
  const kitParEtape = new Map(quiFaitQuoi.map((ligne) => [ligne.etape, ligne]));

  const cases = etapesPhase.map((etape) => {
    const porteurs = (etape.porteurs ?? [])
      .map((id) => roleParId(id, roles, collectifs))
      .filter(Boolean);

    const destinataires = (etape.destinataires ?? [])
      .map((id) => roleParId(id, roles, collectifs))
      .filter(Boolean);

    const complement = kitParEtape.get(etape.numero) ?? null;
    const idRoleCouleur = COULEUR_ROLE_LOGIGRAMME_PAR_ETAPE[etape.numero];
    const roleCouleur = idRoleCouleur
      ? roleParId(idRoleCouleur, roles, collectifs)
      : porteurs[0];
    const couleurPrincipale = roleCouleur?.couleur ?? '#EFEFFE';
    const estControle = Boolean(etape.estPointDeControle);

    return {
      numero: etape.numero,
      intitule: etape.intitule.replace(/\s*\n\s*/g, ' — ').trim(),
      forme: estControle ? 'losange' : 'rectangle',
      estPointDeControle: estControle,
      aRevueDeValidation:
        estControle && POSTES_AVEC_REVUE_KIT.includes(etape.numero),
      porteurs,
      couleurPrincipale,
      actions: (etape.actions ?? []).map((a) => nettoyerTexteEtape(a, etape.numero)),
      moyens: [...(etape.moyens ?? [])],
      livrable: complement ? complement.livrable : '',
      critereSortie: complement ? complement.critereSortie : '',
      relais: complement ? complement.passeLaMainA : '',
      destinataires,
      etapeRetourSiRefus: estControle && etape.numero > 1 ? etape.numero - 1 : null
    };
  });

  const transitions = [];
  for (let i = 0; i < cases.length - 1; i += 1) {
    const courante = cases[i];
    const suivante = cases[i + 1];
    const idsCourants = courante.porteurs.map((p) => p.id).join(',');
    const idsSuivants = suivante.porteurs.map((p) => p.id).join(',');

    transitions.push({
      de: courante.numero,
      vers: suivante.numero,
      changementDeRole:
        courante.couleurPrincipale !== suivante.couleurPrincipale ||
        idsCourants !== idsSuivants,
      livrableTransmis: courante.livrable,
      roleSource: courante.porteurs[0] ?? null,
      roleCible: suivante.porteurs[0] ?? null
    });
  }

  return {
    phase: {
      id: phase.id,
      numero: phase.numero,
      nom: phase.nom,
      debut: cases[0]?.numero ?? null,
      fin: cases[cases.length - 1]?.numero ?? null
    },
    cases,
    transitions,
    nombreControles: cases.filter((c) => c.estPointDeControle).length
  };
}

/**
 * Construit le modèle des trois réponses officielles d'un poste de contrôle
 * (revue de validation du kit § 4 règle 5 et § 6).
 * Un refus déclenche toujours un demi-tour vers l'étape précédente à corriger
 * et ne contourne jamais le poste de contrôle.
 *
 * @param {number} numeroEtape Numéro du poste de contrôle (5, 8, 11, 15, 18 ou 20).
 * @param {Array<object>} [statuts=STATUTS_DE_VALIDATION] Statuts officiels du kit.
 * @returns {Array<object>} Les trois réponses enrichies.
 */
export function statutsPosteDeControle(
  numeroEtape,
  statuts = STATUTS_DE_VALIDATION
) {
  const num = Number(numeroEtape);
  const etapeRetour = Number.isInteger(num) && num > 1 ? num - 1 : 1;

  return statuts.map((item) => {
    const estRefus = item.statut.toLowerCase().includes('refus');
    const estReserves = item.statut.toLowerCase().includes('réserve');
    const cle = estRefus ? 'refuse' : estReserves ? 'reserves' : 'valide';

    return {
      cle,
      statut: item.statut,
      precision: item.precision,
      declencheDemiTour: estRefus,
      etapeRetour: estRefus ? etapeRetour : null,
      contourneControle: false,
      consequence: estRefus
        ? `Demi-tour obligatoire vers l'étape ${etapeRetour} pour reprise, puis nouveau passage par le poste de contrôle ${num}.`
        : estReserves
          ? 'Validé avec réserves : les réserves sont listées par écrit.'
          : 'Passage validé par écrit dans la grille de qualité : la route continue.'
    };
  });
}
