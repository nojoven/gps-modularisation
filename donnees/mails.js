/**
 * ============================================================================
 *  MODÈLES DE MAILS M1 À M9 — KIT DE LANCEMENT INNOP'IA 2
 * ============================================================================
 *  Textes recopiés mot pour mot depuis
 *  `sources/Kit_lancement_modularisation_INNOPIA2_v2.html` (§ 8), sans aucune
 *  reformulation (AGENTS.md § 5).
 */

/** Corps complets des neuf modèles de mails du kit, indexés par identifiant. */
export const CORPS_MAILS = Object.freeze({
  M1: {
    id: 'M1',
    objet: '[Formation] — ouverture en mode modularisé : décision et cadrage',
    paragraphes: [
      'Bonjour [prénom],',
      "Je confirme l'ouverture de [formation] en mode modularisé, pour une première entrée prévue le [date], sur [site(s)]. Tu en assures le pilotage. Tu trouveras ci-joint la fiche de cadrage, avec les feuilles 0 et 1 du tableau de modularisation.",
      "L'équipe projet est la suivante : [nom — rôle], [nom — rôle]… Je leur ai fait part de cette mobilisation et du temps qu'elle représente.",
      "Merci de préparer le dossier MOD et de réunir l'équipe pour le lancement avant le [date].",
      '[signature]'
    ],
    liste: []
  },
  M2: {
    id: 'M2',
    objet: "[Formation] modularisée — réunion de lancement le [date] et accès à l'espace de travail",
    paragraphes: [
      'Bonjour à toutes et à tous,',
      "Vous êtes mobilisés sur la modularisation de [formation], dont la mise en exploitation dans INNOP'IA est visée pour le [date]. Votre rôle dans le process : [rôle — nom], [rôle — nom]…",
      'La réunion de lancement aura lieu le [date], de [heure] à [heure], [lieu ou lien visio]. Elle dure 1 h 30 et fixera les dates de chaque validation.',
      'Votre espace de travail est ouvert : [lien vers le dossier MOD]. Il contient le référentiel, le tableau de modularisation, les prompts ; le calendrier et les tâches de chacun sont dans Planner : [lien]. Merci de vérifier votre accès d\'ici le [date] et de me signaler tout problème.',
      '[signature]'
    ],
    liste: []
  },
  M3: {
    id: 'M3',
    objet: 'Lancement [formation] après-demain — 15 minutes de préparation',
    paragraphes: [
      'Bonjour à toutes et à tous,',
      "Pour que notre réunion de [jour] serve à décider plutôt qu'à découvrir, merci de consacrer un quart d'heure à : parcourir le référentiel ([lien]), ouvrir le tableau de modularisation, et noter vos indisponibilités jusqu'au [date de fin visée].",
      'À [jour],',
      '[signature]'
    ],
    liste: []
  },
  M4: {
    id: 'M4',
    objet: '[Formation] modularisée — relevé de décisions du lancement',
    paragraphes: [
      'Bonjour à toutes et à tous,',
      'Merci pour votre participation. Voici ce que nous avons décidé :'
    ],
    liste: [
      'Rôles confirmés : [liste]',
      'Validation métier (étape 5) : le [date], par [nom]',
      'Validation qualité et conformité (étape 8) : le [date]',
      "Point d'avancement : chaque [jour] à [heure], 30 minutes",
      "Charte d'indexation (codification) : [lien]",
      'Délai de réponse attendu pour toute validation : [n] jours ouvrés'
    ],
    suiteParagraphes: [
      'Première échéance : remise des feuilles 2, 3 et 4 par [nom] le [date]. Le relevé complet est dans Loop : [lien].',
      '[signature]'
    ]
  },
  M5: {
    id: 'M5',
    objet: '[Formation] — recensement des ressources existantes, avant le [date]',
    paragraphes: [
      'Bonjour à toutes et à tous,',
      "L'ingénierie de [formation] est validée. Nous recensons maintenant les ressources pédagogiques existantes et adaptées. Le dossier RESSOURCES est ouvert : [lien]. Il est organisé par bloc de compétences, module et objectif pédagogique, puis par modalité (présentiel ; distanciel capsules et non capsules) et par discipline.",
      "Merci à chaque référent de discipline d'y déposer les contenus correspondants avant le [date], en respectant cette arborescence. Le contrôleur qualité pédagogique les vérifiera ensuite avec la grille de conformité.",
      '[signature]'
    ],
    liste: []
  },
  M6: {
    id: 'M6',
    objet: '[Formation] — commande de production des ressources digitales',
    paragraphes: [
      'Bonjour,',
      'Je vous confie la production des ressources de [formation] identifiées dans le tableau de modularisation (feuilles modules) : [n] capsules et [n] activités non capsules, dont la liste figure ici : [lien].',
      'Publication en bac à sable attendue le [date], publication définitive le [date]. Merci de me confirmer la faisabilité sous [n] jours ouvrés ou de me signaler les arbitrages nécessaires.',
      '[signature]'
    ],
    liste: []
  },
  M7: {
    id: 'M7',
    objet: '[Formation] — ressources à recetter avant le [date]',
    paragraphes: [
      'Bonjour à toutes et à tous,',
      "Les ressources digitales de [formation] sont disponibles en mode brouillon : [lien]. Merci à chaque référent de discipline de les relire, de remplir la feuille 04 de la grille qualité et de laisser ses remarques dans la zone de commentaires, avant le [date]. Les concepteurs ajusteront ensuite les ressources.",
      '[signature]'
    ],
    liste: []
  },
  M8: {
    id: 'M8',
    objet: "[Formation] — ingénierie close, formation prête pour l'import",
    paragraphes: [
      'Bonjour [prénom],',
      "La phase d'ingénierie de [formation] est close et validée. Le tableau de modularisation est à jour dans le dossier MOD : [lien]. Tu peux compléter la feuille 6, importer la formation dans INNOP'IA et saisir le parcours de positionnement [et le parcours d'évaluation, s'il est retenu]. Mise en exploitation visée le [date].",
      '[signature]'
    ],
    liste: []
  },
  M9: {
    id: 'M9',
    objet: "[Formation] est disponible en mode modularisé dans INNOP'IA",
    paragraphes: [
      'Bonjour à toutes et à tous,',
      "[Formation] est en exploitation dans INNOP'IA depuis le [date]. Les parcours de positionnement et de formation sont en ligne, et chaque module renvoie vers ses ressources publiées dans le LMS. Les positionneurs peuvent désormais l'attribuer aux candidats.",
      "Merci à l'équipe projet : [noms].",
      '[signature]'
    ],
    liste: []
  }
});

/**
 * Formate un modèle de mail en texte brut fidèle prêt à être copié dans
 * le presse-papiers.
 *
 * @param {string} idMail Identifiant (`M1` à `M9`).
 * @returns {string} Texte brut complet (objet + corps), ou chaîne vide si inconnu.
 */
export function formaterMailTexteBrut(idMail) {
  const mail = CORPS_MAILS[idMail];
  if (!mail) {
    return '';
  }

  const lignes = [`Objet : ${mail.objet}`, ''];
  for (const p of mail.paragraphes) {
    lignes.push(p, '');
  }
  if (mail.liste && mail.liste.length > 0) {
    for (const item of mail.liste) {
      lignes.push(`- ${item}`);
    }
    lignes.push('');
  }
  if (mail.suiteParagraphes && mail.suiteParagraphes.length > 0) {
    for (const p of mail.suiteParagraphes) {
      lignes.push(p, '');
    }
  }
  return lignes.join('\n').trim();
}
