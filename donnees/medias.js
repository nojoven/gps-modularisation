/**
 * ============================================================================
 *  DÉCLARATION CENTRALISÉE DES MÉDIAS (VIDÉOS ET IMAGES) — INNOPIA
 * ============================================================================
 *  Source unique des vidéos et images du site (AGENTS.md § 9).
 *  Pour publier une vidéo ultérieurement, il suffit de renseigner `src`
 *  (fichier `.mp4` local < 50 Mo) et `sousTitres`
 *  (`.vtt`), ainsi que `transcription`. La section reste masquée tant que `src` vaut `null`.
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
      "Cette vidéo montrera la clôture de l'ingénierie, l'import dans l'application, la vérification de la codification unique et la mise en exploitation.",
    src: null,
    type: 'mp4',
    sousTitres: null,
    affiche: null,
    transcription:
      'Transcription disponible dès la mise en ligne de la vidéo explicative de la phase Intégrer (étapes 18 à 20).'
  }
});

/**
 * Vidéo transversale sur les six postes de contrôle, placée sur la page Cadrer
 * sous l'alerte trafic. Contenu vérifié le 21/12/2026 contre l'Excel PROCESS
 * et le kit ; « Excel » et « Moodle » confirmés par le responsable du site
 * sur les fichiers et l'outil réels. Transcription : un paragraphe par partie, séparés par une
 * ligne vide.
 */
export const VIDEO_POSTES_DE_CONTROLE = Object.freeze({
  id: 'video-postes-de-controle',
  titre: 'Les postes de contrôle',
  description:
    'Qui valide à chacun des six postes de contrôle, comment on y répond, et pourquoi une réponse qui tarde retient toute la suite.',
  mention: "Vidéo réalisée avec des outils d'IA générative, puis vérifiée contre les documents du processus.",
  src: 'medias/videos/postes-de-controle.mp4',
  type: 'mp4',
  sousTitres: 'medias/videos/postes-de-controle.vtt',
  affiche: 'medias/videos/postes-de-controle-affiche.webp',
  transcription: [
    "Bonjour. Cette vidéo présente les postes de contrôle du processus de modularisation INNOPIA. Prenez votre temps : vous pouvez la mettre en pause, revenir en arrière pour réécouter un passage, ou activer les sous-titres.",
    "Pour s'y retrouver, imaginons le processus comme un itinéraire sur un GPS. Le trajet traverse cinq régions : Cadrer, Concevoir, Identifier, Produire et Intégrer. Il compte vingt étapes, comme autant de points de passage. Tout au long du trajet, le travail circule de main en main, comme un carnet de route. Et six de ces étapes sont des postes de contrôle. On ne les contourne jamais : on les franchit quand la validation est donnée.",
    "À chaque poste de contrôle, une seule personne valide : celle qui tient le rôle que le processus désigne. Avant le départ, chaque rôle a été confié à une personne qui l'a accepté. Voici qui valide. À l'étape 5, la validation métier, c'est l'expert métier. À l'étape 8, la validation qualité et conformité, c'est le pilote de programme. À l'étape 11, la validation des ressources existantes, c'est le contrôleur qualité pédagogique. À l'étape 15, la relecture des ressources numériques, c'est l'équipe pédagogique. À l'étape 18, la clôture de l'ingénierie, puis à l'étape 20, la validation de l'import, c'est de nouveau le pilote de programme. Chacun de ces regards compte, et chacun intervient à son moment.",
    "Que signifie valider ? Valider, c'est répondre par écrit. Il existe trois réponses possibles. Validé. Validé avec réserves : dans ce cas, les réserves sont listées. Ou refusé : le motif et le délai de reprise sont alors écrits. Ces trois réponses valent à chaque poste, sauf à la clôture de l'ingénierie, à l'étape 18 : le pilote de programme y valide la fin de la phase d'ingénierie. Une réponse écrite laisse une trace claire, la même pour tout le monde.",
    "Mettons-nous en route. Premier poste : l'étape 5, la validation métier, dans la région Concevoir. Si vous êtes l'expert métier, ce poste est le vôtre. L'ingénieur modularisation vous remet le carnet de route : le tableau de modularisation, un classeur Excel qui organise la formation en blocs et en modules. Dans ce classeur, une feuille, c'est un onglet. Vous vérifiez, dans les feuilles qu'il vient de remplir, la pertinence technique du découpage, des compétences et de l'ordre des modules. Vous répondez par écrit. Puis vous passez la main à l'équipe pédagogique.",
    "Deuxième poste : l'étape 8, la validation qualité et conformité, toujours dans la région Concevoir. Si vous êtes le pilote de programme, c'est à vous. L'ingénieur modularisation vous remet tout le tableau de modularisation. Vous vérifiez que l'ensemble est complet, cohérent et pertinent, sur toutes les feuilles, sauf la feuille 6, qui servira à l'import dans l'espace INNOPIA. Vous répondez par écrit. Puis vous passez la main à l'ingénieur modularisation et à l'équipe pédagogique.",
    "On change de région : nous voici dans Identifier, à l'étape 11, la validation des ressources existantes. Si vous êtes le contrôleur qualité pédagogique, ce poste est le vôtre. L'équipe pédagogique vous remet les ressources qui existent déjà. Vous examinez chacune avec la grille de conformité, un onglet du tableau de modularisation : soit elle est conforme, soit elle est rejetée, avec un motif écrit. Vous répondez par écrit. Puis vous passez la main au pilote de programme.",
    "Région Produire, c'est l'étape 15 : la relecture et le test des ressources numériques. Si vous faites partie de l'équipe pédagogique, comme référent de votre discipline, ce poste est le vôtre. Le gestionnaire LMS, qui gère l'application LMS, notre Moodle d'INNOPIA, met à votre disposition les nouvelles ressources numériques, encore à l'état de brouillon. Vous vérifiez qu'elles sont pertinentes sur le plan pédagogique, vous remplissez l'onglet 04 de la grille de qualité, un fichier Excel, et vous laissez vos commentaires dans le LMS. Vous répondez par écrit. Puis vous passez la main au concepteur numérique, qui ajustera les ressources.",
    "Dernière région : Intégrer. Étape 18 : la clôture de l'ingénierie. Les ressources ont définitivement été publiées. Si vous êtes le pilote de programme, vous validez la fin de la phase d'ingénierie. Vous l'écrivez à l'administrateur pédagogique INNOPIA, et vous lui passez la main.",
    "Étape 20 : la validation de l'import, le dernier poste avant l'arrivée. Si vous êtes le pilote de programme, l'administrateur pédagogique INNOPIA vous remet la formation, importée dans l'espace INNOPIA. Vous vérifiez trois choses : que tout s'affiche correctement, que chaque élément porte le même code dans le tableau de modularisation, dans sa feuille 6 qui sert à l'import, et dans le LMS, et que chaque ligne mène à une ressource publiée. Vous répondez par écrit. Vous informez l'ensemble du consortium de la mise en exploitation, et vous passez la main au commanditaire, qui avait décidé d'ouvrir la formation. C'est l'arrivée : la formation est en exploitation.",
    "Et si la réponse ne vient pas ? Le silence ne vaut pas validation. Sur le GPS, le trajet reste en attente. Prenons la validation métier, à l'étape 5 : si l'expert métier n'a pas encore répondu, le pilote de programme le relance. Ce n'est pas un reproche : c'est la règle, la même pour tous. Car les étapes se suivent. Quand une réponse tarde à un poste, toutes les étapes suivantes attendent : c'est l'alerte trafic, qui s'étend sur la suite de l'itinéraire. Celui qui doit répondre ne le voit pas toujours. Pourtant, sa réponse écrite permet à tous les autres d'avancer.",
    "Deux risques sont bien connus. Le premier : une validation métier qui arrive tard, ou qui est faite trop vite. Le second : une production lancée avant la validation qualité et conformité de l'étape 8, alors que les modules peuvent encore changer. Pour les éviter, deux gestes simples. Dès la réunion de lancement, les dates des validations sont posées dans les agendas des valideurs. Et à chaque poste, on répond par écrit.",
    "Vous connaissez maintenant les six postes de contrôle, qui valide à chacun, et comment on y répond. Une seule question reste à vous poser : quelle validation attend votre réponse ?"
  ].join('\n\n')
});

/**
 * Vidéo transversale « La modularisation : une route, neuf rôles », placée sur
 * la page La modularisation, à la fin de « Votre mission », juste avant les
 * cinq phases. Texte vérifié le 21/12/2026 contre l'Excel PROCESS, le logigramme
 * et la présentation de référence. Transcription tirée mot pour mot des
 * sous-titres : un paragraphe par partie, séparés par une ligne vide.
 */
export const VIDEO_MODULARISATION = Object.freeze({
  id: 'video-modularisation',
  titre: 'La modularisation : une route, neuf rôles',
  description: "Ce que l'on construit, la route des cinq phases, ses six postes de contrôle et les neuf rôles qui se passent le travail.",
  mention: "Vidéo réalisée avec des outils d'IA générative, puis vérifiée contre les documents du processus.",
  src: 'medias/videos/modularisation.mp4',
  type: 'mp4',
  sousTitres: 'medias/videos/modularisation.vtt',
  affiche: 'medias/videos/modularisation-affiche.webp',
  transcription: [
    "Bonjour. Cette vidéo explique la modularisation des formations dans le cadre d'INNOPIA, et la place que vous y tenez. Prenez votre temps : vous pouvez la mettre en pause, revenir en arrière ou activer les sous-titres.",
    "Modulariser une formation, c'est l'organiser en blocs, puis en modules, dans le respect du référentiel de certification. Chaque module a ses compétences, ses objectifs, son positionnement et son évaluation. Au lieu d'un parcours identique pour tous, on peut alors proposer plusieurs combinaisons de modules, qui mènent à la même certification.",
    "Pour modulariser une formation, on suit toujours le même chemin. Imaginons-le comme un itinéraire sur un GPS : vingt étapes, réparties en cinq régions.",
    "Première région, Cadrer : on décide d'ouvrir la formation modularisée, puis on prépare et on lance les travaux.",
    "Deuxième région, Concevoir : on réalise l'ingénierie de modularisation, puis l'ingénierie pédagogique.",
    "Troisième région, Identifier : on recense les ressources pédagogiques qui existent déjà, puis on commande la production des ressources numériques.",
    "Quatrième région, Produire : on conçoit ces ressources, on les relit, on les ajuste, puis on les publie.",
    "Cinquième et dernière région, Intégrer : on clôt l'ingénierie, puis la formation est importée et vérifiée dans l'espace INNOPIA.",
    "Au bout du trajet, la formation est mise en exploitation. En chemin, six étapes sont marquées d'un losange : ce sont les postes de contrôle. On ne les franchit qu'une fois la validation donnée.",
    "Sur cette route, neuf rôles se partagent le travail. Les voici, dans l'ordre où ils entrent en jeu. Le commanditaire. Le pilote de programme. L'ingénieur modularisation. L'expert métier. L'équipe pédagogique. Le contrôleur qualité pédagogique. Le concepteur numérique. Le gestionnaire LMS. Et l'administrateur pédagogique INNOPIA.",
    "Chaque étape est confiée à un rôle. D'une étape à l'autre, le travail passe de main en main, comme un carnet de route. Un responsable de filière, par exemple, peut tenir le rôle d'expert métier : c'est alors lui qui donne la validation métier, à l'étape 5.",
    "Personne ne porte seul ce chemin : chacun tient son rôle, à son moment. À vous, maintenant. Repérez votre rôle sur la route."
  ].join('\n\n')
});
