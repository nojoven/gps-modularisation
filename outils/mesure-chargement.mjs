/**
 * Mesure locale des huit pages avec Chrome et CDP, sans paquet supplémentaire.
 * Node 22+ : démarrer outils/serveur.mjs puis lancer node outils/mesure-chargement.mjs.
 * PORT désigne le serveur local, CHROME le binaire, sinon chromium.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as patienter } from 'node:timers/promises';

const origine = 'http://127.0.0.1:' + (process.env.PORT || 8080);
const pages = (await readdir('.')).filter(nom => nom.endsWith('.html')).sort();

// CDP par tubes locaux. Pas de port de débogage ni de profil partagé.
function protocole(chrome) {
  let numero = 0;
  let tampon = '';
  const attentes = new Map();
  for (const tube of chrome.stdio.slice(3)) tube.on('error', erreur => {
    for (const attente of attentes.values()) attente.reject(erreur);
  });
  chrome.stdio[4].setEncoding('utf8').on('data', fragment => {
    const messages = (tampon + fragment).split('\0');
    tampon = messages.pop();
    for (const texte of messages) {
      const { id, result, error } = JSON.parse(texte);
      const attente = attentes.get(id);
      if (!attente) continue;
      attentes.delete(id);
      if (error) attente.reject(new Error(error.message));
      else attente.resolve(result);
    }
  });
  chrome.once('exit', () => {
    for (const attente of attentes.values()) attente.reject(new Error('Chrome arrêté'));
  });
  return (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++numero;
    attentes.set(id, { resolve, reject });
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}

// S'exécute dans le navigateur, avant les scripts du site. Observer aussi le
// contenu ajouté tardivement et repartir à zéro si la cible sort de l'écran.
function instrumenter() {
  performance.setResourceTimingBufferSize(2000);
  let lcp = 0;
  new PerformanceObserver(liste => {
    lcp = liste.getEntries().at(-1).startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  const invisibles = new Set();
  const delais = new WeakMap();
  const observateur = new IntersectionObserver(entrees => {
    for (const entree of entrees) {
      const cible = entree.target;
      clearTimeout(delais.get(cible));
      if (!entree.isIntersecting) continue;
      delais.set(cible, setTimeout(() => {
        const boite = cible.getBoundingClientRect();
        if (boite.height <= 20 || boite.bottom <= 0 || boite.top >= innerHeight) return;
        const style = getComputedStyle(cible);
        if (style.opacity === '0' && style.visibility === 'visible') invisibles.add(cible);
      }, 1000));
    }
  });
  new MutationObserver(liste => {
    for (const mutation of liste) {
      for (const noeud of mutation.addedNodes) {
        if (noeud.nodeType !== 1) continue;
        observateur.observe(noeud);
        noeud.querySelectorAll('*').forEach(element => observateur.observe(element));
      }
    }
  }).observe(document, { subtree: true, childList: true });
  window.bilanChargement = () => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const ressources = [navigation, ...performance.getEntriesByType('resource')];
    return {
      requetes: ressources.length,
      js: ressources.filter(r => new URL(r.name).pathname.endsWith('.js')).length,
      ko: Math.round(ressources.reduce((somme, r) => somme + r.transferSize, 0) / 1000),
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      lcp, fin: navigation.loadEventEnd,
      invisibles: Array.from(invisibles, e => e.id || e.getAttribute('class') || e.localName)
    };
  };
}

async function mesurer(nom) {
  const profil = await mkdtemp(join(tmpdir(), 'gps-mesure-'));
  const chrome = spawn(process.env.CHROME || 'chromium', [
    '--headless', '--remote-debugging-pipe', '--no-first-run', '--disable-background-networking',
    '--user-data-dir=' + profil, 'about:blank'
  ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const envoyer = protocole(chrome);
  const arret = once(chrome, 'exit');
  const limite = setTimeout(() => chrome.kill(), 120000);
  try {
    const { targetId } = await envoyer('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await envoyer('Target.attachToTarget', { targetId, flatten: true });
    const commande = (methode, params) => envoyer(methode, params, sessionId);
    const lire = async expression => {
      const { result, exceptionDetails } = await commande('Runtime.evaluate', {
        expression, returnByValue: true, awaitPromise: true
      });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
      return result.value;
    };
    await commande('Page.enable');
    await commande('Emulation.setDeviceMetricsOverride', {
      width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
    });
    await commande('Network.enable');
    await commande('Network.setCacheDisabled', { cacheDisabled: true });
    await commande('Network.emulateNetworkConditions', {
      offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 200000
    });
    await commande('Page.addScriptToEvaluateOnNewDocument', { source: '(' + instrumenter + ')()' });
    const navigation = await commande('Page.navigate', { url: origine + '/' + nom });
    if (navigation.errorText) throw new Error(navigation.errorText);
    while (!await lire("window.bilanChargement?.().fin")) await patienter(100);
    // Figer les mesures réseau et de peinture avant le premier défilement.
    await patienter(1100);
    const bilan = await lire('bilanChargement()');
    if (!bilan.fcp || !bilan.lcp) throw new Error('Peintures manquantes sur ' + nom);
    while (await lire('scrollY + innerHeight < document.documentElement.scrollHeight - 1')) {
      await lire("scrollBy({top: 720, behavior: 'instant'})");
      await patienter(1100);
    }
    const { invisibles } = await lire('bilanChargement()');
    const secondes = t => (t / 1000).toFixed(2).replace('.', ',');
    const { requetes, js, ko, fcp, lcp, fin } = bilan;
    console.log('| ' + [nom, requetes, js, ko, ...[fcp, lcp, fin].map(secondes), invisibles.length].join(' | ') + ' |');
    if (invisibles.length) console.error(nom, invisibles);
  } finally {
    clearTimeout(limite);
    chrome.kill();
    await arret;
    await rm(profil, { recursive: true, force: true, maxRetries: 3 });
  }
}

console.log('| Page | Requêtes | JS | Ko | FCP (s) | LCP (s) | Fin (s) | Invisibles |');
console.log('|---|---:|---:|---:|---:|---:|---:|---:|');
// Deux profils indépendants pour recouvrir les temps d'attente au défilement.
for (let i = 0; i < pages.length; i += 2) await Promise.all(pages.slice(i, i + 2).map(mesurer));
