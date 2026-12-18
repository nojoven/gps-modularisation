/** Lot 17 — textes, ordre des sections et publication de firstcleanup. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TITRE_ROUTE_ET_ROLE } from '../donnees/page-modularisation.js';
import { monterSectionsInnopia, monterSectionCeQuiChange } from '../js/vues/accueil-innopia.js';
import { monterSectionParcoursAdapte } from '../js/vues/modularisation-parcours.js';
import { monterVotreMission } from '../js/vues/modularisation-sections.js';

function lire(chemin) {
  return readFileSync(new URL('../' + chemin, import.meta.url), 'utf8');
}

function rendre(monter) {
  const hote = {};
  monter(hote);
  return hote.innerHTML;
}

const accueil = rendre(monterSectionsInnopia);

test('la présentation des centres remplace les trois panneaux et les idées reçues disparaissent', () => {
  const texte = 'Dans le contexte marqué par les évolutions technologiques, économiques et démographiques, ' +
    'INNOPIA est une démarche commune à quatre centres de formation consulaires du réseau CCI Normandie. ' +
    'Ce dispositif permet de construire des parcours de formation adaptés aux acquis réels et aux besoins de chaque apprenant, ' +
    'tout en tenant compte des attentes du marché du travail.';
  assert.ok(accueil.includes(`<p class="chapeau section-chapeau">${texte}</p>`));
  assert.equal(accueil.match(/class="centre-item"/g)?.length, 4);
  const page = lire('index.html') + accueil;
  assert.doesNotMatch(page, /trois-temps|panneau-eclate|ce-que-ce-nest-pas|mythes-rangee|mythe-compact/);
  assert.doesNotMatch(page, /Repérer finement les acquis|Permettre aux équipes pédagogiques de se recentrer|Enrichir et ajuster le parcours|Ce qu'INNOPIA n'est pas/);
});

test('la carte et les centres précèdent la frise, son encadré puis Pourquoi INNOPIA', () => {
  assert.deepEqual([...accueil.matchAll(/<section\s+id="([^"]+)"/g)].map(m => m[1]),
    ['innopia-en-bref', 'pourquoi-innopia', 'pourquoi-innopia-cap']);
  assert.match(accueil, /carte-normandie-cadre.*centres-liste-texte.*>De 2022 à 2029 : les repères du projet<.*frise-liste.*lecon-encart.*>Pourquoi INNOPIA</s);
  const cartes = [...accueil.matchAll(/class="frise-periode">([^<]+)<\/p>\s*<p class="frise-etape">([^<]+)<\/p>/g)];
  assert.deepEqual(cartes.map(m => m.slice(1)), [
    ['2022', 'Constats partagés et ateliers entre les centres'],
    ['2024 – juin 2026', "INNOP'IA 1 : l'expérimentation, qui pose des méthodes communes, l'application et le Moodle régional."],
    ['30 juin 2026', 'Livre blanc : bilan de la phase 1 et nouvelle organisation.'],
    ['1er juillet 2026', "Passage à l'échelle sur trois ans, et essaimage."],
    ['Juin 2029', 'Objectif : environ 80 formations modularisées.']
  ]);
  assert.ok(accueil.includes('<p class="lecon-titre">Pas de magie</p>'));
  assert.ok(accueil.includes(`<p class="lecon-texte">L'application n'est pas « magique » : elle ne peut rien proposer sans une ingénierie précise, des données fiables, des règles claires et une validation humaine.</p>`));
});

test('le schéma visible et son alternative décrivent les actions de l’équipe pédagogique', () => {
  assert.ok(accueil.includes('>Ajuste · Modifie · Valide</text>'));
  assert.match(accueil, /aria-label="[^"]*l'équipe pédagogique ajuste, modifie et valide"/);
});

test('la présentation du parcours conserve le garde-fou dans la zone de lecture', () => {
  const animation = rendre(monterSectionParcoursAdapte);
  assert.ok(animation.includes('<h2 id="titre-comprendre-modularisation">Modulariser ne veut pas dire découper des cours</h2>'));
  assert.ok(animation.includes('<p class="chapeau parcours-chapeau">Modulariser consiste à organiser la formation pour permettre un parcours adapté, sans jamais renoncer aux exigences de la certification.</p>'));
  assert.ok(animation.includes('<figcaption class="parcours-hero-legende">Des parcours différents à destination de la même certification.</figcaption>'));
  assert.match(animation, /class="parcours-lecture"[^>]*>\s*<span data-phrase><\/span>\s*<strong data-garde-fou[^>]*>Le contenu change, pas le diplôme\.<\/strong>/);
});

test('Nouvelle posture puis Votre mission et ses deux cartes précèdent directement les cinq phases', () => {
  assert.ok(rendre(monterSectionCeQuiChange).includes('<h2 id="titre-ce-qui-change">Nouvelle posture</h2>'));
  const mission = rendre(monterVotreMission);
  assert.match(mission, /Carte de formation.*Carte de parcours/s);
  assert.match(mission, /href="#route-et-role"/);
  assert.equal(TITRE_ROUTE_ET_ROLE, 'Les cinq phases et le rôle que vous jouerez');
  assert.ok(lire('js/vues/accueil-roles.js').includes('<h2 id="titre-route-et-role">${echapperHtml(TITRE_ROUTE_ET_ROLE)}</h2>'));
  const ids = [...lire('modularisation.html').matchAll(/<div id="modularisation-([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids, ['entree', 'raisons', 'parcours', 'ce-qui-change', 'mission', 'route-role', 'depart']);
});

test('un envoi sur firstcleanup déclenche la publication et sa copie est testée avant Pages', () => {
  const workflow = lire('.github/workflows/deploiement.yml').replaceAll('\r\n', '\n');
  assert.match(workflow, /^on:\n  push:\n    branches: \[[^\]\n]*\bfirstcleanup\b[^\]\n]*\]/m);
  const publication = workflow.split('\n  publication:\n')[1];
  assert.match(publication, /^    if: .*github\.ref == 'refs\/heads\/firstcleanup'/m);
  assert.ok(publication.includes(`        working-directory: site/three
        run: node --test
      - name: Copie de firstcleanup (sous-dossier /firstcleanup/)
        uses: actions/checkout@v4
        with:
          ref: firstcleanup
          path: site/firstcleanup
      - name: Tests de firstcleanup
        working-directory: site/firstcleanup
        run: node --test
      - uses: actions/configure-pages@v5`));
});
