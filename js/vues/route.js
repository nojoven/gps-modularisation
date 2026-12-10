/**
 * ============================================================================
 *  VUE DU COMPOSANT ROUTE GPS RÉUTILISABLE — INNOPIA
 * ============================================================================
 *  Deux variantes complémentaires :
 *  - `'hero'` : la route SVG unique du haut de l'accueil (5 tronçons colorés,
 *    20 points de passage, 6 losanges de contrôle, marqueur GPS, 5 étiquettes
 *    cliquables reliées à leur tronçon par un trait de rappel sans coupure,
 *    et une barre discrète de 3 icônes d'animation) ;
 *  - `'complete'` : les cinq cartes de phase posées le long d'un axe de route
 *    continu (horizontal > 1024 px, vertical ≤ 1024 px), avec option d'afficher
 *    les 4 étapes après la mise en exploitation (21 à 24) et surlignage
 *    dynamique des étapes d'un rôle sélectionné.
 */

import { construireModeleRoute } from '../logique/route.js';
import { etapesDeLaPhase, urlDeLaPhase } from '../logique/navigation.js';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js?v=5.0';
import { animerRouteSvg } from '../animations/route.js?v=5.0';

/**
 * Échappe les caractères spéciaux HTML.
 *
 * @param {string} texte Chaîne source.
 * @returns {string} Chaîne sûre.
 */
function echapperHtml(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Placement calibré des cinq étiquettes de phase dans le viewBox `0 0 560 420`
 * de la variante `'hero'` : chacune dispose d'une marge confortable (jamais
 * coupée) et se relie à l'ancre de son tronçon par un trait de rappel.
 */
const POSITIONS_ETIQUETTES_HERO = Object.freeze([
  { x: 119, y: 386, largeur: 122, attacheX: 148, attacheY: 371 }, // 1. Cadrer
  { x: 24, y: 224, largeur: 136, attacheX: 138, attacheY: 239 },  // 2. Concevoir
  { x: 364, y: 248, largeur: 132, attacheX: 364, attacheY: 246 }, // 3. Identifier
  { x: 158, y: 112, largeur: 128, attacheX: 286, attacheY: 118 }, // 4. Produire
  { x: 298, y: 40, largeur: 128, attacheX: 426, attacheY: 44 }    // 5. Intégrer
]);

/**
 * Génère le SVG des tronçons colorés, des 20 points de passage (cercles et
 * losanges orange pour les 6 postes de contrôle) et du marqueur GPS.
 *
 * @param {object} modele Modèle renvoyé par `construireModeleRoute`.
 * @returns {string} Fragments SVG internes.
 */
function rendreSvgRouteInterne(modele) {
  const tronconsHtml = modele.troncons
    .map(
      (troncon) => `
      <path
        class="route-troncon-chemin"
        data-phase="${troncon.numero}"
        d="${troncon.chemin}"
        fill="none"
        stroke="${troncon.couleurs.couleur}"
        stroke-width="9"
        stroke-linecap="round"
        stroke-linejoin="round"
      />`
    )
    .join('');

  const pointsHtml = modele.points
    .map((pt) => {
      if (pt.estPointDeControle) {
        const taille = 9;
        return `
          <g class="route-point-etape route-point-controle" data-etape="${pt.numero}">
            <title>Étape ${pt.numero} (Poste de contrôle) : ${echapperHtml(pt.intitule)}</title>
            <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="14" fill="none" stroke="var(--couleur-encre)" stroke-width="2.5" opacity="0" />
            <polygon
              points="${pt.x},${pt.y - taille} ${pt.x + taille},${pt.y} ${pt.x},${pt.y + taille} ${pt.x - taille},${pt.y}"
              fill="var(--couleur-orange-picto)"
              stroke="#FFFFFF"
              stroke-width="2"
            />
          </g>`;
      }

      const couleurPhase = `var(--phase-${pt.phaseNumero})`;
      return `
        <g class="route-point-etape" data-etape="${pt.numero}">
          <title>Étape ${pt.numero} : ${echapperHtml(pt.intitule)}</title>
          <circle class="route-point-halo" cx="${pt.x}" cy="${pt.y}" r="12" fill="none" stroke="var(--couleur-encre)" stroke-width="2.5" opacity="0" />
          <circle cx="${pt.x}" cy="${pt.y}" r="5.5" fill="#FFFFFF" stroke="${couleurPhase}" stroke-width="2.4" />
        </g>`;
    })
    .join('');

  // Marqueur GPS posé au-dessus du point de départ (groupe externe fixe pour préserver translate avec GSAP)
  const mx = modele.marqueur.x;
  const my = modele.marqueur.y - 18;
  const marqueurHtml = `
    <g transform="translate(${mx}, ${my})">
      <g class="route-marqueur-gps">
        <title>${echapperHtml(modele.marqueur.libelle)}</title>
        <path d="M0 12 C-8 3 -11 -2 -11 -7 A11 11 0 1 1 11 -7 C11 -2 8 3 0 12 Z" fill="var(--couleur-encre)" stroke="#FFFFFF" stroke-width="2" />
        <circle cx="0" cy="-7" r="4" fill="#FFFFFF" />
      </g>
    </g>
  `;

  return `
    <path d="${modele.cheminGlobal}" fill="none" stroke="var(--couleur-bordure)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
    <g class="route-troncons-groupe">${tronconsHtml}</g>
    <g class="route-points-groupe">${pointsHtml}</g>
    ${marqueurHtml}
  `;
}

/**
 * Rend la barre discrète de trois commandes d'animation par icônes
 * (pause/reprendre, rejouer, passer) avec infobulles et noms accessibles.
 *
 * @returns {string} Fragment HTML de la barre de commandes.
 */
function rendreBarreCommandesRoute() {
  return `
    <div class="controles-animation route-controles" role="group" aria-label="Commandes de l'animation de la route" hidden>
      <button
        type="button"
        class="bouton-icone bouton-icone-discret"
        data-action="pause-route"
        aria-label="Mettre en pause l'animation"
        title="Mettre en pause l'animation"
        data-infobulle="Mettre en pause"
      >
        ${pictogrammeSvg('pause', { taille: 15 })}
      </button>
      <button
        type="button"
        class="bouton-icone bouton-icone-discret"
        data-action="rejouer-route"
        aria-label="Rejouer l'animation"
        title="Rejouer l'animation"
        data-infobulle="Rejouer"
      >
        ${pictogrammeSvg('rejouer', { taille: 15 })}
      </button>
      <button
        type="button"
        class="bouton-icone bouton-icone-discret"
        data-action="passer-route"
        aria-label="Passer l'animation"
        title="Passer l'animation"
        data-infobulle="Passer"
      >
        ${pictogrammeSvg('passer', { taille: 15 })}
      </button>
    </div>
  `;
}

/**
 * Rend la variante « hero » : la seule route SVG de l'accueil, avec ses cinq
 * étiquettes reliées à leur tronçon par un trait de rappel et sa barre discrète
 * de trois icônes de commande.
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle en mode `'hero'`.
 */
function rendreVarianteHero(conteneur, modele) {
  const etiquettesHtml = modele.troncons
    .map((troncon, idx) => {
      const pos = POSITIONS_ETIQUETTES_HERO[idx] ?? {
        x: 20,
        y: 40 + idx * 70,
        largeur: 128,
        attacheX: 84,
        attacheY: 40 + idx * 70
      };
      return `
        <g class="route-etiquette-hero">
          <line
            x1="${troncon.ancre.x}"
            y1="${troncon.ancre.y}"
            x2="${pos.attacheX}"
            y2="${pos.attacheY}"
            stroke="${troncon.couleurs.couleur}"
            stroke-width="1.6"
            stroke-dasharray="3 3"
            opacity="0.85"
          />
          <circle
            cx="${troncon.ancre.x}"
            cy="${troncon.ancre.y}"
            r="3.2"
            fill="${troncon.couleurs.couleur}"
          />
          <a
            href="${troncon.href}"
            class="route-etiquette-lien"
            aria-label="Phase ${troncon.numero} : ${echapperHtml(troncon.nom)} (étapes ${troncon.debut} à ${troncon.fin})"
          >
            <g transform="translate(${pos.x}, ${pos.y})">
              <rect
                x="0"
                y="-15"
                width="${pos.largeur}"
                height="30"
                rx="15"
                fill="#FFFFFF"
                stroke="${troncon.couleurs.couleur}"
                stroke-width="1.8"
              />
              <circle cx="15" cy="0" r="9.5" fill="${troncon.couleurs.texte}" />
              <text x="15" y="3.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">${troncon.numero}</text>
              <text x="31" y="4" font-size="12" font-weight="700" fill="#191929">${echapperHtml(troncon.nom)}</text>
            </g>
          </a>
        </g>`;
    })
    .join('');

  conteneur.innerHTML = `
    <div class="route-hero-carte">
      <svg class="route-svg-hero" viewBox="${modele.viewBox}" role="img" aria-label="Route des cinq phases du processus INNOPIA : 20 étapes numérotées et 6 postes de contrôle en losange">
        <!-- Courbes de niveau topographiques discrètes -->
        <g stroke="#4F46E5" stroke-opacity="0.08" stroke-width="1.2" fill="none" aria-hidden="true">
          <path d="M-20 330 Q130 270 230 315 T580 260" />
          <path d="M-20 225 Q160 175 290 218 T580 148" />
          <path d="M-20 120 Q180 78 320 112 T580 58" />
          <circle cx="485" cy="78" r="46" />
          <circle cx="485" cy="78" r="76" />
          <circle cx="88" cy="348" r="58" />
        </g>
        ${rendreSvgRouteInterne(modele)}
        <g class="route-etiquettes-groupe">${etiquettesHtml}</g>
      </svg>

      <div class="route-hero-pied">
        <span class="route-legende-item">
          <span class="losange" aria-hidden="true"></span>
          6 postes de contrôle (étapes 5, 8, 11, 15, 18, 20)
        </span>
        ${rendreBarreCommandesRoute()}
      </div>
    </div>
  `;
}

/**
 * Rend le bandeau récapitulatif des quatre étapes après la mise en exploitation
 * (étapes 21 à 24, phase « Mettre à jour »).
 *
 * @returns {string} Fragment HTML du prolongement de route.
 */
function rendreBandeauApresExploitation() {
  const etapesMaj = etapesDeLaPhase('mettre-a-jour');
  const pucesHtml = etapesMaj
    .map(
      (etape) => `
      <li class="route-puce-item">
        <span
          class="route-puce-etape route-puce-apres"
          data-etape="${etape.numero}"
          title="Étape ${etape.numero} : ${echapperHtml(etape.intitule)}"
        >${etape.numero}</span>
      </li>`
    )
    .join('');

  return `
    <div class="route-apres-exploitation">
      <div class="route-apres-texte">
        <span class="route-apres-etiquette">Après la mise en exploitation</span>
        <p class="route-apres-desc">
          <strong>4 étapes de mise à jour (21 à 24)</strong> pour signaler une anomalie,
          publier une nouvelle version et vérifier la conformité.
        </p>
      </div>
      <div class="route-apres-droite">
        <ul class="route-arret-etapes" aria-label="Étapes 21 à 24 après la mise en exploitation">
          ${pucesHtml}
        </ul>
        <a class="route-arret-action" href="${urlDeLaPhase('mettre-a-jour')}">
          <span>Voir la suite</span>
          <span class="route-arret-fleche" aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  `;
}

/**
 * Rend la variante « complete » : cinq cartes de phase posées le long d'une
 * ligne de route continue (horizontale > 1024 px, verticale ≤ 1024 px), sans
 * deuxième route SVG redondante.
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle issu de `construireModeleRoute`.
 * @param {boolean} afficherApresExploitation Affiche le prolongement 21 à 24.
 */
function rendreVarianteComplete(conteneur, modele, afficherApresExploitation) {
  const arretsHtml = modele.troncons
    .map((troncon) => {
      const etapesTroncon = modele.points.filter(
        (pt) => pt.phaseId === troncon.id
      );
      const nbEtapes = etapesTroncon.length;
      const numeroGrand = String(troncon.numero).padStart(2, '0');

      const pastillesEtapes = etapesTroncon
        .map((pt) => {
          if (pt.estPointDeControle) {
            return `<li class="route-puce-item"><span class="route-puce-controle" data-etape="${pt.numero}" title="Étape ${pt.numero} — Poste de contrôle : ${echapperHtml(pt.intitule)}"><span class="route-puce-controle-num">${pt.numero}</span></span></li>`;
          }
          return `<li class="route-puce-item"><span class="route-puce-etape" data-etape="${pt.numero}" style="border-color: ${troncon.couleurs.couleur};" title="Étape ${pt.numero} : ${echapperHtml(pt.intitule)}">${pt.numero}</span></li>`;
        })
        .join('');

      const infoControles =
        troncon.nbControles > 0
          ? `<span class="route-arret-controles"><span class="losange" aria-hidden="true"></span>${troncon.nbControles} poste${troncon.nbControles > 1 ? 's' : ''} de contrôle</span>`
          : `<span class="route-arret-meta">Aucun poste de contrôle</span>`;

      const actif = troncon.estActive ? ' est-actif' : '';
      const ariaCourant = troncon.estActive ? ' aria-current="page"' : '';

      return `
        <li class="route-arret route-arret-phase-${troncon.numero}${actif}" data-phase-id="${troncon.id}">
          <span class="route-noeud" aria-hidden="true"></span>
          <article class="route-arret-carte">
            <div class="route-arret-entete">
              <span class="route-arret-picto" style="color: ${troncon.couleurs.texte}; background-color: ${troncon.couleurs.fond};">
                ${pictogrammeSvg(pictoDeLaPhase(troncon.numero), { taille: 22 })}
              </span>
              <span class="route-arret-numero-grand" style="color: ${troncon.couleurs.texte};" aria-hidden="true">
                ${numeroGrand}
              </span>
            </div>

            <h3 class="route-arret-nom">
              <span class="sr-seulement">Phase ${troncon.numero} : </span>${echapperHtml(troncon.nom)}
            </h3>

            <p class="route-arret-resume">
              <strong>${nbEtapes} étapes</strong> (étapes ${troncon.debut} à ${troncon.fin})
            </p>
            <div class="route-arret-badge-ligne">
              ${infoControles}
            </div>

            <ul class="route-arret-etapes" aria-label="Numéros des étapes de la phase ${echapperHtml(troncon.nom)}">
              ${pastillesEtapes}
            </ul>

            <div class="route-arret-pied">
              <a class="route-arret-action" href="${troncon.href}"${ariaCourant}>
                <span>Voir la phase</span>
                <span class="route-arret-fleche" aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        </li>`;
    })
    .join('');

  conteneur.innerHTML = `
    <div class="route-composant">
      <div class="route-bandeau-filtre" data-route-filtre hidden></div>

      <ol class="route-arrets" aria-label="Les cinq phases du processus de modularisation">
        ${arretsHtml}
      </ol>

      ${afficherApresExploitation ? rendreBandeauApresExploitation() : ''}

      <div class="route-pied-legende">
        <div class="route-legende-liste">
          <span class="route-legende-item">
            <span class="route-legende-point" aria-hidden="true"></span>
            Points de passage numérotés (1 à 20)
          </span>
          <span class="route-legende-item">
            <span class="losange" aria-hidden="true"></span>
            6 postes de contrôle en losange (étapes 5, 8, 11, 15, 18 et 20)
          </span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Surligne sur une route montée (variante `'hero'` ou `'complete'`) les étapes
 * portées par un rôle choisi, ou réinitialise l'affichage complet si `role`
 * est `null` ou si `numerosEtapes` est vide.
 *
 * @param {HTMLElement|null} conteneur Conteneur racine où la route est montée.
 * @param {Array<number>} [numerosEtapes=[]] Numéros d'étapes à allumer (1 à 24).
 * @param {object|null} [role=null] Rôle sélectionné (`{ id, libelle, couleur }`).
 */
export function surlignerEtapesRoute(
  conteneur,
  numerosEtapes = [],
  role = null
) {
  if (!conteneur) {
    return;
  }

  const ensemble = new Set(numerosEtapes.map(Number));
  const actif = Boolean(role) && ensemble.size > 0;
  conteneur.classList.toggle('route-filtree', actif);

  if (actif && role.couleur) {
    conteneur.style.setProperty('--couleur-role-actif', role.couleur);
  } else {
    conteneur.style.removeProperty('--couleur-role-actif');
  }

  // Points SVG (hero) et pastilles HTML (complete + après exploitation)
  conteneur.querySelectorAll('[data-etape]').forEach((element) => {
    const numero = Number(element.dataset.etape);
    const estSurlignee = actif && ensemble.has(numero);
    element.classList.toggle('est-surlignee', estSurlignee);
  });

  // Cartes de phase concernées
  conteneur.querySelectorAll('.route-arret').forEach((carte) => {
    const aUneEtape = Array.from(carte.querySelectorAll('[data-etape]')).some(
      (el) => ensemble.has(Number(el.dataset.etape))
    );
    carte.classList.toggle('est-concernee', actif && aUneEtape);
  });

  // Bandeau discret de rappel au-dessus des cinq cartes
  const bandeau = conteneur.querySelector('[data-route-filtre]');
  if (bandeau) {
    if (actif) {
      bandeau.hidden = false;
      bandeau.innerHTML = `
        <span class="badge-role" style="background-color: ${echapperHtml(role.couleur)};">
          ${echapperHtml(role.libelle)}
        </span>
        <span class="route-filtre-texte">
          Vos étapes sont allumées sur l'itinéraire ci-dessous.
        </span>
      `;
    } else {
      bandeau.hidden = true;
      bandeau.innerHTML = '';
    }
  }
}

/**
 * Monte le composant route réutilisable dans un conteneur DOM.
 *
 * @param {HTMLElement|null} conteneur Conteneur cible.
 * @param {object} [options={}] Options d'affichage.
 * @param {string|null} [options.phaseActive=null] Phase active (`cadrer`…).
 * @param {'complete'|'hero'} [options.variante='complete'] Variante de présentation.
 * @param {boolean} [options.animer=true] Active l'animation DrawSVG (variante `'hero'`).
 * @param {boolean} [options.afficherApresExploitation=false] Affiche le prolongement 21–24.
 * @returns {{detruire: () => void}|null} Contrôleur d'animation.
 */
export function monterRoute(
  conteneur,
  {
    phaseActive = null,
    variante = 'complete',
    animer = true,
    afficherApresExploitation = false
  } = {}
) {
  if (!conteneur) {
    return null;
  }

  if (variante === 'hero') {
    const modeleHero = construireModeleRoute({ phaseActive, mode: 'hero' });
    rendreVarianteHero(conteneur, modeleHero);
    return animer ? animerRouteSvg(conteneur, { declencheurScroll: false }) : null;
  }

  const modeleHorizontal = construireModeleRoute({
    phaseActive,
    mode: 'horizontale'
  });
  rendreVarianteComplete(conteneur, modeleHorizontal, afficherApresExploitation);
  return null;
}
