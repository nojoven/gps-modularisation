/** Cycle de vie commun aux scènes Three.js. Le repli reste en place jusqu'au premier rendu. */

import { lireAnimationsReduites } from '../logique/stockage.js?v=9.31';

let arreterSceneActive = null;
const LARGEUR_MIN = 1024;

/**
 * @param {object} criteres Largeur en pixels, préférences du site et du système, disponibilité de WebGL 2.
 * @returns {boolean} Autorisation de télécharger Three.js.
 */
export function autoriser3D({ largeur, animationsReduites, mouvementReduit, webgl }) {
  return largeur >= LARGEUR_MIN && !animationsReduites && !mouvementReduit && webgl;
}

/**
 * Libère une seule fois les ressources partagées avant de fermer le contexte.
 * @param {object} scene Graphe Three.js.
 * @param {object} rendu Moteur WebGL de la scène.
 * @returns {void}
 */
export function libererScene(scene, rendu) {
  const ressources = new Set();
  function ajouterTexture(valeur) {
    if (valeur?.isTexture) ressources.add(valeur);
  }
  ajouterTexture(scene.background);
  ajouterTexture(scene.environment);
  scene.traverse((objet) => {
    const { geometry, material } = objet;
    if (objet.isInstancedMesh) ressources.add(objet);
    if (geometry) ressources.add(geometry);
    for (const matiere of [material].flat()) {
      if (!matiere || ressources.has(matiere)) continue;
      Object.values(matiere).forEach(ajouterTexture);
      Object.values(matiere.uniforms ?? {}).forEach(({ value }) => ajouterTexture(value));
      ressources.add(matiere);
    }
  });
  ressources.forEach((ressource) => ressource.dispose());
  rendu.dispose();
  rendu.forceContextLoss();
}

// Les événements de la page survivent aux changements de préférence, ceux du rendu non.
function observerScene(hote, { construire, actualiser, basculer, boutonPause = true }) {
  const ecouteurs = new AbortController();
  const { signal } = ecouteurs;
  const couche = document.createElement('div');
  couche.className = 'scene-3d';
  const canvas = document.createElement('canvas');
  couche.append(canvas);
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'scene-3d-commande scene-3d-pause';

  let visible = false;
  let pause = false;
  let imageDemandee = true;
  let contexte;
  let rendu;
  let scene;
  let etat;
  let image;
  let precedent;
  let temps = 0;
  let tailleModifiee = true;

  function suspendre() {
    cancelAnimationFrame(image);
    image = undefined;
    precedent = undefined;
  }

  function arreter(evenement) {
    if (signal.aborted) return;
    ecouteurs.abort();
    intersection.disconnect();
    dimensions.disconnect();
    suspendre();
    if (couche.isConnected) {
      couche.remove();
      if (evenement?.type !== 'pagehide') basculer(false);
    }
    if (rendu) libererScene(scene, rendu);
    else contexte?.getExtension('WEBGL_lose_context')?.loseContext();
    etat = scene = rendu = contexte = null;
  }

  function dessiner(maintenant) {
    image = undefined;
    if (signal.aborted || !visible || document.hidden || (pause && !imageDemandee)) return;
    // Limiter la cadence du rendu pour ne pas solliciter le GPU à chaque rafraîchissement.
    if (precedent !== undefined && maintenant - precedent < 1000 / 30 - 1) {
      image = requestAnimationFrame(dessiner);
      return;
    }
    try {
      if (tailleModifiee) {
        rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        rendu.setSize(hote.clientWidth, hote.clientHeight, false);
        tailleModifiee = false;
      }
      temps += (maintenant - (precedent ?? maintenant)) / 1000;
      precedent = maintenant;
      imageDemandee = false;
      // Une scène peut se mettre au repos dès sa dernière image.
      if (actualiser(etat, temps, hote) === false) {
        pause = true;
        afficherCommande();
      }
      rendu.render(scene, etat.camera);
      if (!couche.isConnected) {
        basculer(true);
        hote.append(couche);
      }
      if (pause) suspendre();
      else image = requestAnimationFrame(dessiner);
    } catch (erreur) {
      arreter();
      console.warn('Rendu 3D interrompu', erreur);
    }
  }

  async function synchroniser() {
    if (signal.aborted || !visible || document.hidden || (pause && !imageDemandee)) {
      suspendre();
      return;
    }
    if (!contexte) {
      try {
        contexte = canvas.getContext('webgl2', { alpha: true, antialias: true });
        if (!autoriser3D(criteres(Boolean(contexte)))) return arreter();
        canvas.addEventListener('webglcontextlost', arreter, { signal });
        const THREE = await import('../../vendor/three/three.module.js');
        // La préférence ou la page peut changer pendant le téléchargement.
        if (signal.aborted) return;
        scene = new THREE.Scene();
        rendu = new THREE.WebGLRenderer({ canvas, context: contexte, alpha: true, antialias: true });
        etat = construire(THREE, scene, couche);
        if (boutonPause) couche.append(bouton);
        synchroniser();
      } catch (erreur) {
        arreter();
        console.warn('Scène 3D indisponible', erreur);
      }
    } else if (rendu && image === undefined) {
      image = requestAnimationFrame(dessiner);
    }
  }

  function afficherCommande() {
    if (!boutonPause) return;
    bouton.textContent = pause ? "Lancer l'animation" : "Mettre en pause l'animation";
    bouton.setAttribute('aria-pressed', String(pause));
  }
  afficherCommande();
  bouton.addEventListener('click', () => {
    pause = !pause;
    afficherCommande();
    synchroniser();
  }, { signal });

  const intersection = new IntersectionObserver((entrees) => {
    visible = entrees.at(-1).isIntersecting;
    synchroniser();
  });
  function demanderRendu() {
    imageDemandee = true;
    // Les commandes externes peuvent démarrer une transition finie.
    if (!boutonPause) pause = false;
    synchroniser();
  }

  function redimensionner() {
    tailleModifiee = true;
    imageDemandee = true;
    synchroniser();
  }
  const dimensions = new ResizeObserver(redimensionner);
  window.addEventListener('resize', redimensionner, { signal });
  dimensions.observe(hote);
  intersection.observe(hote);
  document.addEventListener('visibilitychange', synchroniser, { signal });
  return { arreter, demanderRendu };
}

function criteres(webgl) {
  return {
    largeur: window.innerWidth,
    animationsReduites: lireAnimationsReduites() || document.documentElement.classList.contains('animations-reduites'),
    mouvementReduit: matchMedia('(prefers-reduced-motion: reduce)').matches,
    webgl
  };
}

/**
 * Réserve l'unique scène de la page et observe les conditions de démarrage.
 * @param {HTMLElement} hote Conteneur dont le repli fixe les dimensions.
 * @param {object} options construire(THREE, scene, couche) renvoie un état avec caméra,
 * actualiser(etat, secondes, hote) anime la scène et basculer(active) gère le repli.
 * Passer boutonPause à false pour utiliser les commandes de la section.
 * @returns {object} arreter() désinstalle la scène. demanderRendu() la rafraîchit même en pause.
 */
export function monterScene3D(hote, options) {
  arreterSceneActive?.();
  const ecouteurs = new AbortController();
  const { signal } = ecouteurs;
  let controleur;

  function verifier(evenement) {
    // Réserver le contexte WebGL à une zone visible qui respecte déjà les autres critères.
    if (evenement?.detail?.reduites || !autoriser3D(criteres(true))) {
      controleur?.arreter();
      controleur = null;
    } else {
      controleur ??= observerScene(hote, options);
    }
  }
  function quitter(evenement) {
    ecouteurs.abort();
    controleur?.arreter(evenement);
    arreterSceneActive = null;
  }

  arreterSceneActive = quitter;
  matchMedia(`(min-width: ${LARGEUR_MIN}px)`).addEventListener('change', verifier, { signal });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', verifier, { signal });
  window.addEventListener('gps:animations-changees', verifier, { signal });
  window.addEventListener('pagehide', quitter, { signal });
  verifier();
  return { arreter: quitter, demanderRendu: () => controleur?.demanderRendu() };
}
