/** Modèle commun de la pile, des annonces et des deux présentations de la grille. */
import { ROLES } from '../../donnees/processus.js?v=9.36';
import { ETAPES_MOD, FEUILLES_MOD, TEXTES_MOD as t } from '../../donnees/tableau-modularisation.js?v=9.36';

/** Renvoie les colonnes ordonnées et les seules feuilles touchées à chaque passage. */
export function colonnesTableau(roleSuivi = null) {
  return ETAPES_MOD.map((etape, index) => {
    const role = ROLES.find(r => r.id === etape.role);
    const feuilles = FEUILLES_MOD.filter(f => f.cases[etape.numero]);
    const actions = [...new Set(feuilles.map(f => f.cases[etape.numero]))];
    const annonce = actions.map(action => {
      const noms = feuilles.filter(f => f.cases[etape.numero] === action).map(f => f.nom);
      return `${t.etape} ${etape.numero}, ${role.libelle}, ${action} : ${noms.join(', ')}.`;
    }).join(' ');
    return {
      ...etape, role, rang: index + 1, suivi: role.id === roleSuivi,
      feuilles, annonce, rappel: ({ 5: t.metier, 8: t.validation })[etape.numero]
    };
  });
}

/** Distingue la responsabilité du contenu, le dépôt et les validations cumulatives. */
export function couchesTableau(colonnes) {
  return FEUILLES_MOD.map(feuille => {
    const interventions = colonnes.filter(c => feuille.cases[c.numero]);
    const auteur = interventions.find(c => ['remplit', 'complète'].includes(feuille.cases[c.numero]));
    return {
      ...feuille, interventions, auteur,
      depot: interventions.find(c => feuille.cases[c.numero].startsWith('dépose')),
      validations: interventions.filter(c => c.controle),
      ajustement: interventions.find(c => feuille.cases[c.numero] === 'réajuste')
    };
  });
}

/** Recalcule l'état visible, y compris lors d'un retour en arrière. */
export function etatCouche(feuille, rang) {
  return {
    remplie: feuille.auteur.numero === 1 || rang >= feuille.auteur.rang,
    auteur: rang >= feuille.auteur.rang,
    depot: rang >= feuille.depot.rang,
    ajustement: rang >= feuille.ajustement?.rang,
    validations: feuille.validations.filter(c => rang >= c.rang).map(c => c.numero)
  };
}
