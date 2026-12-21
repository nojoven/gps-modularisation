/** Assemble la fiche d'un rôle sans DOM ni persistance. */
import { ETAPES } from '../../donnees/processus.js?v=9.36';
import { QUI_FAIT_QUOI } from '../../donnees/kit.js?v=9.36';
import {
  DECISIONS_PAR_ROLE, VALIDATION_PAR_ETAPE, AU_DESSUS_PAR_ROLE
} from '../../donnees/responsabilites.js?v=9.36';
import { etapesDuRole } from './roles.js?v=9.36';
import { roleParId } from './navigation.js?v=9.36';

const PROFILS = new Map([
  ['Resp filière', 'Responsable de filière'],
  ['Resp pédagogique', 'Responsable pédagogique'],
  ['1 parmi la liste de tous les rôles', 'Une personne choisie parmi tous les rôles']
]);

function corrigerProfil(profil) {
  return PROFILS.get(profil) ?? profil.replace('Asssitant', 'Assistant');
}

// Le message collectif ne désigne pas le rôle « Équipe pédagogique ».
// Regrouper ses deux envois à leur place dans l'ordre du processus.
function relaisRecus(id) {
  const relais = [];
  const collectif = { numeros: [], collectif: true };
  for (const { numero, porteurs, destinataires } of ETAPES) {
    if (porteurs.includes(id)) continue;
    if (destinataires.includes(id)) {
      relais.push({ numeros: [numero], roles: porteurs.map((cle) => roleParId(cle)) });
    }
    if (id !== 'commanditaire' && id !== 'pilote' && destinataires.includes('equipe-projet')) {
      if (!collectif.numeros.length) relais.push(collectif);
      collectif.numeros.push(numero);
    }
  }
  return relais;
}

/**
 * Croise les porteurs et destinataires de l'Excel avec les livrables du kit.
 * @param {string} id Identifiant officiel du rôle.
 * @returns {object|null} Fiche du rôle, ou null si le rôle est inconnu.
 */
export function construireFicheRole(id) {
  const etapes = etapesDuRole(id);
  if (!etapes.length) return null;
  const role = roleParId(id);
  const attributions = DECISIONS_PAR_ROLE[role.id];
  return {
    role,
    profils: [...new Set(etapes.flatMap((etape) => etape.profils.map(corrigerProfil)))],
    actions: etapes.map(({ numero, intitule, estPointDeControle }) => ({
      numero, intitule, estPointDeControle,
      livrable: QUI_FAIT_QUOI.find((fiche) => fiche.etape === numero).livrable
    })),
    decisions: attributions.filter((entree) => entree.texte).map((entree) => entree.texte),
    responsabilites: attributions.filter((entree) => entree.responsabilite).map((entree) => entree.responsabilite),
    ouvreProcessus: role.id === 'commanditaire',
    recus: relaisRecus(role.id),
    transmis: etapes.map(({ numero, destinataires }) => ({
      numeros: [numero], roles: destinataires.map((cle) => roleParId(cle))
    })),
    validations: etapes
      .filter(({ numero }) => VALIDATION_PAR_ETAPE[numero] !== null)
      .map(({ numero }) => ({ numero, texte: VALIDATION_PAR_ETAPE[numero].texte })),
    auDessus: AU_DESSUS_PAR_ROLE[role.id]
  };
}
