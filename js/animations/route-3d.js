/** Survol de l'itinéraire de l'accueil. Les étapes et les liens viennent du même modèle que le SVG. */

import { construireModeleRoute } from '../logique/route.js';

// Repère de composition 560 × 420 du SVG. La profondeur compense l'inclinaison de la caméra.
const TRACE = [
  [49, 339], [133, 318], [266, 335], [397, 315], [459, 263],
  [405, 205], [273, 203], [141, 216], [91, 166], [155, 96],
  [284, 88], [400, 96], [504, 79]
];
const ETIQUETTES = [[112, 382], [377, 382], [263, 252], [210, 135], [442, 141]];

function ajouterRuban(T, scene, courbe, phases, couleurs, nombre) {
  // Le tablier, ses deux bordures et les flancs suivent la normale à la route.
  const profil = [[-15, -12], [-15, 0], [-12, 0], [12, 0], [15, 0], [15, -12]];
  const sommets = [];
  const teintes = [];
  const blanc = new T.Color(couleurs('--couleur-surface'));
  const flanc = new T.Color(couleurs('--couleur-bordure-forte'));
  const palette = phases.map(({ numero }) => new T.Color(couleurs(`--phase-${numero}`)));
  const pas = 16;
  const traits = new T.InstancedMesh(new T.BoxGeometry(15, 0.5, 2.4),
    new T.MeshBasicMaterial({ color: blanc }), nombre - 1);
  scene.add(traits);
  let precedent;
  for (let i = 0; i <= (nombre - 1) * pas; i++) {
    const t = i / ((nombre - 1) * pas);
    const point = courbe.getPointAt(t);
    const axe = courbe.getTangentAt(t);
    const coupe = profil.map(([largeur, y]) =>
      [point.x - largeur * axe.z, y, point.z + largeur * axe.x]);
    if (precedent) {
      const phase = phases.findIndex(({ fin }) => i <= (fin - 0.5) * pas);
      const ligne = i % pas === pas / 2;
      const tons = [flanc, blanc, palette[phase], blanc, flanc];
      tons.forEach((ton, j) => {
        sommets.push(...precedent[j], ...coupe[j], ...coupe[j + 1],
          ...precedent[j], ...coupe[j + 1], ...precedent[j + 1]);
        for (let k = 0; k < 6; k++) teintes.push(ton.r, ton.g, ton.b);
      });
      if (ligne) {
        const rotation = new T.Matrix4().makeRotationY(-Math.atan2(axe.z, axe.x));
        traits.setMatrixAt(Math.floor(i / pas), rotation.setPosition(point));
      }
    }
    precedent = coupe;
  }

  const geometrie = new T.BufferGeometry();
  geometrie.setAttribute('position', new T.Float32BufferAttribute(sommets, 3));
  geometrie.setAttribute('color', new T.Float32BufferAttribute(teintes, 3));
  scene.add(new T.Mesh(geometrie, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
}

function ajouterEtapes(T, scene, courbe, points, couleurs) {
  const blanc = couleurs('--couleur-surface');
  const disque = new T.CylinderGeometry(15, 15, 7, 40);
  const losange = new T.CylinderGeometry(21, 21, 7, 4);
  const face = new T.PlaneGeometry(27, 27);
  points.forEach(({ numero, phaseNumero, estPointDeControle }, i) => {
    const position = courbe.getPointAt(i / (points.length - 1));
    const couleur = couleurs(estPointDeControle ? '--couleur-orange-picto' : `--phase-${phaseNumero}`);
    const socle = new T.Mesh(estPointDeControle ? losange : disque, new T.MeshLambertMaterial({ color: couleur }));
    socle.position.copy(position);
    socle.position.y = 3;
    scene.add(socle);

    // Les numéros restent nets quand la caméra se déplace. Les noms sont des liens HTML séparés.
    const toile = document.createElement('canvas');
    toile.width = toile.height = 128;
    const pinceau = toile.getContext('2d');
    pinceau.fillStyle = blanc;
    pinceau.beginPath();
    if (estPointDeControle) {
      pinceau.moveTo(64, 0);
      pinceau.lineTo(128, 64);
      pinceau.lineTo(64, 128);
      pinceau.lineTo(0, 64);
    } else {
      pinceau.arc(64, 64, 59, 0, 2 * Math.PI);
    }
    pinceau.fill();
    pinceau.fillStyle = couleurs('--couleur-encre');
    pinceau.font = 'bold 76px "Source Sans 3", sans-serif';
    pinceau.textAlign = 'center';
    pinceau.fillText(numero, 64, 88);
    const texture = new T.CanvasTexture(toile);
    texture.colorSpace = T.SRGBColorSpace;
    const numeroEtape = new T.Mesh(face, new T.MeshBasicMaterial({
      map: texture, alphaTest: 0.5
    }));
    numeroEtape.rotation.x = -Math.PI / 2;
    numeroEtape.position.copy(position);
    numeroEtape.position.y = 7;
    scene.add(numeroEtape);
  });
}

function creerMarqueur(T, couleurs) {
  const forme = new T.Shape();
  forme.moveTo(0, 0);
  forme.bezierCurveTo(-3, 5, -14, 15, -14, 23);
  forme.absarc(0, 23, 14, Math.PI, 0, true);
  forme.bezierCurveTo(14, 15, 3, 5, 0, 0);
  const marqueur = new T.Mesh(
    new T.ExtrudeGeometry(forme, { depth: 5, bevelSize: 1.4, bevelThickness: 1.4 }),
    new T.MeshPhongMaterial({ color: couleurs('--couleur-encre') })
  );
  const coeur = new T.Mesh(new T.CircleGeometry(6, 32),
    new T.MeshBasicMaterial({ color: couleurs('--couleur-surface') }));
  coeur.position.set(0, 23, 7);
  marqueur.add(coeur);
  return marqueur;
}

function planterArbres(T, scene, position, couleurs) {
  // Quelques bosquets à l'extérieur des virages donnent l'échelle et le sens du relief.
  const arbres = [
    [38, 199, 0.65], [52, 214, 1], [70, 207, 0.55], [86, 243, 0.75],
    [326, 57, 0.65], [344, 54, 0.85], [363, 60, 0.55],
    [477, 203, 0.6], [498, 218, 1.15], [514, 207, 0.7], [521, 227, 0.48],
    [480, 345, 0.9], [500, 343, 0.58], [468, 361, 0.5],
    [112, 262, 0.75], [129, 267, 0.55]
  ];
  const parties = [
    [new T.CylinderGeometry(11, 11, 1, 24), '--phase-2', -12, 0.17],
    [new T.CylinderGeometry(2, 2, 20, 6), '--phase-2-texte', -2, 1],
    [new T.ConeGeometry(12, 32, 7), '--phase-2', 13, 1],
    [new T.ConeGeometry(9, 25, 7), '--phase-5', 22, 1]
  ];
  for (const [forme, teinte, hauteur, opacity] of parties) {
    const matiere = new T.MeshLambertMaterial({ color: couleurs(teinte), transparent: opacity < 1, opacity });
    const groupe = new T.InstancedMesh(forme, matiere, arbres.length);
    arbres.forEach(([x, z, taille], i) => {
      const origine = position(x, z);
      origine.y = -12 + (hauteur + 12) * taille;
      const matrice = new T.Matrix4().makeScale(taille, taille, taille);
      groupe.setMatrixAt(i, matrice.setPosition(origine));
    });
    scene.add(groupe);
  }
}

function ajouterLiens(couche, troncons, position) {
  return troncons.map(({ nom, numero, href, debut, fin }, i) => {
    const lien = document.createElement('a');
    lien.href = href;
    lien.className = 'scene-3d-commande route-3d-phase';
    lien.style.setProperty('--teinte', `var(--phase-${numero})`);
    lien.style.setProperty('--accent', `var(--phase-${numero}-texte)`);
    lien.setAttribute('aria-label', `Phase ${numero} : ${nom} (étapes ${debut} à ${fin})`);
    const pastille = document.createElement('span');
    pastille.textContent = numero;
    lien.append(pastille, nom);
    couche.append(lien);
    return { lien, ancre: position(...ETIQUETTES[i]) };
  });
}

/**
 * @param {object} T Bibliothèque Three.js déjà chargée.
 * @param {object} scene Scène commune à peupler.
 * @param {HTMLElement} couche Support du canevas et des liens.
 * @returns {object} État du survol transmis à chaque image.
 */
export function construireRoute3D(T, scene, couche) {
  const modele = construireModeleRoute({ mode: 'hero' });
  const styles = getComputedStyle(document.documentElement);
  const couleurs = (nom) => styles.getPropertyValue(nom).trim();
  const position = (x, z) => new T.Vector3(x - 280, 0, (z - 210) / 0.8);
  const camera = new T.OrthographicCamera(-280, 280, 210, -210, 1, 2000);
  const courbe = new T.CatmullRomCurve3(TRACE.map(([x, z]) => position(x, z)));
  const soleil = new T.DirectionalLight(couleurs('--couleur-surface'), 2.2);
  soleil.position.set(-350, 600, 240);
  scene.add(soleil, new T.HemisphereLight(couleurs('--couleur-surface'), couleurs('--phase-1-fond'), 1.6));
  ajouterRuban(T, scene, courbe, modele.troncons, couleurs, modele.points.length);
  ajouterEtapes(T, scene, courbe, modele.points, couleurs);
  planterArbres(T, scene, position, couleurs);
  const marqueur = creerMarqueur(T, couleurs);
  scene.add(marqueur);
  const liens = ajouterLiens(couche, modele.troncons, position);
  const canvas = couche.querySelector('canvas');
  canvas.setAttribute('role', 'img');
  const controles = modele.points.filter(p => p.estPointDeControle).map(p => p.numero);
  canvas.setAttribute('aria-label',
    `Route des ${modele.points.length} étapes. Postes de contrôle en losange aux étapes ${controles.join(', ')}.`);
  return { camera, courbe, marqueur, liens, progression: null };
}

/**
 * @param {object} etat Caméra, route et repères.
 * @param {number} temps Temps actif en secondes, hors pauses.
 * @param {HTMLElement} hote Conteneur servant de repère de défilement.
 * @returns {void}
 */
export function actualiserRoute3D(etat, temps, hote) {
  const { camera, courbe, marqueur, liens } = etat;
  const cadre = hote.getBoundingClientRect();
  const progression = Math.max(0, Math.min(1, window.scrollY / (window.scrollY + cadre.bottom)));
  if (progression !== etat.progression) {
    etat.progression = progression;
    // Suivi amorti dans l'axe du tracé pour conserver les deux extrémités dans le cadre.
    const cible = courbe.getPointAt(progression).multiplyScalar(0.08);
    camera.position.set(cible.x, 800 + progression * 48, cible.z + 600);
    camera.lookAt(cible);
    camera.updateMatrixWorld();
    for (const { lien, ancre } of liens) {
      const point = ancre.clone().project(camera);
      lien.style.left = `${50 * (1 + point.x)}%`;
      lien.style.top = `${50 * (1 - point.y)}%`;
    }
  }

  const cycle = temps % 24;
  marqueur.position.copy(courbe.getPointAt(Math.min(1, cycle / 22)));
  marqueur.position.y = 24 + Math.sin(temps * 3) * 1.5;
  marqueur.quaternion.copy(camera.quaternion);
  // Un repère plus compact dans les lacets laisse les liens de phase dégagés.
  const echelle = 0.68 + 0.3 * Math.max(0, Math.min(1, marqueur.position.z / 120));
  marqueur.scale.setScalar(echelle * Math.min(1, cycle * 3, (24 - cycle) * 3));
}
