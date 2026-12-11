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
import { extname, isAbsolute, join, normalize, relative, resolve, sep } from "node:path";

const RACINE = resolve(".");
const HOTE = "127.0.0.1";
const PORT = Number(process.env.PORT) || 8080;

// Fichiers et dossiers internes jamais servis, même en aperçu local.
const INTERDITS_RACINE = new Set([
  "sources",
  "outils",
  "tests",
  "AGENTS.md",
  "CLAUDE.md",
  "JOURNAL.md",
  "NOTEBOOKLM.md",
  "PASSATION.md",
  "PROMPTS.md",
  "README.md",
  "package.json"
]);

// Types de fichiers servis : sans eux, le navigateur refuse les modules.
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".woff2": "font/woff2"
};

/**
 * Vérifie que le chemin résolu reste strictement dans `RACINE` et ne vise
 * aucun fichier caché (`.git`, `.github`, `.gitignore`) ni dossier interne.
 *
 * @param {string} cheminFichier Chemin absolu normalisé.
 * @returns {boolean} `true` si l'accès est autorisé.
 */
function estCheminAutorise(cheminFichier) {
  const rel = relative(RACINE, cheminFichier);
  if (rel === "") return true;
  if (rel.startsWith("..") || isAbsolute(rel)) return false;
  const segments = rel.split(sep);
  if (segments.some((s) => s.startsWith("."))) return false;
  if (INTERDITS_RACINE.has(segments[0])) return false;
  return true;
}

createServer(async (requete, reponse) => {
  try {
    // On décode l'adresse puis on interdit de sortir du dossier du site.
    const chemin = decodeURIComponent(new URL(requete.url, "http://127.0.0.1").pathname);
    let fichier = normalize(join(RACINE, chemin));
    if (!estCheminAutorise(fichier)) throw new Error("accès refusé");
    if ((await stat(fichier)).isDirectory()) fichier = join(fichier, "index.html");
    if (!estCheminAutorise(fichier)) throw new Error("accès refusé");

    const contenu = await readFile(fichier);
    reponse.writeHead(200, {
      "Content-Type": TYPES[extname(fichier).toLowerCase()] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    reponse.end(contenu);
  } catch {
    reponse.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff"
    });
    reponse.end("Page introuvable");
  }
}).listen(PORT, HOTE, () => console.log(`Site visible sur http://localhost:${PORT}`));
