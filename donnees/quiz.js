/**
 * ============================================================================
 *  BANQUE DE QUESTIONS DES QUIZ
 * ============================================================================
 *
 *  Chaque question indique sa source. Aucune réponse n'est inventée : elle
 *  se vérifie dans l'Excel du processus ou dans le kit de lancement.
 *
 *  Champs :
 *  - id          identifiant unique, stable (sert à mémoriser la progression)
 *  - phase       id de phase (voir PHASES) ou "general" pour le quiz final
 *  - question    énoncé, court
 *  - choix       de 2 à 4 propositions
 *  - bonne       index (à partir de 0) de la bonne proposition dans `choix`
 *  - explication texte affiché après la réponse, juste ou fausse : neutre,
 *                sans reproche ni humour (Bastien et Scapin, critère 5.2)
 *  - source      où vérifier la réponse
 *
 *  Le site mélange l'ordre des propositions à l'affichage : l'index `bonne`
 *  se rapporte à l'ordre ci-dessous, pas à l'ordre affiché.
 * ============================================================================
 */

export const QUESTIONS = [
  // --- Vue d'ensemble -------------------------------------------------------
  {
    id: "g-ordre-phases", phase: "general",
    question: "Dans quel ordre se succèdent les cinq phases du processus ?",
    choix: [
      "Cadrer, Concevoir, Identifier, Produire, Intégrer",
      "Concevoir, Cadrer, Produire, Identifier, Intégrer",
      "Cadrer, Identifier, Concevoir, Produire, Intégrer",
      "Identifier, Cadrer, Concevoir, Intégrer, Produire"
    ],
    bonne: 0,
    explication: "On cadre d'abord le projet, on conçoit ensuite l'architecture pédagogique, puis on identifie les ressources existantes avant de produire celles qui manquent, et l'on intègre enfin la formation dans l'espace INNOPIA.",
    source: "Excel, feuille PROCESS, colonne PHASE ; logigramme"
  },
  {
    id: "g-nb-controles", phase: "general",
    question: "Combien de postes de contrôle jalonnent les vingt étapes jusqu'à la mise en exploitation ?",
    choix: ["Trois", "Quatre", "Six", "Huit"],
    bonne: 2,
    explication: "Six postes de contrôle : les étapes 5, 8, 11, 15, 18 et 20. Ce sont les losanges du logigramme.",
    source: "Excel (lignes ombrées) ; logigramme (losanges) ; kit §5"
  },
  {
    id: "g-fin-processus", phase: "general",
    question: "À qui le pilote de programme adresse-t-il le mail de mise en exploitation (étape 20), qui clôt le processus de modularisation ?",
    choix: [
      "Au consortium, avec le commanditaire en copie",
      "Uniquement au gestionnaire LMS",
      "Aux apprenants inscrits",
      "Au certificateur RNCP"
    ],
    bonne: 0,
    explication: "À l'étape 20, après avoir vérifié le rendu et la codification unique, le pilote annonce la mise en exploitation au consortium (copie au commanditaire) via le modèle M9. Le processus de modularisation s'achève alors.",
    source: "Excel, étape 20 ; kit §8, modèle M9"
  },

  // --- Cadrer ---------------------------------------------------------------
  {
    id: "c-decision", phase: "cadrer",
    question: "Qui décide d'ouvrir une formation en mode modularisé ?",
    choix: ["Le commanditaire", "Le pilote de programme", "L'expert métier", "L'ingénieur modularisation"],
    bonne: 0,
    explication: "L'étape 1 revient au commanditaire, en pratique le directeur. Il fixe l'intitulé, les parcours, la date d'ouverture visée et l'équipe projet, puis transmet au pilote de programme.",
    source: "Excel, étape 1 ; kit §5"
  },
  {
    id: "c-condition-lancement", phase: "cadrer",
    question: "À quelle condition la réunion de lancement peut-elle avoir lieu ?",
    choix: [
      "La fiche de cadrage est complète et le dossier MOD est prêt",
      "La date d'ouverture de la formation est annoncée",
      "Les capsules numériques sont commandées",
      "Le référentiel est importé dans l'espace INNOPIA"
    ],
    bonne: 0,
    explication: "Le kit en fait la condition de démarrage de chaque filière : fiche de cadrage complète, dossier MOD prêt, chaque rôle attribué à une personne qui a accepté, et dates des validations 5, 8 et 11 posées dans les agendas.",
    source: "Kit §2, « Conditions de démarrage »"
  },
  {
    id: "c-disponibilites", phase: "cadrer",
    question: "Que la fiche de cadrage demande-t-elle d'indiquer pour chaque membre de l'équipe ?",
    choix: [
      "Son temps libéré, en jours par semaine",
      "Son ancienneté dans l'établissement",
      "Les formations qu'il a déjà suivies",
      "Rien : la disponibilité se règle en cours de route"
    ],
    bonne: 0,
    explication: "La rubrique « Disponibilités » demande le temps libéré par membre, en jours par semaine. Le kit le rappelle : un calendrier sans temps libéré n'engage personne.",
    source: "Kit §2, fiche de cadrage"
  },
  {
    id: "c-planner", phase: "cadrer",
    question: "Où se tient le calendrier du chantier ?",
    choix: ["Dans Planner, et nulle part ailleurs", "Dans un fichier Excel partagé", "Dans Loop", "Dans les mails de l'équipe"],
    bonne: 0,
    explication: "Planner est la seule source de planification : une tâche par étape, avec son porteur, ses dates et ses pièces de référence.",
    source: "Kit §4 (règle 1) et §7"
  },

  // --- Concevoir ------------------------------------------------------------
  {
    id: "co-premier-valideur", phase: "concevoir",
    question: "Qui valide en premier les travaux d'ingénierie de modularisation ?",
    choix: ["L'expert métier", "Le pilote de programme", "Le contrôleur qualité pédagogique", "Le commanditaire"],
    bonne: 0,
    explication: "L'étape 5, première validation, revient à l'expert métier, qui s'assure de la pertinence technique. La validation qualité et conformité réglementaire vient ensuite, à l'étape 8.",
    source: "Excel, étapes 5 et 8"
  },
  {
    id: "co-controle", phase: "concevoir",
    question: "Parmi ces étapes de la phase Concevoir, laquelle est un poste de contrôle ?",
    choix: ["Étape 4 — Ingénierie de modularisation", "Étape 5 — Validation métier", "Étape 6 — Ingénierie pédagogique", "Étape 7 — Finalisation"],
    bonne: 1,
    explication: "La validation métier (étape 5) est un poste de contrôle. La phase Concevoir en compte un second : l'étape 8.",
    source: "Excel (lignes ombrées) ; logigramme"
  },
  {
    id: "co-codification", phase: "concevoir",
    question: "À partir de quelle étape la codification unique des blocs, modules et objectifs s'applique-t-elle ?",
    choix: ["Dès l'étape 4", "À l'étape 13", "À l'étape 19", "À l'étape 20"],
    bonne: 0,
    explication: "Elle s'applique dès l'étape 4 et reste identique dans le tableau, le fichier d'import et le LMS, puisque l'étape 20 la vérifie.",
    source: "Kit §4, règle 4"
  },
  {
    id: "co-ia", phase: "concevoir",
    question: "Que devient la sortie d'un prompt Modularisation ou Ordonnancement ?",
    choix: [
      "Le porteur de l'étape la relit et la corrige, et il en reste responsable",
      "Elle est copiée telle quelle dans le tableau",
      "Elle remplace la validation métier",
      "Elle est envoyée directement au LMS"
    ],
    bonne: 0,
    explication: "L'IA propose, l'humain décide : les sorties des prompts sont relues et corrigées par le porteur de l'étape.",
    source: "Kit §4, règle 6"
  },

  // --- Identifier -----------------------------------------------------------
  {
    id: "i-phase-etape12", phase: "identifier",
    question: "À quelle phase appartient l'étape 12, « Commande de production des ressources pédagogiques digitales » ?",
    choix: ["Identifier", "Produire", "Concevoir", "Intégrer"],
    bonne: 0,
    explication: "Elle clôt la phase Identifier : une fois l'existant recensé et validé, le pilote commande ce qui manque. La production elle-même commence à l'étape 13.",
    source: "Excel, colonne PHASE ; logigramme"
  },
  {
    id: "i-avant-produire", phase: "identifier",
    question: "Que se passe-t-il entre la validation qualité (étape 8) et la conception des ressources digitales (étape 13) ?",
    choix: [
      "On recense et on valide les ressources existantes, puis on commande ce qui manque",
      "On importe la formation dans l'espace INNOPIA",
      "On organise la réunion de lancement",
      "Rien : la production démarre aussitôt"
    ],
    bonne: 0,
    explication: "Les étapes 9 à 12 recensent les ressources existantes, les font valider par le contrôleur qualité pédagogique, puis commandent la production des ressources manquantes.",
    source: "Excel, étapes 9 à 12"
  },
  {
    id: "i-controleur", phase: "identifier",
    question: "Qui vérifie la conformité pédagogique des ressources existantes transmises ?",
    choix: ["Le contrôleur qualité pédagogique", "Le gestionnaire LMS", "Le concepteur numérique", "L'expert métier"],
    bonne: 0,
    explication: "À l'étape 11, troisième validation, le contrôleur qualité pédagogique s'appuie sur la grille de conformité de ressource pédagogique.",
    source: "Excel, étape 11"
  },

  // --- Produire -------------------------------------------------------------
  {
    id: "p-bac-a-sable", phase: "produire",
    question: "Que signifie la publication « en mode bac à sable » de l'étape 14 ?",
    choix: [
      "Les ressources sont mises en brouillon pour que l'équipe pédagogique les recette et les commente",
      "Les ressources sont publiées pour les apprenants",
      "Les ressources sont archivées",
      "Les ressources sont envoyées au certificateur"
    ],
    bonne: 0,
    explication: "Le gestionnaire LMS met les capsules et non capsules à disposition en brouillon, avec une zone de commentaires, et demande le recettage à l'équipe pédagogique.",
    source: "Excel, étape 14"
  },
  {
    id: "p-recettage", phase: "produire",
    question: "Qui relit et recette les ressources digitales produites ?",
    choix: ["L'équipe pédagogique", "Le commanditaire", "L'administrateur pédagogique INNOP'IA", "Le pilote de programme"],
    bonne: 0,
    explication: "À l'étape 15, poste de contrôle, un référent par discipline vérifie la pertinence pédagogique, remplit la feuille 04 de la grille qualité et laisse ses commentaires dans le LMS.",
    source: "Excel, étape 15"
  },

  {
    id: "p-ajustement", phase: "produire",
    question: "Après la relecture et le recettage (étape 15), qui réajuste les capsules et non capsules ?",
    choix: ["Le concepteur numérique", "Le gestionnaire LMS", "L'équipe pédagogique", "Le contrôleur qualité pédagogique"],
    bonne: 0,
    explication: "À l'étape 16, phase 2 de la conception, le concepteur numérique traite chaque commentaire laissé par l'équipe pédagogique, puis passe la main au gestionnaire LMS.",
    source: "Excel, étape 16 ; kit §5"
  },

  // --- Intégrer -------------------------------------------------------------
  {
    id: "in-admin", phase: "integrer",
    question: "Qui administre le parcours dans l'espace INNOPIA ?",
    choix: ["L'administrateur pédagogique INNOP'IA", "Le gestionnaire LMS", "Le concepteur numérique", "L'ingénieur modularisation"],
    bonne: 0,
    explication: "À l'étape 19, l'administrateur pédagogique INNOP'IA complète la feuille 6, l'importe et saisit le parcours de positionnement.",
    source: "Excel, étape 19"
  },
  {
    id: "in-import", phase: "integrer",
    question: "Que vérifie le pilote de programme à l'étape 20 ?",
    choix: [
      "Le rendu des parcours, une codification identique partout, et que chaque ligne importée pointe une ressource publiée",
      "Uniquement que le mail au consortium est parti",
      "Que les apprenants sont inscrits",
      "Que les formateurs ont suivi une formation"
    ],
    bonne: 0,
    explication: "L'étape 20 contrôle le rendu POSI et Formation, la codification unique entre tableau, import et LMS, et le lien de chaque ligne vers une ressource publiée, avant d'annoncer la mise en exploitation.",
    source: "Excel, étape 20 ; kit §5"
  },

  // --- Validations (quiz final) ---------------------------------------------
  {
    id: "g-silence", phase: "general",
    question: "Un valideur ne répond pas dans le délai convenu. Que faut-il en conclure ?",
    choix: [
      "Rien n'est validé : le pilote relance, puis alerte le COPROJ",
      "La validation est acquise par défaut",
      "On passe à l'étape suivante et on régularisera plus tard",
      "L'étape est supprimée"
    ],
    bonne: 0,
    explication: "Le silence ne vaut pas validation. Une validation est écrite : validé, validé avec réserves (réserves listées) ou refusé (motif et délai de reprise).",
    source: "Kit §4, règle 5"
  },
  {
    id: "g-statuts", phase: "general",
    question: "Quelles réponses un valideur peut-il donner ?",
    choix: [
      "Validé, validé avec réserves, refusé",
      "Oui ou non",
      "Validé ou en attente",
      "Une note sur 20"
    ],
    bonne: 0,
    explication: "Trois réponses écrites dans la grille de qualité : validé ; validé avec réserves, qui sont alors listées ; refusé, avec le motif et le délai de reprise.",
    source: "Kit §4, règle 5"
  },
  {
    id: "g-risque-principal", phase: "general",
    question: "Selon le kit, quel est le risque principal au lancement ?",
    choix: [
      "La charge, quand plusieurs filières avancent en parallèle sur les mêmes formateurs et les mêmes concepteurs",
      "Le coût des licences logicielles",
      "Le manque d'intérêt des apprenants",
      "Le format des fichiers"
    ],
    bonne: 0,
    explication: "Le kit l'écrit en tête de son registre des risques : la charge des formateurs et des concepteurs numériques quand plusieurs filières avancent en même temps.",
    source: "Kit §9"
  },
  // --- Mises en situation sur la route --------------------------------------
  {
    id: "s-lancement-sans-dates", phase: "cadrer",
    question: "Mise en situation. La réunion de lancement se termine bien, mais aucune date de validation n'a été posée dans les agendas. Quel risque prenez-vous ?",
    choix: [
      "Reporter le premier retard sur l'expert métier, faute de date pour la validation de l'étape 5",
      "Aucun : les dates se fixeront au fil de l'eau",
      "Devoir refaire la fiche de cadrage",
      "Bloquer l'import dans l'espace INNOPIA"
    ],
    bonne: 0,
    explication: "Le kit cite cet écueil : finir sans dates de validation dans les agendas reporte le premier retard sur l'expert métier. Les dates des validations 5, 8 et 11 font partie des conditions de démarrage.",
    source: "Kit §3 (écueils) et §2 (conditions de démarrage)"
  },
  {
    id: "s-expert-silence", phase: "concevoir",
    question: "Mise en situation. Vous êtes à l'étape 5. Le délai de réponse convenu est dépassé et l'expert métier n'a rien renvoyé. Que fait le pilote de programme ?",
    choix: [
      "Il relance l'expert, puis alerte le COPROJ si rien ne vient",
      "Il considère les feuilles 2 à 4 comme validées",
      "Il transmet directement à l'équipe pédagogique",
      "Il valide lui-même à la place de l'expert"
    ],
    bonne: 0,
    explication: "Le silence ne vaut pas validation : passé le délai convenu, le pilote relance puis alerte le COPROJ. La validation métier reste à l'expert métier.",
    source: "Kit §4, règle 5 ; Excel, étape 5"
  },
  {
    id: "s-production-avant-8", phase: "identifier",
    question: "Mise en situation. Pour gagner du temps, une équipe veut commander des capsules avant la validation qualité de l'étape 8. Que recommande le kit ?",
    choix: [
      "Ne commander que les modules déclarés stables, et tracer la décision en COPROJ",
      "Commander toutes les capsules tout de suite",
      "Supprimer la validation de l'étape 8",
      "Laisser chaque concepteur décider"
    ],
    bonne: 0,
    explication: "Le kit range ce cas parmi les risques : des modules commandés trop tôt risquent d'être modifiés ensuite. Seuls les modules déclarés stables peuvent être commandés, et la décision est tracée en COPROJ.",
    source: "Kit §9, registre des risques"
  },
  {
    id: "s-ressource-non-conforme", phase: "identifier",
    question: "Mise en situation. À l'étape 11, une ressource existante ne passe pas la grille de conformité. Qu'attend-on du contrôleur qualité pédagogique ?",
    choix: [
      "Qu'il la rejette avec un motif écrit",
      "Qu'il la corrige lui-même",
      "Qu'il la publie quand même dans le LMS",
      "Qu'il la supprime sans le signaler"
    ],
    bonne: 0,
    explication: "Le critère de sortie de l'étape 11 est clair : chaque ressource est conforme, ou rejetée avec motif.",
    source: "Kit §5, étape 11"
  },
  {
    id: "s-deux-versions", phase: "general",
    question: "Mise en situation. Deux versions du tableau de modularisation circulent par mail. Quelle règle a été oubliée ?",
    choix: [
      "Une seule source de vérité : le tableau vit dans le dossier MOD de Teams, sans copie locale ni envoi par mail",
      "Toute décision est consignée",
      "Deux espaces, deux usages",
      "Aucune : c'est normal en cours de projet"
    ],
    bonne: 0,
    explication: "La première règle de fonctionnement interdit les copies locales et les envois de versions par mail : le tableau vit dans le dossier MOD de Teams.",
    source: "Kit §4, règle 1"
  },
  {
    id: "s-codes-import", phase: "integrer",
    question: "Mise en situation. À l'import, plusieurs lignes sont en erreur parce que les codes des modules diffèrent entre le tableau et le LMS. Quelle parade le kit prévoit-il ?",
    choix: [
      "Appliquer la charte d'indexation dès l'étape 4, et la rappeler au lancement",
      "Renommer les modules à la main dans l'espace INNOPIA",
      "Ignorer les lignes en erreur",
      "Refaire toute la phase Produire"
    ],
    bonne: 0,
    explication: "La codification divergente figure au registre des risques. La parade consiste à appliquer la charte d'indexation dès l'étape 4 et à la rappeler au lancement, car l'étape 20 vérifie que la codification est identique partout.",
    source: "Kit §9 et §4, règle 4"
  },

  // --- À qui de jouer ? -----------------------------------------------------
  {
    id: "s-relais-expert", phase: "concevoir",
    question: "Mise en situation. Vous êtes expert métier et vous venez de valider les feuilles 2, 3 et 4 du tableau de modularisation. À qui passez-vous la main ?",
    choix: ["À l'équipe pédagogique", "À l'ingénieur modularisation", "Au pilote de programme", "Au contrôleur qualité pédagogique"],
    bonne: 0,
    explication: "Après la validation métier (étape 5), l'équipe pédagogique prend le relais pour l'ingénierie pédagogique, à l'étape 6. L'ingénieur modularisation intervient de nouveau à l'étape 7, pour finaliser le tableau.",
    source: "Excel, étape 5 ; kit §5, étape 5"
  },
  {
    id: "s-relais-controleur", phase: "identifier",
    question: "Mise en situation. Vous êtes contrôleur qualité pédagogique et toutes les ressources existantes transmises sont conformes. À qui passez-vous la main ?",
    choix: ["Au pilote de programme", "Au concepteur numérique", "À l'équipe pédagogique", "Au gestionnaire LMS"],
    bonne: 0,
    explication: "À l'étape 11, le contrôleur qualité pédagogique passe la main au pilote de programme. Le pilote lance ensuite la commande de production auprès du concepteur numérique, à l'étape 12.",
    source: "Excel, étape 11 ; kit §5, étape 11"
  },
  {
    id: "p-brouillon", phase: "produire",
    question: "Qui met les ressources produites en brouillon dans le LMS et demande leur recettage ?",
    choix: ["Le gestionnaire LMS", "Le concepteur numérique", "L'équipe pédagogique", "Le contrôleur qualité pédagogique"],
    bonne: 0,
    explication: "À l'étape 14, le gestionnaire LMS met les capsules et non capsules à la disposition de l'équipe pédagogique, en mode brouillon. Il lui envoie aussi un mail pour demander le recettage.",
    source: "Excel, étape 14 ; kit §5, étape 14"
  },
  {
    id: "p-recette-croisee", phase: "produire",
    question: "Avant la mise en brouillon dans le LMS, qui assure la recette croisée des ressources produites ?",
    choix: ["Les concepteurs numériques", "L'équipe pédagogique", "Le contrôleur qualité pédagogique", "Le gestionnaire LMS"],
    bonne: 0,
    explication: "Le critère de sortie de l'étape 13 est une recette croisée entre concepteurs. Le recettage dans le LMS vient plus tard, à l'étape 15.",
    source: "Kit §5, étape 13"
  },
  {
    id: "in-cloture", phase: "integrer",
    question: "Qui valide la fin de l'ingénierie et demande l'import de la formation dans l'espace INNOPIA ?",
    choix: ["Le pilote de programme", "Le commanditaire", "L'ingénieur modularisation", "Le contrôleur qualité pédagogique"],
    bonne: 0,
    explication: "À l'étape 18, le pilote de programme valide la finalisation de la phase Ingénierie. Il écrit aussi à l'administrateur pédagogique INNOP'IA pour que la formation puisse être importée.",
    source: "Excel, étape 18 ; kit §5, étape 18"
  },
  {
    id: "s-relais-import", phase: "integrer",
    question: "Mise en situation. Vous êtes administrateur pédagogique INNOP'IA. L'import est terminé sans ligne en erreur et le parcours de positionnement est saisi. À qui passez-vous la main ?",
    choix: ["Au pilote de programme", "Au commanditaire", "Au gestionnaire LMS", "À l'équipe pédagogique"],
    bonne: 0,
    explication: "À l'étape 19, l'administrateur pédagogique INNOP'IA passe la main au pilote de programme. Le pilote vérifie alors l'import, à l'étape 20, dernier poste de contrôle du processus.",
    source: "Excel, étape 19 ; kit §5, étape 19"
  },
  {
    id: "s-tableau-a-finaliser", phase: "general",
    question: "Mise en situation. L'équipe pédagogique a rempli les feuilles modules, et le pilote de programme attend un tableau complet à valider. Qui doit agir maintenant ?",
    choix: ["L'ingénieur modularisation", "L'expert métier", "L'équipe pédagogique", "Le contrôleur qualité pédagogique"],
    bonne: 0,
    explication: "À l'étape 7, l'ingénieur modularisation réajuste les feuilles 2 et 4 et s'assure que l'ensemble du fichier est complet et cohérent. Il passe ensuite la main au pilote de programme, qui valide à l'étape 8.",
    source: "Excel, étape 7 ; kit §5, étape 7"
  }
];

/** Composition du quiz de toute la route : 1 + 2 questions générales, puis 2 par phase, soit 13. */
export const QUIZ_TOUTE_LA_ROUTE = Object.freeze({
  toujours: Object.freeze(["g-ordre-phases"]),
  generalesATirer: Object.freeze([
    "g-nb-controles",
    "g-fin-processus",
    "g-silence",
    "g-statuts",
    "s-deux-versions",
    "s-tableau-a-finaliser"
  ]),
  nombreGeneralesTirees: 2,
  nombreParPhase: 2
});
