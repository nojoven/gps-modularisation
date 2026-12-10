/**
 * ============================================================================
 *  DÉCLARATION CENTRALISÉE DES MÉDIAS (VIDÉOS ET IMAGES) — INNOPIA
 * ============================================================================
 *  Source unique des vidéos et images du site (AGENTS.md § 9).
 *  Pour publier une vidéo ultérieurement, il suffit de renseigner `src`
 *  (fichier `.mp4` local < 50 Mo ou adresse d'intégration) et `sousTitres`
 *  (`.vtt`), ainsi que `transcription`. Tant que `src` vaut `null`, le
 *  composant `js/vues/video.js` affiche l'emplacement « bientôt disponible ».
 */

/** Vidéos explicatives déclarées par page / phase. */
export const VIDEOS = Object.freeze({
  cadrer: {
    id: 'video-cadrer',
    titre: 'Vidéo explicative — Phase 1 : Cadrer',
    description:
      "Cette vidéo montrera comment la décision d'ouverture, la fiche de cadrage, le dossier MOD dans Teams, le plan Planner et la réunion de lancement installent les bases d'un chantier de modularisation.",
    src: null,
    type: 'mp4',
    sousTitres: null,
    affiche: null,
    transcription:
      "Transcription disponible dès la mise en ligne de la vidéo explicative de la phase Cadrer (étapes 1 à 3 : décision d'ouverture, préparation des travaux et lancement)."
  },
  concevoir: {
    id: 'video-concevoir',
    titre: 'Vidéo explicative — Phase 2 : Concevoir',
    description:
      "Cette vidéo montrera le passage du référentiel au tableau de modularisation (feuilles 2 à 4, feuilles modules, POSI et EVAL) et les deux premières validations.",
    src: null,
    type: 'mp4',
    sousTitres: null,
    affiche: null,
    transcription:
      'Transcription disponible dès la mise en ligne de la vidéo explicative de la phase Concevoir (étapes 4 à 8).'
  },
  identifier: {
    id: 'video-identifier',
    titre: 'Vidéo explicative — Phase 3 : Identifier',
    description:
      "Cette vidéo montrera l'organisation du dossier RESSOURCES, le recensement des contenus existants, leur validation qualité et la commande de production digitale.",
    src: null,
    type: 'mp4',
    sousTitres: null,
    affiche: null,
    transcription:
      'Transcription disponible dès la mise en ligne de la vidéo explicative de la phase Identifier (étapes 9 à 12).'
  },
  produire: {
    id: 'video-produire',
    titre: 'Vidéo explicative — Phase 4 : Produire',
    description:
      "Cette vidéo montrera la conception des capsules et activités non capsules, le passage en bac à sable dans le LMS, le recettage, les ajustements et la publication définitive.",
    src: null,
    type: 'mp4',
    sousTitres: null,
    affiche: null,
    transcription:
      'Transcription disponible dès la mise en ligne de la vidéo explicative de la phase Produire (étapes 13 à 17).'
  },
  integrer: {
    id: 'video-integrer',
    titre: 'Vidéo explicative — Phase 5 : Intégrer',
    description:
      "Cette vidéo montrera la clôture de l'ingénierie, l'import dans l'application, la vérification de la codification unique et la mise en exploitation, puis le cycle de mise à jour.",
    src: null,
    type: 'mp4',
    sousTitres: null,
    affiche: null,
    transcription:
      'Transcription disponible dès la mise en ligne de la vidéo explicative de la phase Intégrer (étapes 18 à 20 et mise à jour 21 à 24).'
  }
});
