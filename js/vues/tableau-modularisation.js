/** Présentation du fichier MOD et de ses interventions successives. */
import { TEXTES_MOD as t } from '../../donnees/tableau-modularisation.js?v=9.21';
import { colonnesTableau, couchesTableau, etatCouche } from '../logique/tableau-modularisation.js?v=9.21';
import { echapperHtml as h } from './accueil-roles-rendu.js?v=9.21';
import { pictogrammeSvg } from './pictogrammes.js?v=9.21';

const colonnes = colonnesTableau();
const couches = couchesTableau(colonnes);
const votre = `<small class="mod-votre">${h(t.votre)}</small>`;
const actuelle = `<small class="mod-actuelle">${h(t.actuelle)}</small>`;
const losange = '<i class="losange" aria-hidden="true"></i>';

function badge(role) {
  return `<span class="badge-role" style="background-color:${h(role.couleur)}">${h(role.libelle)}</span>`;
}

function entete(c) {
  return `<b>${c.controle ? losange : ''} ${h(t.etape)} ${c.numero}</b>
    ${c.horsPhase ? `<small>${h(t.hors)}</small>` : ''}
    ${badge(c.role)}${votre}${actuelle}`;
}

function attributs(c) {
  return `data-colonne="${c.numero}" data-roles="${h(c.role.id)}"`;
}

function roles(f) {
  return `data-roles="${h(f.interventions.map(c => c.role.id).join(' '))}"`;
}

/** Grille sémantique complète, avec en-têtes associés aux deux axes. */
function grilleTableau() {
  return `<table class="mod-grille" aria-labelledby="titre-mod">
    <thead><tr><th scope="col">${h(t.feuille)}</th>
      ${colonnes.map(c => `<th scope="col" ${attributs(c)}>${entete(c)}</th>`).join('')}
    </tr></thead>
    <tbody>${couches.map(f => `<tr><th scope="row">${h(f.nom)}</th>
      ${colonnes.map(c => {
        const action = f.cases[c.numero] ?? '';
        const fond = action && c !== f.depot ? ` style="background-color:${h(c.role.couleur)}"` : '';
        return `<td ${attributs(c)}${fond}>${h(action)}</td>`;
      }).join('')}
    </tr>`).join('')}</tbody>
  </table>`;
}

function cartes() {
  return `<div class="mod-cartes">${couches.map(f => `<article ${roles(f)}>
    <h4>${h(f.nom)} ${votre}</h4>
    ${f.interventions.map(c => `<div ${attributs(c)}>
      <span>${entete(c)}</span><strong>${h(f.cases[c.numero])}</strong>
    </div>`).join('')}
  </article>`).join('')}</div>`;
}

// Dessiner le fond de pile en premier pour que les tranches restent visibles.
function pile() {
  return `<svg class="mod-pile" preserveAspectRatio="none" viewBox="0 0 1100 460" role="img" aria-labelledby="mod-titre-svg mod-desc-svg">
    <title id="mod-titre-svg">${h(t.titre)}</title>
    <desc id="mod-desc-svg">${h(t.ferme)} ${h(t.metier)} ${h(t.validation)}</desc>
    <defs>
      <g id="mod-feuille">
        <path d="M-242 0L-34 96 242 -8V7L-34 111 -242 15Z"/>
        <path d="M-242 0L34 -104 242 -8 -34 96Z"/>
        <path class="mod-lignes" d="M-175 2L38 -78M-142 17L71 -63M-109 32L104 -48M-76 47L137 -33M-43 62L170 -18"/>
      </g>
    </defs>
    ${couches.map((f, i) => `<g data-plan="${i}" transform="translate(550 ${150 + i * 17})"
      style="--mod-role:${h(f.auteur.role.couleur)}">
      <use href="#mod-feuille" class="${f.auteur.numero === 1 ? 'mod-remplie' : ''}"/>
    </g>`).reverse().join('')}
  </svg>`;
}

function ligne(f) {
  return `<div class="mod-couche" ${roles(f)} style="--mod-role:${h(f.auteur.role.couleur)}">
    <strong>${h(f.nom)}</strong>
    <span class="mod-auteur">${badge(f.auteur.role)}</span>
    ${colonnes.filter(c => c.controle).map(c => f.validations.includes(c)
      ? `<span class="mod-validation" data-validation="${c.numero}">${losange} ${h(c.role.libelle)}</span>`
      : '<span></span>').join('')}
    ${votre}
  </div>`;
}

/** Produit la deuxième carte de Concevoir sans remplacer la première. */
export function rendreTableau() {
  return `<div class="schema-bloc-carte mod-tableau">
    <div class="schema-bloc-entete">
      <span class="schema-bloc-picto phase-picto-2" aria-hidden="true">${pictogrammeSvg('guide', { taille: 22 })}</span>
      <div><h3 id="titre-mod">${h(t.titre)}</h3><p>${h(t.chapeau)}</p></div>
    </div>
    <div class="mod-commandes">
      ${['avant','apres','lecture','passer'].map(k => `<button type="button" class="bouton bouton-${k === 'lecture' ? 'principal' : 'secondaire'}" data-mod="${k}">${h(t[k])}</button>`).join('')}
    </div>
    <div class="mod-annonce" aria-live="polite" aria-atomic="true"></div>
    <div class="mod-fichier">${pile()}<div class="mod-couches">${couches.map(ligne).join('')}</div></div>
    <div class="mod-resultat" hidden>${grilleTableau()}${cartes()}</div>
  </div>`;
}

/** Lie les états de lecture et le suivi de rôle aux éléments de cette seule carte. */
export function vueTableau(hote) {
  const tous = s => [...hote.querySelectorAll(s)];
  const plans = tous('[data-plan]').reverse();
  const lignes = tous('.mod-couche');
  const fichier = hote.querySelector('.mod-fichier');
  const resultat = hote.querySelector('.mod-resultat');
  const annonce = hote.querySelector('.mod-annonce');
  const fin = colonnes.length + 1;

  function suivre(id) {
    const selection = colonnesTableau(id).filter(c => c.suivi);
    tous('[data-roles]').forEach(el => el.classList.toggle('mod-suivi',
      selection.some(c => el.dataset.roles.split(' ').includes(c.role.id))));
  }

  function afficher(rang, derniere) {
    hote.dataset.rang = rang;
    const c = colonnes[rang - 1];
    resultat.hidden = rang !== fin;
    fichier.hidden = rang === fin;
    hote.querySelector('.mod-couches').hidden = rang < 0;
    annonce.textContent = rang < 1 ? t.ferme : c ? [c.annonce, c.rappel].filter(Boolean).join(' ') : '';
    tous('[data-colonne]').forEach(el => el.classList.toggle('mod-courante', +el.dataset.colonne === derniere));
    couches.forEach((f, i) => {
      const etat = etatCouche(f, rang);
      const ligne = lignes[i];
      ligne.querySelector('.mod-auteur').hidden = !etat.auteur;
      ligne.querySelectorAll('[data-validation]').forEach(el => {
        el.hidden = !etat.validations.includes(+el.dataset.validation);
      });
      ligne.classList.toggle('mod-remplie', etat.remplie);
      plans[i].firstElementChild.classList.toggle('mod-remplie', etat.remplie);
      ligne.classList.toggle('mod-depot', etat.depot);
      ligne.classList.toggle('mod-reajuste', etat.ajustement);
    });
    return c ? lignes.filter((_, i) => couches[i].cases[c.numero]) : [];
  }
  return { afficher, suivre, plans, lignes, resultat, fin, colonnes, boutons: tous('[data-mod]') };
}
