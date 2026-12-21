/** Contrat des neuf fiches, y compris les citations et les relais du processus. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ETAPES, ROLES, PHASES } from '../donnees/processus.js';
import { QUI_FAIT_QUOI } from '../donnees/kit.js';
import { DECISIONS_PAR_ROLE, VALIDATION_PAR_ETAPE, AU_DESSUS_PAR_ROLE } from '../donnees/responsabilites.js';
import { construireFicheRole } from '../js/logique/fiche-role.js';
import { rendreFicheRoleHtml } from '../js/vues/fiche-role.js';
import { urlDeLaPhase } from '../js/logique/navigation.js';

// Référence éditoriale indépendante du rendu et des données publiées.
const ATTRIBUTIONS = {
  commanditaire: [
    ["Décide l'ouverture de la formation modularisée et en fixe le cadre : l'intitulé, le nombre et le type de parcours, la date d'ouverture envisagée, un ou plusieurs sites, le chef de projet, l'équipe projet et la répartition des volumes horaires par discipline.", "Excel, étape 1"]
  ],
  pilote: [
    ["Valide, valide avec réserves ou refuse, par écrit, aux postes de contrôle des étapes 8 et 20.", "Kit, §4, règle 5 ; Excel, étapes 8 et 20"],
    ["Valide la fin de la phase d'ingénierie (étape 18).", "Excel, étape 18"],
    ["Fait trancher l'équipe en réunion de lancement (étape 3).", "Kit, §3"],
    ["Relance un valideur qui ne répond pas dans le délai convenu, puis alerte le COPROJ.", "Kit, §4, règle 5"]
  ],
  ingenieur: [
    ["Relit et corrige les sorties des prompts Modularisation et Ordonnancement, et en reste responsable.", "Kit, §4, règle 6"]
  ],
  expert: [
    ["Valide, valide avec réserves ou refuse, par écrit, les feuilles 2, 3 et 4 du tableau de modularisation (étape 5).", "Kit, §4, règle 5 ; Excel, étape 5"]
  ],
  equipe: [
    ["Pour chaque objectif, précise la modalité, les contenus associés et les ressources, existantes ou à produire (étape 6).", "Excel, étape 6"],
    ["Détermine le nombre d'heures EG intégré aux modules et non intégré (étape 6).", "Excel, étape 6"],
    ["Valide, valide avec réserves ou refuse, par écrit, au recettage des ressources produites (étape 15).", "Kit, §4, règle 5 et §6"]
  ],
  controleur: [
    ["Déclare chaque ressource existante conforme, ou la rejette avec motif (étape 11).", "Kit, §5, étape 11"]
  ],
  concepteur: [
    ["Relit et corrige les sorties du prompt Digitalisation, et en reste responsable.", "Kit, §4, règle 6"]
  ],
  lms: [],
  admin: []
};

const CRITERE = ["Aucun poste de contrôle à cette étape. On passe la main quand le critère de sortie est rempli.", "Kit, §5, introduction"];
const POSTE = ["vous êtes le valideur.", "Excel et logigramme"];
const VALIDATIONS = {
  1: CRITERE, 2: CRITERE, 3: CRITERE,
  4: ["Expert métier (étape 5), puis pilote de programme (étape 8)", "Excel, étapes 5 et 8"],
  5: POSTE,
  6: ["Pilote de programme (étape 8)", "Excel, étape 8"],
  7: ["Pilote de programme (étape 8)", "Excel, étape 8"],
  8: POSTE, 9: CRITERE,
  10: ["Contrôleur qualité pédagogique (étape 11)", "Excel, étape 11"],
  11: POSTE, 12: CRITERE,
  13: ["Recette croisée entre concepteurs, puis équipe pédagogique (étape 15)", "Kit, §5, étape 13 ; Excel, étape 15"],
  14: CRITERE, 15: POSTE, 16: null,
  17: ["Pilote de programme (étape 18)", "Excel, étape 18"],
  18: POSTE,
  19: ["Pilote de programme (étape 20)", "Excel, étape 20"],
  20: POSTE
};

const TITRES = [
  'Qui peut tenir ce rôle', 'Ce que vous faites', 'Ce que vous décidez',
  'Qui vous passe la main', 'À qui vous la passez', 'Qui valide votre travail'
];

function texte(html) {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function rubriques(id) {
  const html = rendreFicheRoleHtml(construireFicheRole(id));
  return [...html.matchAll(/<section>\s*<h4>(.*?)<\/h4>(.*?)<\/section>/gs)]
    .map(([, titre, contenu]) => ({ titre: texte(titre), contenu, lignes: [...contenu.matchAll(/<li>(.*?)<\/li>/gs)].map(m => texte(m[1])) }));
}

function numeros(html) {
  return [...html.matchAll(/#etape-(\d+)"/g)].map(([, numero]) => Number(numero));
}

test('chaque attribution et validation renseignée a une source non vide', () => {
  for (const entree of [
    ...Object.values(DECISIONS_PAR_ROLE).flat(),
    ...Object.values(VALIDATION_PAR_ETAPE),
    ...Object.values(AU_DESSUS_PAR_ROLE)
  ]) {
    if (entree !== null) assert.match(entree.source ?? '', /\S/);
  }
});

test('les décisions, relectures, validations et sources sont reproduites mot pour mot', () => {
  assert.deepEqual(Object.keys(DECISIONS_PAR_ROLE).sort(), ROLES.map(r => r.id).sort());
  assert.deepEqual(Object.keys(VALIDATION_PAR_ETAPE).map(Number), ETAPES.map(e => e.numero));
  for (const [id, liste] of Object.entries(ATTRIBUTIONS)) {
    const champ = ['ingenieur', 'concepteur'].includes(id) ? 'responsabilite' : 'texte';
    assert.deepEqual(DECISIONS_PAR_ROLE[id], liste.map(([citation, source]) => ({ [champ]: citation, source })));
  }
  for (const [numero, valeur] of Object.entries(VALIDATIONS)) {
    assert.deepEqual(VALIDATION_PAR_ETAPE[numero], valeur && { texte: valeur[0], source: valeur[1] });
  }
});

test('neuf fiches, six rubriques renseignées, aucune hiérarchie ni source visible', () => {
  assert.equal(ROLES.length, 9);
  assert.equal(construireFicheRole('inconnu'), null);
  for (const { id } of ROLES) {
    const fiche = construireFicheRole(id);
    const html = rendreFicheRoleHtml(fiche);
    assert.equal(AU_DESSUS_PAR_ROLE[id], null);
    assert.doesNotMatch(html, /au-dessus de vous|à confirmer|question ouverte|Excel|Kit, §|\?/i);
    const sections = rubriques(id);
    assert.deepEqual(sections.map(s => s.titre), TITRES);
    for (const section of sections) assert.ok(texte(section.contenu), id + ' — ' + section.titre);
    assert.ok(html.indexOf('data-suivre') > html.lastIndexOf('</section>'));
    assert.match(html, /Le suivi s'arrête quand vous fermez l'onglet\./);
    const attendus = ATTRIBUTIONS[id].map(([citation]) => citation);
    if (['ingenieur', 'concepteur', 'lms', 'admin'].includes(id)) {
      attendus.unshift('Le processus ne vous attribue pas de validation.');
    }
    assert.deepEqual(sections[2].lignes, attendus);
    assert.deepEqual(sections[5].lignes, ETAPES
      .filter(e => e.porteurs.includes(id) && VALIDATIONS[e.numero] !== null)
      .map(e => `Étape ${e.numero} : ${VALIDATIONS[e.numero][0]}`));
  }
});

test('les profils sont corrigés à l’affichage et dédoublonnés', () => {
  const profils = id => texte(rubriques(id)[0].contenu);
  assert.equal(profils('expert'), 'Responsable de filière · Expert métier · Responsable pédagogique');
  assert.equal(profils('admin'), 'Assistant technico-pédagogique');
  assert.equal(profils('pilote'), 'Une personne choisie parmi tous les rôles');
  for (const { id } of ROLES) {
    const liste = profils(id).split(' · ');
    assert.deepEqual(liste, [...new Set(liste)]);
  }
});

test('actions, livrables et deux sens des relais affichés suivent exactement les données des neuf rôles', () => {
  const noms = ids => ids.map(cle => cle === 'equipe-projet'
    ? "toute l'équipe projet" : ROLES.find(r => r.id === cle).libelle).join(' et ');
  for (const { id } of ROLES) {
    const [, actions, , recus, transmis] = rubriques(id);
    const portees = ETAPES.filter(e => e.porteurs.includes(id));
    const individuelles = ETAPES.filter(e => !e.porteurs.includes(id) && e.destinataires.includes(id));
    const collectives = ['pilote', 'commanditaire'].includes(id)
      ? [] : ETAPES.filter(e => e.destinataires.includes('equipe-projet'));
    assert.deepEqual(numeros(actions.contenu), portees.map(e => e.numero));
    assert.deepEqual(actions.lignes, portees.map(({ numero, intitule }) => {
      const { livrable } = QUI_FAIT_QUOI.find(q => q.etape === numero);
      return `Étape ${numero} ${intitule.replace(/\s+/g, ' ')} ${livrable}`;
    }));
    assert.deepEqual(numeros(recus.contenu), [...collectives, ...individuelles].map(e => e.numero));
    const entrees = individuelles.map(e => `Étape ${e.numero} : ${noms(e.porteurs)}`);
    if (collectives.length) entrees.unshift("Étapes 2 et 3 : le pilote de programme s'adresse à toute l'équipe projet");
    if (id === 'commanditaire') entrees.unshift('Vous ouvrez le processus.');
    assert.deepEqual(recus.lignes, entrees);
    assert.deepEqual(numeros(transmis.contenu), portees.map(e => e.numero));
    assert.deepEqual(transmis.lignes, portees.map(e => `Étape ${e.numero} : ${noms(e.destinataires)}`));
  }
  for (const id of ['controleur', 'lms']) assert.ok(numeros(rubriques(id)[1].contenu).includes(17));
});

test('toutes les citations, y compris doubles, pointent vers leur étape et leur phase', () => {
  for (const { id } of ROLES) {
    const sections = rubriques(id);
    for (const { contenu } of sections) {
      const cites = [...texte(contenu).matchAll(/étapes? (\d+)(?: et (\d+))?/gi)]
        .flatMap(([, n, suite]) => suite ? [Number(n), Number(suite)] : [Number(n)]);
      assert.deepEqual(numeros(contenu), cites);
      for (const n of cites) {
        const phase = PHASES.find(p => p.etapes.includes(n));
        assert.ok(contenu.includes(`href="${urlDeLaPhase(phase.id, n)}"`));
      }
    }
  }
});
