/** Pilotage commun des cinq temps, de la matrice SVG et de la scène en relief. */

import { gsap } from '../../vendor/gsap/index.js';
import { PARCOURS_ADAPTE as parcours } from '../../donnees/page-modularisation.js?v=9.36';
import { pictogrammeSvg } from '../vues/pictogrammes.js?v=9.36';
import { monterScene3D } from './scene-3d.js?v=9.36';
import { construireParcours, actualiserParcours } from './parcours-3d.js?v=9.36';

const etats = new Map(parcours.etats.map(etat => [etat.id, etat]));
const dernier = parcours.scenario.length - 1;

/**
 * @param {ParentNode} racine Zone où la section a déjà été montée.
 * @returns {Function} Désinstallation des commandes et du rendu.
 */
export function initialiserAnimationParcours(racine = document) {
  const section = racine.querySelector('[data-parcours-scene]');
  if (!section) return () => {};
  const ecouteurs = new AbortController();
  const { signal } = ecouteurs;
  const trouver = selecteur => section.querySelector(selecteur);
  const tous = selecteur => [...section.querySelectorAll(selecteur)];
  const action = nom => trouver(`[data-parcours-action="${nom}"]`);
  const boutons = tous('[data-explorer]');
  const cellules = tous('[data-parcours-module]');
  const couches = trouver('#couches-module');
  const lecture = action('lecture');
  const choix = { temps: 0, apprenant: null, module: null };
  let minuterie;
  let enLecture = false;
  let visible = false;
  let epingle = null;
  let scene;

  function explorer(index) {
    choix.module = index;
    couches.hidden = index === null;
    couches.classList.toggle('a-gauche', index >= boutons.length / 2);
    couches.style.setProperty('--centre', `${18.75 + index * 12.5}%`);
    boutons.forEach((bouton, i) => {
      bouton.setAttribute('aria-expanded', String(i === index));
      if (i === index) bouton.setAttribute('aria-describedby', couches.id);
      else bouton.removeAttribute('aria-describedby');
    });
    cellules.forEach(el => el.classList.toggle('est-explore', Number(el.dataset.module) === index));
    scene?.demanderRendu();
  }

  function choisir(index) {
    choix.apprenant = choix.apprenant === index ? null : index;
    tous('[data-choisir]').forEach((bouton, i) => {
      bouton.setAttribute('aria-pressed', String(i === choix.apprenant));
    });
    tous('[data-itineraire], [data-parcours-ligne]').forEach(el => {
      el.classList.toggle('est-choisi', Number(el.dataset.itineraire ?? el.dataset.parcoursLigne) === choix.apprenant);
    });
    scene?.demanderRendu();
  }

  function actualiserMatrice(temps) {
    const changements = [];
    for (const el of cellules) {
      const id = temps.lignes[el.dataset.apprenant][el.dataset.module];
      if (id === el.dataset.etat) continue;
      const etat = etats.get(id);
      el.dataset.etat = id;
      el.querySelector('[data-module-picto]').innerHTML = pictogrammeSvg(etat.picto, { taille: 18 });
      el.querySelector('[data-module-etat]').textContent = etat.libelle;
      changements.push(el);
    }
    const reduit = document.documentElement.classList.contains('animations-reduites')
      || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (changements.length && !reduit && !section.classList.contains('avec-relief')) {
      gsap.fromTo(changements, { scale: 0.94 }, { scale: 1, duration: 0.32, overwrite: true });
    }
  }

  function afficher(index) {
    choix.temps = index;
    const temps = parcours.scenario[index];
    section.dataset.etapeActive = index;
    section.classList.toggle('parcours-reseau-actif', temps.reseau);
    section.classList.toggle('parcours-cert-active', temps.certification);
    section.classList.toggle('parcours-propose', temps.propose);
    trouver('.parcours-badge-initial').hidden = index !== 0;
    trouver('[data-parcours-indicateur]').textContent = `Temps ${index + 1} sur ${dernier + 1}`;
    trouver('[data-phrase]').textContent = parcours.temps[index];
    trouver('[data-garde-fou]').hidden = !temps.propose;
    trouver('.parcours-bilan').hidden = index !== dernier;
    action('precedent').disabled = index === 0;
    action('suivant').disabled = index === dernier;
    tous('[data-parcours-aller]').forEach((bouton, i) => {
      bouton.setAttribute('aria-current', i === index ? 'step' : 'false');
    });
    tous('[data-parcours-temps]').forEach((el, i) => el.classList.toggle('est-actif', i === index));
    boutons.forEach(bouton => { bouton.disabled = !temps.reseau; });
    actualiserMatrice(temps);
    epingle = null;
    explorer(null);
    if (index === dernier) reglerLecture(false);
  }

  // Un temps de lecture complet est rendu au lecteur après toute interruption.
  function programmer() {
    clearTimeout(minuterie);
    if (enLecture && visible && !document.hidden) {
      minuterie = setTimeout(() => {
        afficher(choix.temps + 1);
        programmer();
      }, 8500);
    }
  }

  function reglerLecture(active) {
    enLecture = active;
    const texte = active ? "Mettre en pause l'animation" : "Lancer l'animation";
    lecture.setAttribute('aria-pressed', String(active));
    lecture.innerHTML = pictogrammeSvg(active ? 'pause' : 'lecture', { taille: 17 });
    lecture.append(texte);
    programmer();
  }

  function aller(index) {
    reglerLecture(false);
    afficher(index);
  }

  lecture.addEventListener('click', () => {
    if (choix.temps === dernier) afficher(0);
    reglerLecture(!enLecture);
  }, { signal });
  action('precedent').addEventListener('click', () => aller(choix.temps - 1), { signal });
  action('suivant').addEventListener('click', () => aller(choix.temps + 1), { signal });
  action('passer').addEventListener('click', () => aller(dernier), { signal });
  tous('[data-parcours-aller]').forEach((bouton, i) => {
    bouton.addEventListener('click', () => aller(i), { signal });
  });
  tous('[data-choisir]').forEach((bouton, i) => {
    bouton.addEventListener('click', () => choisir(i), { signal });
  });

  boutons.forEach((bouton, i) => {
    bouton.addEventListener('pointerenter', e => {
      if (!bouton.disabled && e.pointerType === 'mouse') explorer(i);
    }, { signal });
    bouton.addEventListener('pointerleave', () => explorer(epingle), { signal });
    bouton.addEventListener('focus', () => explorer(i), { signal });
    bouton.addEventListener('blur', () => { epingle = null; explorer(null); }, { signal });
    bouton.addEventListener('click', () => {
      epingle = epingle === i ? null : i;
      explorer(epingle);
    }, { signal });
  });
  section.addEventListener('keydown', e => {
    if (e.key === 'Escape') { epingle = null; explorer(null); }
  }, { signal });

  const intersection = new IntersectionObserver(entrees => {
    visible = entrees.at(-1).isIntersecting;
    programmer();
  });
  intersection.observe(section);
  document.addEventListener('visibilitychange', programmer, { signal });
  aller(0);
  scene = monterScene3D(trouver('.parcours-relief'), {
    boutonPause: false,
    construire: (T, graphe, couche) => construireParcours(T, graphe, couche, choix),
    actualiser: actualiserParcours,
    basculer: active => section.classList.toggle('avec-relief', active)
  });

  return () => {
    ecouteurs.abort();
    clearTimeout(minuterie);
    intersection.disconnect();
    scene.arreter();
    gsap.killTweensOf(cellules);
  };
}
