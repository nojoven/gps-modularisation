/** Formation démontable, trois itinéraires et une destination sur un axe de progression commun. */

import { PARCOURS_ADAPTE as parcours } from '../../donnees/page-modularisation.js?v=9.35';

const DEPART = -535;
const ARRIVEE = 535;
const centre = i => (i - 2.5) * 150;
const borner = x => Math.max(0, Math.min(1, x));
const adoucir = x => 0.5 - Math.cos(Math.PI * borner(x)) / 2;

/**
 * Décrit la scène sans WebGL. Seul le positionnement détermine les ponts, même après validation.
 * @param {number} temps Indice de 0 à 4.
 * @returns {object} Modules communs, arrivée et trois itinéraires synchronisés.
 */
export function modeleParcours(temps) {
  const etape = parcours.scenario[temps];
  const modules = parcours.modules.map((code, i) => ({ code, x: centre(i), bloc: i < 3 ? 1 : 2 }));
  const arrivee = { nom: 'Certification', x: ARRIVEE };
  const itineraires = parcours.apprenants.map((nom, i) => ({
    nom, voie: i - 1, longueur: arrivee.x - DEPART,
    passages: modules.map(({ code, x }, j) => ({
      code, x, etat: etape.lignes[i][j],
      pont: temps >= 3 && parcours.scenario[2].lignes[i][j] === 'acquis-constate'
    }))
  }));
  return { modules, arrivee, itineraires, pointilles: etape.propose };
}

/**
 * @param {object} trajet Itinéraire du modèle.
 * @param {number} progression Fraction du parcours de 0 à 1.
 * @returns {number[]} Position en relief. La distance apparente est mesurée sur l'axe de la route.
 */
export function positionParcours(trajet, progression) {
  const x = DEPART + trajet.longueur * progression;
  const z = Math.abs(x) === ARRIVEE ? 0 : trajet.voie * 90 * adoucir((ARRIVEE - Math.abs(x)) / 100);
  const passage = trajet.passages.find(p => p.pont && Math.abs(x - p.x) < 70);
  const hauteur = passage ? 36 * adoucir(1 - Math.abs(x - passage.x) / 70) : 0;
  return [x, 6 + hauteur, z];
}

// Dalles biseautées dont l'épaisseur et les chants restent visibles en projection inclinée.
function dalle(T, largeur, profondeur, hauteur, rayon) {
  const forme = new T.Shape();
  const x = largeur / 2 - rayon;
  const z = profondeur / 2 - rayon;
  forme.absarc(x, z, rayon, 0, Math.PI / 2);
  forme.absarc(-x, z, rayon, Math.PI / 2, Math.PI);
  forme.absarc(-x, -z, rayon, Math.PI, 1.5 * Math.PI);
  forme.absarc(x, -z, rayon, 1.5 * Math.PI, 2 * Math.PI);
  return new T.ExtrudeGeometry(forme, {
    depth: hauteur, bevelSize: 1.4, bevelThickness: 1.3, bevelSegments: 2, curveSegments: 5
  }).rotateX(-Math.PI / 2).translate(0, -hauteur, 0);
}

function construireReseau(T, scene, couleur, modele) {
  const matiere = nom => new T.MeshLambertMaterial({ color: couleur(nom) });
  // Le relief et l’éclairage séparent les couches sans introduire une quatrième voie.
  const blanc = matiere('--couleur-surface');
  // Une enveloppe continue, puis deux demi-blocs, masquent les jointures avant la séparation.
  const ensemble = surface => {
    const groupe = new T.Group();
    parcours.couchesModule.forEach((nom, j) => {
      const plaque = new T.Mesh(surface, blanc);
      plaque.name = nom;
      plaque.position.y = -j * 11;
      groupe.add(plaque);
    });
    scene.add(groupe);
    return groupe;
  };
  const monolithe = ensemble(dalle(T, 835, 224, 8, 10));
  const demiBloc = dalle(T, 414, 224, 8, 10);
  const blocs = [ensemble(demiBloc), ensemble(demiBloc)];
  const plaque = dalle(T, 106, 224, 8, 10);
  const modules = modele.modules.map(module => {
    const groupe = ensemble(plaque);
    groupe.userData.module = module;
    return groupe;
  });

  // Les traverses matérialisent le réseau sans ajouter de dépendances orientées.
  const reseau = new T.Group();
  scene.add(reseau);
  const acier = matiere('--couleur-bordure-forte');
  for (const z of [-86, 0, 86]) {
    const traverse = new T.Mesh(new T.BoxGeometry(750, 8, 11), acier);
    traverse.position.set(0, -23, z);
    reseau.add(traverse);
  }
  for (const x of [-225, 225]) {
    const base = new T.Mesh(dalle(T, 436, 250, 7, 18), matiere('--couleur-indigo-survol'));
    base.position.set(x, -47, 0);
    reseau.add(base);
  }
  const route = new T.Mesh(dalle(T, 1120, 232, 15, 25), matiere('--couleur-indigo-survol'));
  route.position.y = -46;
  scene.add(route);
  return { modules, reseau, route, monolithe, blocs };
}

function ajouterBalises(T, scene, couleur, arrivee) {
  const graphite = new T.MeshLambertMaterial({ color: couleur('--couleur-texte-secondaire') });
  const blanc = new T.MeshBasicMaterial({ color: couleur('--couleur-surface') });
  for (const x of [DEPART, arrivee.x]) {
    const borne = new T.Mesh(new T.CylinderGeometry(26, 29, 48, 48), graphite);
    borne.position.set(x, -18, 0);
    const cible = new T.Mesh(new T.TorusGeometry(18, 3, 10, 48), blanc);
    cible.rotation.x = Math.PI / 2;
    cible.position.set(x, 8, 0);
    scene.add(borne, cible);
  }
  const forme = new T.Shape();
  forme.moveTo(0, 0);
  forme.bezierCurveTo(-3, 7, -21, 21, -21, 35);
  forme.absarc(0, 35, 21, Math.PI, 0, true);
  forme.bezierCurveTo(21, 21, 3, 7, 0, 0);
  const repere = new T.Mesh(new T.ExtrudeGeometry(forme, { depth: 6, bevelSize: 2 }),
    new T.MeshPhongMaterial({ color: couleur('--couleur-indigo') }));
  const coeur = new T.Mesh(new T.CircleGeometry(10, 32), blanc);
  coeur.position.set(0, 35, 14);
  repere.add(coeur);
  repere.position.set(arrivee.x, 18, 0);
  repere.rotation.x = -Math.atan2(3, 4);
  scene.add(repere);
}

function construireVoie(T, trajet, pointilles, couleur, i, blanc) {
  const groupe = new T.Group();
  const matiere = new T.MeshBasicMaterial({ color: couleur, transparent: true });
  const axe = new T.Curve();
  axe.getPoint = (t, cible = new T.Vector3()) => cible.set(...positionParcours(trajet, t));
  const tube = new T.TubeGeometry(axe, 320, 4, 8);
  if (pointilles) {
    // Conserver des portions de tube, sans multiplier les objets ni les appels de dessin.
    tube.setIndex(Array.from(tube.index.array).filter((v, j) => Math.floor(j / (8 * 6)) % 5 < 3));
  }
  // Le liseré suit exactement les mêmes portions que le tube. Le dessiner
  // derrière la voie, y compris au croisement d’une couche dépliée.
  const contour = new T.TubeGeometry(axe, 320, 6, 8);
  if (pointilles) contour.setIndex(tube.index);
  const filet = new T.MeshBasicMaterial({ color: blanc, transparent: true, depthWrite: false });
  const lisere = new T.Mesh(contour, filet);
  lisere.renderOrder = 1;
  const trace = new T.Mesh(tube, matiere);
  trace.renderOrder = 2;
  groupe.add(lisere, trace);
  const rayon = [10, 13, 14][i];
  const forme = new T.CylinderGeometry(rayon, rayon, 4, [36, 4, 3][i], 1, false, i === 1 ? Math.PI / 4 : Math.PI);
  forme.scale(1, 1, 1.45);
  const repere = () => {
    const point = new T.Mesh(forme, matiere);
    point.renderOrder = 3;
    groupe.add(point);
    return point;
  };
  const jalons = [];
  for (const { x } of trajet.passages) {
    const point = repere();
    point.position.set(...positionParcours(trajet, (x - DEPART) / trajet.longueur));
    point.position.y += 3;
    jalons.push(point);
  }
  // Une ombre marque au sol les modules survolés sans les éteindre.
  for (const passage of trajet.passages.filter(p => p.pont)) {
    const projection = new T.Mesh(forme,
      new T.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0.2 }));
    projection.position.set(passage.x, 3, trajet.voie * 90);
    groupe.add(projection);
  }
  const mobile = repere();
  mobile.scale.setScalar(1.45);
  return { groupe, matiere, filet, mobile, jalons, trajet };
}

/**
 * @param {object} T Bibliothèque Three.js fournie par le socle.
 * @param {object} scene Graphe à peupler.
 * @param {HTMLElement} couche Conteneur du canevas.
 * @param {object} choix État partagé avec les commandes HTML.
 * @returns {object} Ressources du rendu et état des transitions.
 */
export function construireParcours(T, scene, couche, choix) {
  couche.querySelector('canvas').setAttribute('aria-hidden', 'true');
  const styles = getComputedStyle(document.documentElement);
  const couleur = nom => styles.getPropertyValue(nom).trim();
  const camera = new T.OrthographicCamera(-600, 600, 160, -160, 1, 3000);
  camera.position.set(0, 1200, 1600);
  camera.lookAt(0, 0, 0);
  const soleil = new T.DirectionalLight(couleur('--couleur-surface'), 2.4);
  soleil.position.set(-350, 600, 250);
  scene.add(soleil, new T.AmbientLight(couleur('--couleur-surface'), 1.25));
  const modele = modeleParcours(0);
  const formation = construireReseau(T, scene, couleur, modele);
  ajouterBalises(T, scene, couleur, modele.arrivee);
  // Les temps 1 et 3 ont la même géométrie. Le temps 2 efface ces tracés.
  const voies = [0, 3, 4].map(temps => {
    const plan = modeleParcours(temps);
    return plan.itineraires.map((trajet, i) => {
      const teinte = couleur(['--itineraire-1', '--itineraire-2', '--itineraire-3'][i]);
      const voie = construireVoie(T, trajet, plan.pointilles, teinte, i, couleur('--couleur-surface'));
      scene.add(voie.groupe);
      return voie;
    });
  });
  return { camera, choix, voies, ...formation, ouvertures: parcours.modules.map(() => 0) };
}

function deplier(etat, ecart, duree) {
  const { choix, modules, ouvertures } = etat;
  let anime = false;
  const separation = adoucir(duree / 0.65);
  const division = adoucir((duree - 0.65) / 0.8);
  etat.monolithe.visible = duree === 0;
  etat.blocs.forEach((bloc, i) => {
    bloc.visible = duree > 0 && duree <= 0.65;
    bloc.position.x = (i === 0 ? -1 : 1) * (209 + 25 * separation);
  });
  modules.forEach((groupe, i) => {
    groupe.visible = duree > 0.65;
    const { bloc, x } = groupe.userData.module;
    const positionBloc = (i - 2.5) * 138 + (bloc === 1 ? -27 : 27);
    groupe.scale.x = 1 + 0.27 * (1 - division);
    groupe.position.x = positionBloc + (x - positionBloc) * division;
    const cible = choix.module === i ? 1 : 0;
    ouvertures[i] += Math.sign(cible - ouvertures[i]) * Math.min(ecart * 3, Math.abs(cible - ouvertures[i]));
    if (ouvertures[i] !== cible) anime = true;
    const ouverture = adoucir(ouvertures[i]);
    // Amener le module en avant dans l'axe de la caméra, puis espacer ses quatre couches.
    groupe.children.forEach((plaque, j) => {
      plaque.position.y = -j * 11 + ouverture * (295 + j * 11 + (1.5 - j) * 66);
      plaque.position.z = ouverture * 400;
      plaque.scale.z = 1 - ouverture * 0.78;
      plaque.rotation.y = ouverture * -0.16;
    });
  });
  return anime;
}

/**
 * @param {object} etat Scène et sélection en cours.
 * @param {number} temps Secondes actives depuis le montage.
 * @returns {boolean} Vrai uniquement si la transition demande encore une image.
 */
export function actualiserParcours(etat, temps) {
  const { choix, voies } = etat;
  const ecart = temps - (etat.precedent ?? temps);
  etat.precedent = temps;
  if (etat.index !== choix.temps) {
    etat.index = choix.temps;
    etat.debut = temps;
  }
  const age = temps - etat.debut;
  const division = choix.temps === 0 ? 0 : choix.temps === 1 ? age : 2;
  const anime = deplier(etat, ecart, division);
  etat.route.visible = division < 0.55;
  etat.reseau.visible = division >= 0.55;
  const lot = Math.max(0, choix.temps - 2);
  voies.forEach((ensemble, indice) => ensemble.forEach(({ groupe, matiere, filet, mobile, jalons, trajet }, i) => {
    groupe.visible = indice === lot && (choix.temps !== 1 || age < 0.4);
    if (!groupe.visible) return;
    const actif = choix.apprenant === i;
    const ouvert = choix.module !== null;
    // Les couches en avant-plan ne doivent pas interrompre le trajet.
    matiere.depthTest = filet.depthTest = !ouvert;
    matiere.opacity = filet.opacity = choix.temps === 1 ? 1 - adoucir(age / 0.4) : 1;
    jalons.forEach(point => point.scale.setScalar(actif ? 1.35 : 1));
    mobile.visible = choix.temps === 4 && age < 2.6;
    if (mobile.visible) {
      mobile.position.set(...positionParcours(trajet, adoucir(age / 2.4)));
      mobile.position.y += 9;
    }
  }));
  return anime || (choix.temps === 1 && age < 1.45) || (choix.temps === 4 && age < 2.6);
}
