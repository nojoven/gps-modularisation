/**
 * ============================================================================
 *  VUE DU COMPOSANT ROUTE GPS RÉUTILISABLE — INNOPIA
 * ============================================================================
 *  Affiche la route des cinq phases (couleurs de phases, 20 points de passage,
 *  6 postes de contrôle en losange aux étapes 5, 8, 11, 15, 18, 20, marqueur
 *  GPS) : horizontale au-dessus de 1024 px, verticale en dessous, plus une
 *  variante « hero » pour illustrer le haut de l'accueil.
 */

import { construireModeleRoute } from '../logique/route.js';
import { pictogrammeSvg, pictoDeLaPhase } from './pictogrammes.js';
import { animerRouteSvg } from '../animations/route.js';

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
 * Génère le SVG des points de passage (cercles numérotés et losanges orange
 * pour les 6 postes de contrôle) et du marqueur GPS.
 *
 * @param {object} modele Modèle renvoyé par `construireModeleRoute`.
 * @param {boolean} afficherNumeros `true` pour écrire les numéros 1 à 20.
 * @returns {string} Fragments SVG internes.
 */
function rendreSvgRouteInterne(modele, afficherNumeros = true) {
  const tronconsHtml = modele.troncons
    .map(
      (troncon) => `
      <path
        class="route-troncon-chemin"
        data-phase="${troncon.numero}"
        d="${troncon.chemin}"
        fill="none"
        stroke="${troncon.couleurs.couleur}"
        stroke-width="${modele.mode === 'hero' ? 9 : 8}"
        stroke-linecap="round"
        stroke-linejoin="round"
      />`
    )
    .join('');

  const pointsHtml = modele.points
    .map((pt) => {
      if (pt.estPointDeControle) {
        const taille = modele.mode === 'hero' ? 9 : 10;
        const texteNum = afficherNumeros
          ? `<text x="${pt.x}" y="${pt.y + 3.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">${pt.numero}</text>`
          : '';
        return `
          <g class="route-point-etape route-point-controle" data-etape="${pt.numero}">
            <title>Étape ${pt.numero} (Poste de contrôle) : ${echapperHtml(pt.intitule)}</title>
            <polygon
              points="${pt.x},${pt.y - taille} ${pt.x + taille},${pt.y} ${pt.x},${pt.y + taille} ${pt.x - taille},${pt.y}"
              fill="var(--couleur-orange-picto)"
              stroke="#FFFFFF"
              stroke-width="2"
            />
            ${texteNum}
          </g>`;
      }

      const rayon = modele.mode === 'hero' ? 5.5 : 8.5;
      const couleurPhase = `var(--phase-${pt.phaseNumero})`;
      const texteNum = afficherNumeros
        ? `<text x="${pt.x}" y="${pt.y + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#191929">${pt.numero}</text>`
        : '';
      return `
        <g class="route-point-etape" data-etape="${pt.numero}">
          <title>Étape ${pt.numero} : ${echapperHtml(pt.intitule)}</title>
          <circle cx="${pt.x}" cy="${pt.y}" r="${rayon}" fill="#FFFFFF" stroke="${couleurPhase}" stroke-width="2.4" />
          ${texteNum}
        </g>`;
    })
    .join('');

  // Marqueur GPS posé au-dessus de son point d'ancrage (groupe externe fixe pour préserver translate avec GSAP)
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
    <!-- Socle de route discret -->
    <path d="${modele.cheminGlobal}" fill="none" stroke="var(--couleur-bordure)" stroke-width="${modele.mode === 'hero' ? 14 : 13}" stroke-linecap="round" stroke-linejoin="round" />
    <g class="route-troncons-groupe">${tronconsHtml}</g>
    <g class="route-points-groupe">${pointsHtml}</g>
    ${marqueurHtml}
  `;
}

/**
 * Rend la variante « hero » (carte topographique + route sinueuse + repères
 * de phases cliquables) destinée au haut de l'accueil.
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modele Modèle en mode `'hero'`.
 */
function rendreVarianteHero(conteneur, modele) {
  // Décalages lisibles des étiquettes de phase le long de la courbe en S
  const decalages = [
    { dx: 18, dy: 28 },
    { dx: -120, dy: -22 },
    { dx: 24, dy: 22 },
    { dx: -135, dy: -24 },
    { dx: -95, dy: -28 }
  ];

  const etiquettesHtml = modele.troncons
    .map((troncon, idx) => {
      const dec = decalages[idx] ?? { dx: 12, dy: -16 };
      const x = Math.max(12, Math.min(410, troncon.ancre.x + dec.dx));
      const y = Math.max(18, Math.min(386, troncon.ancre.y + dec.dy));
      return `
        <a href="${troncon.href}" class="route-etiquette-hero" aria-label="Phase ${troncon.numero} : ${echapperHtml(troncon.nom)} (étapes ${troncon.debut} à ${troncon.fin})">
          <g transform="translate(${x}, ${y})">
            <rect x="0" y="-15" width="136" height="30" rx="15" fill="#FFFFFF" stroke="${troncon.couleurs.couleur}" stroke-width="1.8" />
            <circle cx="15" cy="0" r="9" fill="${troncon.couleurs.texte}" />
            <text x="15" y="3.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">${troncon.numero}</text>
            <text x="31" y="4" font-size="12" font-weight="700" fill="#191929">${echapperHtml(troncon.nom)}</text>
          </g>
        </a>`;
    })
    .join('');

  conteneur.innerHTML = `
    <div class="route-hero-carte">
      <svg class="route-svg-hero" viewBox="${modele.viewBox}" role="img" aria-label="Aperçu de la route des cinq phases du processus INNOPIA, 20 étapes et 6 postes de contrôle en losange">
        <!-- Courbes de niveau topographiques discrètes -->
        <g stroke="#4F46E5" stroke-opacity="0.08" stroke-width="1.2" fill="none" aria-hidden="true">
          <path d="M-20 320 Q120 260 220 310 T580 250" />
          <path d="M-20 220 Q160 170 290 215 T580 140" />
          <path d="M-20 120 Q180 75 320 110 T580 55" />
          <circle cx="465" cy="82" r="52" />
          <circle cx="465" cy="82" r="84" />
          <circle cx="96" cy="340" r="64" />
        </g>
        ${rendreSvgRouteInterne(modele, false)}
        <g class="route-etiquettes-groupe">${etiquettesHtml}</g>
      </svg>

      <div class="route-hero-pied">
        <span class="route-legende-item">
          <span class="losange" aria-hidden="true"></span>
          6 postes de contrôle (étapes 5, 8, 11, 15, 18, 20)
        </span>
        <div class="route-controles" hidden>
          <button type="button" class="bouton bouton-secondaire bouton-petit" data-action="pause-route">Mettre en pause l'animation</button>
          <button type="button" class="bouton bouton-secondaire bouton-petit" data-action="rejouer-route">Rejouer</button>
          <button type="button" class="bouton bouton-secondaire bouton-petit" data-action="passer-route">Passer</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Rend la variante « complete » : route horizontale continue au-dessus de
 * 1024 px et route verticale continue en dessous, avec les 5 arrêts cliquables
 * aux couleurs de phase et tous les points de passage / losanges.
 *
 * @param {HTMLElement} conteneur Élément hôte.
 * @param {object} modeleHorizontal Modèle horizontal (> 1024 px).
 */
function rendreVarianteComplete(conteneur, modeleHorizontal) {
  const arretsHtml = modeleHorizontal.troncons
    .map((troncon) => {
      const etapesTroncon = modeleHorizontal.points.filter(
        (pt) => pt.phaseId === troncon.id
      );
      const pastillesEtapes = etapesTroncon
        .map((pt) => {
          if (pt.estPointDeControle) {
            return `<span class="route-puce-controle" title="Étape ${pt.numero} — Poste de contrôle"><span class="route-puce-controle-num">${pt.numero}</span></span>`;
          }
          return `<span class="route-puce-etape" style="border-color: ${troncon.couleurs.couleur};" title="Étape ${pt.numero}">${pt.numero}</span>`;
        })
        .join('');

      const infoControles =
        troncon.nbControles > 0
          ? `<span class="route-arret-controles">${pictogrammeSvg('controle', { taille: 15, classe: 'picto-inline' })} ${troncon.nbControles} poste${troncon.nbControles > 1 ? 's' : ''} de contrôle</span>`
          : `<span class="route-arret-meta">Préparation du projet</span>`;

      const actif = troncon.estActive ? ' est-actif' : '';
      const ariaCourant = troncon.estActive ? ' aria-current="page"' : '';

      return `
        <li class="route-arret route-arret-phase-${troncon.numero}${actif}">
          <a class="route-arret-lien" href="${troncon.href}"${ariaCourant}>
            <div class="route-arret-entete">
              <span class="route-arret-numero" style="background-color: ${troncon.couleurs.texte};">
                ${troncon.numero}
              </span>
              <span class="route-arret-picto" style="color: ${troncon.couleurs.texte}; background-color: ${troncon.couleurs.fond};">
                ${pictogrammeSvg(pictoDeLaPhase(troncon.numero), { taille: 20 })}
              </span>
              <span class="route-arret-plage">Étapes ${troncon.debut}–${troncon.fin}</span>
            </div>
            <h3 class="route-arret-nom">${echapperHtml(troncon.nom)}</h3>
            <div class="route-arret-etapes" aria-label="Points de passage de la phase ${echapperHtml(troncon.nom)}">
              ${pastillesEtapes}
            </div>
            <div class="route-arret-pied">
              ${infoControles}
              <span class="route-arret-fleche" aria-hidden="true">→</span>
            </div>
          </a>
        </li>`;
    })
    .join('');

  conteneur.innerHTML = `
    <div class="route-composant">
      <!-- Tracé SVG panoramique (affiché > 1024 px) -->
      <div class="route-panoramique">
        <svg class="route-svg-horizontale" viewBox="${modeleHorizontal.viewBox}" role="img" aria-label="Route continue des cinq phases : 20 étapes numérotées et 6 postes de contrôle en losange aux étapes 5, 8, 11, 15, 18 et 20">
          ${rendreSvgRouteInterne(modeleHorizontal, true)}
        </svg>
      </div>

      <!-- Les cinq arrêts reliés (horizontaux > 1024 px, colonne verticale avec rail ≤ 1024 px) -->
      <ol class="route-arrets" aria-label="Les cinq phases du processus de modularisation">
        ${arretsHtml}
      </ol>

      <div class="route-pied-legende">
        <div class="route-legende-liste">
          <span class="route-legende-item">
            <span class="route-legende-point" aria-hidden="true"></span>
            20 points de passage (étapes 1 à 20)
          </span>
          <span class="route-legende-item">
            <span class="losange" aria-hidden="true"></span>
            6 postes de contrôle en losange (5, 8, 11, 15, 18, 20)
          </span>
          <span class="route-legende-item">
            ${pictogrammeSvg('marqueur', { taille: 16, classe: 'picto-inline' })}
            Marqueur GPS de position
          </span>
        </div>

        <div class="route-controles" hidden>
          <button type="button" class="bouton bouton-secondaire bouton-petit" data-action="pause-route">Mettre en pause l'animation</button>
          <button type="button" class="bouton bouton-secondaire bouton-petit" data-action="rejouer-route">Rejouer l'animation</button>
          <button type="button" class="bouton bouton-secondaire bouton-petit" data-action="passer-route">Passer l'animation</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Monte le composant route réutilisable dans un conteneur DOM.
 *
 * @param {HTMLElement|null} conteneur Conteneur cible.
 * @param {object} [options={}] Options d'affichage.
 * @param {string|null} [options.phaseActive=null] Phase active (`cadrer`…).
 * @param {'complete'|'hero'} [options.variante='complete'] Variante de présentation.
 * @param {boolean} [options.animer=true] Active l'animation DrawSVG.
 * @returns {{detruire: () => void}|null} Contrôleur d'animation.
 */
export function monterRoute(
  conteneur,
  { phaseActive = null, variante = 'complete', animer = true } = {}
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
  rendreVarianteComplete(conteneur, modeleHorizontal);
  return animer ? animerRouteSvg(conteneur, { declencheurScroll: true }) : null;
}
