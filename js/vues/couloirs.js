/** Vue commune aux couloirs SVG, à la fiche annoncée et à la liste mobile. */
import { PHASES } from '../../donnees/processus.js?v=9.28';
import { TEXTES_COULOIRS as t } from '../../donnees/couloirs.js?v=9.28';
import { construireCouloirs } from '../logique/couloirs.js?v=9.28';
import { echapperHtml as h } from './echapper-html.js?v=9.28';

const { roles, relais } = construireCouloirs();
const x = n => 325 + (n - 1) * 43;
const y = id => 63 + roles.findIndex(r => r.id === id) * 44;
const positions = e => e.porteurs.map(r => y(r.id));

function ligne(role) {
  return `<g data-ligne="${h(role.id)}" data-teinte="${h(role.id)}" transform="translate(0 ${y(role.id)})">
    <rect x="3" y="-20" width="1194" height="40" rx="8" fill="${h(role.couleur)}" stroke="${h(role.trait)}" stroke-width="2" />
    <text x="15" y="6">${h(role.libelle)}</text>
    <text class="couloir-moi" x="15" y="15">${h(t.votre)}</text>
    <path class="couloir-reception" d="M288 -7l8 7-8 7"/>
  </g>`;
}

function bloc(e) {
  const forme = e.controle
    ? '<path class="couloir-controle" d="M0 -19L19 0 0 19 -19 0Z"/>'
    : '<rect x="-16" y="-15" width="32" height="30" rx="7"/>';
  const phase = PHASES.find(p => p.etapes.includes(e.numero));
  return `<g data-phase="${phase.numero}" data-bloc="${e.numero}" transform="translate(${x(e.numero)} 0)">
    ${positions(e).map((cy,i) => `<g data-hauteur="${cy}" visibility="${i ? 'hidden' : 'visible'}" transform="translate(0 63)">
      ${forme}<text text-anchor="middle" y="6">${e.numero}</text></g>`).join('')}
  </g>`;
}

// Une seule liaison verticale entre les deux surfaces partagées, sans arrêt intermédiaire.
function traces(e) {
  const depart = x(e.numero);
  const suivante = relais[e.numero];
  const suite = suivante ? positions(suivante) : [y(e.cibles[0])];
  const hauteurs = positions(e);
  // Arrêter chaque branche au bord de la cible pour laisser sa pointe visible.
  const lignes = hauteurs.flatMap((cy, i) => suite.map(fin => {
    const dx = x(e.numero + 1) - depart;
    const dy = fin - cy;
    const distance = Math.hypot(dx, dy);
    const rayon = suivante?.controle
      ? 19 / (dx + Math.abs(dy))
      : Math.min(16 / dx, 15 / Math.abs(dy));
    const retrait = suivante ? rayon + 2 / distance : 15 / distance;
    // Faire arriver la branche haute de la publication par la gauche, l’autre par le bas.
    const segment = hauteurs.length > 1 && i === 0
      ? `Q${depart} ${fin} ${x(e.numero + 1) - 21} ${fin}`
      : `l${dx * (1 - retrait)} ${dy * (1 - retrait)}`;
    const chemin = `M${depart} ${cy} ${segment}`;
    return `<path data-relais="${e.numero}" d="${chemin}" marker-end="url(#pointe-relais)"/>`;
  }));
  return `${lignes.join('')}
    ${hauteurs.length > 1 ? `<path d="M${depart} ${hauteurs[0]}V${hauteurs[1]}" stroke-width="1.5"/>` : ''}`;
}

function schema() {
  return `<svg class="couloir-plan" viewBox="0 0 1200 100" role="img" aria-labelledby="titre-plan description-plan">
    <defs>
      <marker id="pointe-relais" orient="auto" markerUnits="userSpaceOnUse"
        markerWidth="7" markerHeight="11" refX="7" refY="5.5">
        <path d="M0 0L7 5.5 0 11Z" fill="var(--couleur-texte-secondaire)"/>
      </marker>
    </defs>
    <title id="titre-plan">${h(t.titre)}</title>
    <desc id="description-plan">${h(t.route)} ${h(t.couloirs)} ${h(t.ordre)}</desc>
    ${PHASES.filter(p => p.perimetrePrincipal).map(p => `<g transform="translate(${x(p.etapes[0])-20} 0)">
      <rect width="${p.etapes.length*43-3}" height="34" rx="7" fill="var(--phase-${p.numero}-fond)"/>
      <text x="${p.etapes.length*21.5}" y="23" text-anchor="middle" fill="var(--phase-${p.numero}-texte)">${h(p.nom)}</text></g>`).join('')}
    <path class="couloir-axe" d="M325 63H1142"/>
    <g class="couloir-grille" visibility="hidden">
      ${roles.map(ligne).join('')}
      <g class="couloir-traces">${relais.map(traces).join('')}</g>
    </g>
    ${[0,1].map(() => `<path class="couloir-dossier" visibility="hidden" d="M-12 -10h9l4 4h11v16h-24Z"/>`).join('')}
    ${relais.map(bloc).join('')}
  </svg>`;
}

function badges(e) {
  return e.porteurs.map(r => `<span class="badge-role" data-porteur="${h(r.id)}"
    data-teinte="${h(r.id)}">${h(r.libelle)}</span>`).join(', ');
}

function details(e) {
  return `<span><b>${h(t.livrable)} :</b> ${h(e.livrable)}.</span>
    <span><b>${h(t.critere)} :</b> ${h(e.critereSortie)}.</span>`;
}

function note(e) {
  return `${e.controle ? `<span class="couloir-note"><i class="losange"></i> ${h(e.controle)}</span>` : ''}
    ${!e.suivant ? `<strong>${h(t.fin)}</strong>` : ''}`;
}

/** Formate les faits annoncés à l’étape active. */
export function ficheCouloir(e) {
  return `<strong>${h(t.etape)} ${e.numero}, ${h(e.titre)}.</strong>
    <span><b>${h(t.tenu)} :</b> ${badges(e)}.</span>
    ${details(e)}
    <span data-passe><b>${h(t.passe)} :</b> ${h(e.passe)}.</span> ${note(e)}`;
}

function carte(e) {
  const phase = PHASES.find(p => p.etapes.includes(e.numero));
  const titre = phase.etapes[0] === e.numero ? `<h3>${h(phase.nom)}</h3>` : '';
  const destinataire = e.cibles.length === 1 ? ` data-teinte="${h(e.cibles[0])}"` : '';
  return `<li data-carte="${e.numero}">
    ${titre}
    <strong>${h(t.etape)} ${e.numero}, ${h(e.titre)}</strong>
    <div>${badges(e)}</div>
    <span data-passe${destinataire}>${h(t.passe)} : ${h(e.passe)}</span>
    ${note(e)}
    <details><summary>${h(t.livrable)} · ${h(t.critere)}</summary>${details(e)}</details>
  </li>`;
}

/** Renvoie le HTML de la section, sans dépendance au navigateur. */
export function rendreCouloirs() {
  return `<section id="couloirs" class="section-bande section-fond-teinte" aria-labelledby="titre-couloirs">
    <div class="conteneur">
      <div class="couloir-entete">
        <h2 id="titre-couloirs">${h(t.titre)}</h2>
        <div class="couloir-commandes">
          ${['avant','apres','lecture','passer'].map(c => `<button type="button" class="bouton bouton-${c === 'lecture' ? 'principal' : 'secondaire'}" data-commande="${c}">${h(t[c])}</button>`).join('')}
        </div>
      </div>
      <div class="couloir-panneau">
        ${schema()}
        <div class="couloir-fiche" aria-live="polite" aria-atomic="true">${h(t.route)}</div>
      </div>
      <p class="couloir-ordre">${h(t.ordre)}</p>
      <p class="couloir-suivi"></p>
      <ol class="couloir-liste">${relais.map(carte).join('')}</ol>
    </div>
  </section>`;
}

/** Relie le rôle du bandeau et l'étape courante aux deux présentations. */
export function vueCouloirs(section) {
  const tous = selecteur => [...section.querySelectorAll(selecteur)];
  const lignes = tous('[data-ligne]');
  const cartes = tous('[data-carte]');
  let role = null;
  let courant = -1;

  function suivre(id) {
    role = id;
    const choisi = roles.find(r => r.id === role);
    const traces = section.querySelector('.couloir-traces');
    if (choisi) traces.dataset.teinte = choisi.id;
    else delete traces.dataset.teinte;
    section.querySelector('.couloir-suivi').textContent = choisi
      ? `${t.votre} · ${choisi.libelle}` : t.sansRole;
    lignes.forEach(l => l.classList.toggle('choisi', l.dataset.ligne === role));
    tous('[data-porteur]').forEach(b => b.classList.toggle('choisi', b.dataset.porteur === role));
    const concerne = e => e.cibles.includes(role) || e.porteurs.some(r => r.id === role);
    tous('[data-relais]').forEach(p => {
      const n = Number(p.dataset.relais);
      p.classList.toggle('choisi', concerne(relais[n-1]) || !!relais[n]?.porteurs.some(r => r.id === role));
    });
    cartes.forEach((c,i) => c.querySelector('[data-passe]').classList.toggle('choisi', concerne(relais[i])));
    section.querySelector('.couloir-fiche [data-passe]')?.classList.toggle('choisi',
      concerne(relais[Math.min(courant,20)-1]));
  }

  function afficher(n) {
    courant = n;
    section.dataset.temps = n;
    section.querySelector('.couloir-plan').setAttribute('viewBox', n < 0 ? '0 0 1200 100' : '0 0 1200 440');
    const e = relais[Math.min(n,20)-1];
    const fiche = section.querySelector('.couloir-fiche');
    fiche.innerHTML = e ? ficheCouloir(e) : h(n ? t.route : t.couloirs);
    if (e) fiche.dataset.teinte = n === 21 ? e.cibles[0] : e.porteurs[0].id;
    else delete fiche.dataset.teinte;
    if (n === 21) {
      const arrivee = document.createElement('span');
      arrivee.className = 'couloir-arrivee';
      arrivee.textContent = e.passe;
      fiche.append(arrivee);
    }
    cartes.forEach((c,i) => {
      const actif = i+1 === e?.numero;
      c.classList.toggle('actif', actif);
      if (actif) c.setAttribute('aria-current', 'step');
      else c.removeAttribute('aria-current');
      c.querySelector('details').open = actif;
    });
    tous('[data-bloc]').forEach(b => b.classList.toggle('actif', +b.dataset.bloc === n));
    suivre(role);
  }

  function reception(n) {
    cartes.forEach((c,i) => c.classList.toggle('recoit', i+1 === n));
    lignes.forEach(l => l.classList.toggle('recoit', !!relais[n-1]?.cibles.includes(l.dataset.ligne)));
  }

  return { tous, afficher, suivre, reception, positionsDossier(n) {
    if (n < 1) return [];
    const ys = n > relais.length ? [y(relais.at(-1).cibles[0])] : positions(relais[n-1]);
    // Rester dans le couloir du porteur sans couvrir le relais horizontal.
    return ys.map(cy => {
      const droiteOccupee = relais[n] && positions(relais[n]).includes(cy);
      const decalage = droiteOccupee ? -36 : 36;
      return { x: n > relais.length ? x(n) : x(n) + decalage, y: cy };
    });
  }};
}
