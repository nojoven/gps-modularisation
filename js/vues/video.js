/**
 * ============================================================================
 *  VUE COMPOSANT VIDÉO RÉUTILISABLE — GPS INNOPIA (AGENTS.md § 9)
 * ============================================================================
 *  Lit uniquement des fichiers MP4 locaux, avec sous-titres VTT locaux
 *  et transcription dépliable. `rendreEncartVideo` présente une vidéo
 *  transversale dans une carte : texte d'appel et mention d'IA, puis lecteur.
 */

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
 * Vérifie le chemin relatif d'un fichier du site, sans protocole ni remontée.
 * @param {string|null|undefined} chemin Chemin de la vidéo, de la piste ou de l'affiche.
 * @returns {boolean} Vrai si le chemin est local.
 */
function estCheminLocal(chemin) {
  return typeof chemin === 'string' &&
    chemin.trim() !== '' &&
    chemin === chemin.trim() &&
    !chemin.startsWith('/') &&
    !chemin.includes('..') &&
    !/[\x00-\x1F\x7F\\:?#]|%2e|%2f|%5c/i.test(chemin);
}

/**
 * Produit le lecteur MP4 local et sa transcription. Une piste déclarée doit
 * être un fichier VTT local. Le navigateur attend la lecture pour charger la vidéo.
 * @param {object|undefined} media Déclaration de la vidéo dans donnees/medias.js.
 * @returns {string} HTML du lecteur ou chaîne vide si la déclaration est invalide.
 */
export function rendreVideo(media) {
  if (!estCheminLocal(media?.src) || !/\.mp4$/i.test(media.src)) return '';
  if (media.type != null && media.type !== 'mp4') return '';
  if (typeof media.transcription !== 'string' || !media.transcription.trim()) return '';

  const { sousTitres, affiche } = media;
  if (sousTitres != null && (!estCheminLocal(sousTitres) || !/\.vtt$/i.test(sousTitres))) {
    return '';
  }
  // Sous-titres proposés sans être imposés : les vidéos portent déjà du texte
  // à l'écran, que des sous-titres affichés d'office recouvriraient.
  const piste = sousTitres
    ? `<track kind="subtitles" srclang="fr" label="Français" src="${echapperHtml(sousTitres)}">`
    : '';
  // Une ligne vide sépare les parties d'une transcription longue.
  const paragraphes = media.transcription
    .split(/\n\s*\n/)
    .map((partie) => partie.trim())
    .filter(Boolean)
    .map((partie) => `<p>${echapperHtml(partie)}</p>`)
    .join('');
  const poster = estCheminLocal(affiche) ? ` poster="${echapperHtml(affiche)}"` : '';

  return `
    <div class="video-bloc">
      <div class="video-cadre-lecteur">
        <video controls preload="none"${poster}>
          <source src="${echapperHtml(media.src)}" type="video/mp4">
          ${piste}
          Votre navigateur ne lit pas cette vidéo. Consultez la transcription ci-dessous.
        </video>
      </div>
      <details class="video-transcription">
        <summary>Afficher la transcription texte</summary>
        ${paragraphes}
      </details>
    </div>
  `;
}

/**
 * Rend une vidéo transversale dans une carte : un court texte d'appel et la
 * mention d'IA à gauche, le lecteur à droite sur grand écran, l'un sous
 * l'autre sur mobile. Rien n'est affiché si la vidéo n'est pas valide.
 * @param {object|undefined} media Déclaration de la vidéo dans donnees/medias.js (avec `id`).
 * @returns {string} HTML de la carte, ou chaîne vide.
 */
export function rendreEncartVideo(media) {
  const lecteur = rendreVideo(media);
  if (!lecteur || !/^[a-z0-9-]+$/.test(media.id ?? '')) return '';
  return `
    <div class="encart-video" id="${media.id}">
      <div class="encart-video-texte">
        <p class="section-surtitre">En vidéo</p>
        <h3 class="encart-video-titre">${echapperHtml(media.titre)}</h3>
        <p>${echapperHtml(media.description)}</p>
        <p class="encart-video-mention">${echapperHtml(media.mention)}</p>
      </div>
      ${lecteur}
    </div>`;
}
