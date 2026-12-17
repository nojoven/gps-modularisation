/**
 * ============================================================================
 *  VUE COMPOSANT VIDÉO RÉUTILISABLE — GPS INNOPIA (AGENTS.md § 9)
 * ============================================================================
 *  Rend un lecteur MP4 local (avec sous-titres VTT) ou une vidéo intégrée,
 *  accompagné d'une transcription dépliable.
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
 * Vérifie qu'une adresse de média est sûre : `https://` uniquement pour une
 * vidéo intégrée, ou chemin relatif local sans protocole ni remontée `..`
 * pour un fichier local (`.mp4`, `.vtt`, affiche).
 *
 * @param {string|null|undefined} url Adresse à contrôler.
 * @param {boolean} autoriserHttps Autorise `https://` en plus des chemins relatifs.
 * @returns {boolean} `true` si l'adresse est sûre.
 */
function estUrlMediaSure(url, autoriserHttps) {
  if (typeof url !== 'string' || url.trim() === '') {
    return false;
  }
  const propre = url.trim();
  if (/[\x00-\x1F\x7F]/.test(propre)) {
    return false;
  }
  if (autoriserHttps && /^https:\/\/[^\s"'<>]+$/i.test(propre)) {
    return true;
  }
  // Chemin relatif local uniquement (aucun protocole, aucun `//`, aucune remontée `..`)
  return (
    !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(propre) &&
    !propre.startsWith('//') &&
    !propre.includes('..')
  );
}

/**
 * Produit le lecteur et sa transcription si la déclaration contient une source valide.
 * @param {object|undefined} media Déclaration de la vidéo.
 * @returns {string} HTML du lecteur ou chaîne vide.
 */
export function rendreVideo(media) {
  if (!media?.src) return '';

  let lecteurHtml = '';
  if (media.type === 'embed' && estUrlMediaSure(media.src, true)) {
    lecteurHtml = `
      <div class="video-cadre-lecteur">
        <iframe
          src="${echapperHtml(media.src)}"
          title="${echapperHtml(media.titre)}"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation"
          allowfullscreen
        ></iframe>
      </div>
    `;
  } else if (estUrlMediaSure(media.src, false)) {
    const piste =
      media.sousTitres && estUrlMediaSure(media.sousTitres, false)
        ? `<track kind="subtitles" srclang="fr" label="Français" src="${echapperHtml(media.sousTitres)}" default>`
        : '';
    const affiche =
      media.affiche && estUrlMediaSure(media.affiche, false)
        ? ` poster="${echapperHtml(media.affiche)}"`
        : '';
    lecteurHtml = `
      <div class="video-cadre-lecteur">
        <video controls preload="metadata"${affiche}>
          <source src="${echapperHtml(media.src)}" type="video/mp4">
          ${piste}
          Votre navigateur ne lit pas cette vidéo. Consultez la transcription ci-dessous.
        </video>
      </div>
    `;
  } else {
    return '';
  }

  return `
    <div class="video-bloc">
      ${lecteurHtml}
      <details class="video-transcription">
        <summary>Afficher la transcription texte</summary>
        <p>${echapperHtml(media.transcription)}</p>
      </details>
    </div>
  `;
}
