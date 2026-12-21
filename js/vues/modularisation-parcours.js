/** Contenu et commandes HTML partagés entre la matrice SVG et la formation en relief. */

import { PARCOURS_ADAPTE as parcours } from '../../donnees/page-modularisation.js?v=9.34';
import { pictogrammeSvg } from './pictogrammes.js?v=9.34';
import { illustrationParcoursHeroSvg } from './modularisation-illustrations.js?v=9.34';

function echapperHtml(texte) {
  return String(texte).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

/**
 * Décrit le parcours validé depuis le positionnement, avant les ajustements du suivi.
 * @param {number} indice Indice de l'apprenant dans les données.
 * @returns {string} Phrase de synthèse.
 */
export function decrireItineraire(indice) {
  const etats = parcours.scenario[2].lignes[indice];
  const liste = new Intl.ListFormat('fr');
  const groupes = [];
  for (const id of ['a-renforcer', 'a-suivre', 'acquis-constate']) {
    const modules = parcours.modules.filter((code, i) => etats[i] === id);
    if (!modules.length) continue;
    const noms = liste.format(modules);
    const libelle = parcours.etats.find(etat => etat.id === id).libelle;
    groupes.push(id === 'acquis-constate'
      ? `acquis validé${modules.length > 1 ? 's' : ''} pour ${noms}`
      : `${noms} ${libelle}`);
  }
  return `${parcours.apprenants[indice]} : ${groupes.join(' ; ')}.`;
}

function commandes() {
  const action = (id, texte, icone = '') => `
    <button type="button" data-parcours-action="${id}">
      ${icone ? pictogrammeSvg(icone, { taille: 17 }) : ''}<span>${texte}</span>
    </button>`;
  return `
    <div class="parcours-commandes" role="group" aria-label="Commandes de l'animation">
      ${action('precedent', 'Temps précédent')}
      <div class="parcours-numeros">
        ${parcours.temps.map((texte, i) => `
          <button type="button" data-parcours-aller="${i}" aria-label="Temps ${i + 1}"
            aria-describedby="temps-parcours-${i}">${i + 1}</button>`).join('')}
      </div>
      ${action('suivant', 'Temps suivant')}
      ${action('lecture', "Lancer l'animation", 'lecture')}
      ${action('passer', "Passer l'animation", 'passer')}
    </div>`;
}

function ligneApprenant(nom, i) {
  const bloc = (codes, numero) => `
    <span class="parcours-bloc-modules">
      <span class="parcours-bloc-etiquette">Bloc ${numero}</span>
      <span class="parcours-bloc-rangee">
        ${codes.map(code => `
          <span class="parcours-module" data-parcours-module data-apprenant="${i}"
            data-module="${parcours.modules.indexOf(code)}">
            <span class="parcours-module-code">${echapperHtml(code)}</span>
            <span data-module-picto></span>
            <span data-module-etat></span>
          </span>`).join('<span class="parcours-lien-mod" aria-hidden="true"></span>')}
      </span>
    </span>`;
  return `
    <li class="parcours-ligne" data-parcours-ligne="${i}">
      <button type="button" class="parcours-apprenant" data-choisir="${i}" aria-pressed="false">
        <span class="parcours-forme" aria-hidden="true"></span>${echapperHtml(nom)}
      </button>
      <div class="parcours-modules-flux" role="group" aria-label="Modules pour ${echapperHtml(nom)}">
        ${bloc(parcours.modules.slice(0, 3), 1)}
        <span class="parcours-lien-blocs" aria-hidden="true"></span>
        ${bloc(parcours.modules.slice(3), 2)}
      </div>
    </li>`;
}

function carte() {
  return `
    <div class="parcours-carte">
      <div class="parcours-relief"></div>
      <div class="parcours-points" role="group" aria-label="Modules de la formation">
        ${parcours.modules.map((code, i) => `
          <button type="button" data-explorer="${i}" aria-expanded="false"
            aria-controls="couches-module" aria-label="${echapperHtml(code)}, bloc ${i < 3 ? 1 : 2}">${echapperHtml(code)}</button>`).join('')}
      </div>
      <div class="parcours-blocs" aria-hidden="true"><span>Bloc 1</span><span>Bloc 2</span></div>
      <div class="parcours-arrivee" data-parcours-cert>
        ${pictogrammeSvg('etat-acquis', { taille: 18 })} Certification
      </div>
      <ul class="parcours-couches" id="couches-module" hidden>
        ${parcours.couchesModule.map(couche => `<li>${echapperHtml(couche)}</li>`).join('')}
      </ul>
    </div>`;
}

/**
 * Monte les deux représentations dans la même section et conserve l'introduction d'origine.
 * @param {HTMLElement|null} conteneur Hôte de la section.
 * @returns {void}
 */
export function monterSectionParcoursAdapte(conteneur) {
  if (!conteneur) return;
  conteneur.innerHTML = `
    <section id="comprendre-modularisation" class="section-bande section-fond-teinte"
      aria-labelledby="titre-comprendre-modularisation">
      <div class="conteneur">
        <div class="parcours-intro-grille">
          <div class="parcours-intro-texte">
            <p class="section-surtitre">${echapperHtml(parcours.surtitre)}</p>
            <h2 id="titre-comprendre-modularisation">${echapperHtml(parcours.titre)}</h2>
            <p class="chapeau parcours-chapeau">${echapperHtml(parcours.chapeau)}</p>
          </div>
          <figure class="parcours-hero-figure">
            ${illustrationParcoursHeroSvg()}
            <figcaption class="parcours-hero-legende">${echapperHtml(parcours.legendeVisuel)}</figcaption>
          </figure>
        </div>

        <div class="parcours-scene" data-parcours-scene data-etape-active="0">
          <div class="parcours-scene-entete">
            <h3>${echapperHtml(parcours.titreAnimation)}</h3>
            <span class="parcours-badge-initial">${echapperHtml(parcours.badgeInitial)}</span>
            <span class="parcours-badge-fictif">${echapperHtml(parcours.badgeFictif)}</span>
            <span class="parcours-badge-temps" data-parcours-indicateur></span>
          </div>
          ${commandes()}
          <div class="parcours-lecture" aria-live="polite" aria-atomic="true">
            <span data-phrase></span>
            <strong data-garde-fou hidden>${echapperHtml(parcours.gardeFou)}</strong>
          </div>
          <ul class="parcours-matrice" aria-label="Parcours des apprenants">
            ${parcours.apprenants.map(ligneApprenant).join('')}
          </ul>
          ${carte()}
          <ul class="parcours-legende-etats" aria-label="Légende des états de module">
            ${parcours.etats.map(etat => `
              <li data-etat="${echapperHtml(etat.id)}">${pictogrammeSvg(etat.picto, { taille: 18 })}
                ${echapperHtml(etat.libelle)}</li>`).join('')}
          </ul>
          <div class="parcours-bilan" hidden>
            <h4>${echapperHtml(parcours.titreItineraires)}</h4>
            ${parcours.apprenants.map((nom, i) =>
              `<p data-itineraire="${i}">${echapperHtml(decrireItineraire(i))}</p>`).join('')}
          </div>
          <ol class="parcours-temps-liste" aria-label="Les cinq temps de l'animation">
            ${parcours.temps.map((texte, i) => `
              <li data-parcours-temps="${i}" id="temps-parcours-${i}">
                <span>${i + 1}</span><div>${echapperHtml(texte)}</div>
              </li>`).join('')}
          </ol>
          <p class="parcours-note">${echapperHtml(parcours.note)}</p>
        </div>
      </div>
    </section>`;
}
