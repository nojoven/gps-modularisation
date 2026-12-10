/**
 * Petit serveur local, sans dépendance, pour prévisualiser le site.
 *
 * Pourquoi : ouvrir index.html par double-clic (adresse file://) bloque
 * les modules JavaScript et donne une page blanche. Ce serveur sert les
 * fichiers comme le fera GitHub Pages.
 *
 * Lancement :  node outils/serveur.mjs      puis ouvrir http://localhost:8080
 * Arrêt     :  Ctrl + C dans le terminal
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const RACINE = resolve(".");
const PORT = Number(process.env.PORT) || 8080;

// Types de fichiers servis : sans eux, le navigateur refuse les modules.
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".woff2": "font/woff2"
};

createServer(async (requete, reponse) => {
  try {
    // On décode l'adresse puis on interdit de sortir du dossier du site.
    const chemin = decodeURIComponent(new URL(requete.url, "http://x").pathname);
    let fichier = normalize(join(RACINE, chemin));
    if (!fichier.startsWith(RACINE)) throw new Error("accès refusé");
    if ((await stat(fichier)).isDirectory()) fichier = join(fichier, "index.html");

    const contenu = await readFile(fichier);
    reponse.writeHead(200, { "Content-Type": TYPES[extname(fichier).toLowerCase()] || "application/octet-stream" });
    reponse.end(contenu);
  } catch {
    reponse.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    reponse.end("Page introuvable");
  }
}).listen(PORT, () => console.log(`Site visible sur http://localhost:${PORT}`));
