/** Le destinataire déclaré et le porteur de l'étape suivante peuvent différer. */
import { ROLES, ETAPES, DESTINATAIRES_COLLECTIFS } from '../../donnees/processus.js?v=9.33';
import { QUI_FAIT_QUOI } from '../../donnees/kit.js?v=9.33';
import { TITRES_COURTS, TEXTES_COULOIRS as t } from '../../donnees/couloirs.js?v=9.33';

/** Construit les lignes et les relais dans l'ordre officiel du processus. */
export function construireCouloirs() {
  const trouver = id => [...ROLES, ...DESTINATAIRES_COLLECTIFS].find(role => role.id === id);
  const relais = ETAPES.map((etape, index) => {
    const { numero, porteurs, destinataires, estPointDeControle } = etape;
    const { livrable, critereSortie } = QUI_FAIT_QUOI.find(piece => piece.etape === numero);
    const cibles = destinataires.includes('equipe-projet') ? ROLES : destinataires.map(trouver);
    return {
      numero, titre: TITRES_COURTS[index], livrable, critereSortie,
      porteurs: porteurs.map(trouver),
      passe: destinataires.map(id => trouver(id).libelle).join(', '),
      cibles: cibles.map(role => role.id),
      suivant: ETAPES[index + 1]?.numero ?? null,
      controle: estPointDeControle ? (numero === 18 ? t.ingenierie : t.controle) : ''
    };
  });
  return { roles: ROLES, relais };
}
