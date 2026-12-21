/**
 * ============================================================================
 *  BANDES DESSINÉES DES PAGES DE PHASE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Une bande de quatre cases par page de phase sans vidéo :
 *  1. la situation ; 2. la tentation (bulle de pensée) ; 3. la question au
 *  lecteur, avec une réplique de la scène qui ajoute la pression du moment
 *  sans jamais donner la réponse ; 4. le dénouement, révélé après « Valider
 *  ma réponse ».
 *
 *  Les images ne contiennent aucun texte : légendes, bulles et pensées sont
 *  posées en HTML à partir de ce fichier. Chaque bulle nomme le rôle qui parle
 *  par son identifiant de `ROLES` (donnees/processus.js), jamais par un prénom.
 *  Une tentation est toujours de bonne foi ; le dénouement vient du processus.
 *
 *  Champs d'une case :
 *  - image   chemin local de l'illustration (WebP), ou `null` tant qu'elle
 *            n'est pas livrée (un cadre provisoire s'affiche alors)
 *  - alt     description de la scène pour les lecteurs d'écran
 *  - legende texte de récitatif, facultatif
 *  - bulles  liste de { genre: 'parole' | 'pensee', role, texte }
 *
 *  La question suit le format de `donnees/quiz.js` ; elle n'appartient pas à
 *  la banque du quiz de la page, pour ne jamais être posée deux fois.
 *
 *  Sources du scénario Identifier : Excel, feuille PROCESS, étape 6 (F7 :
 *  « LES RESSOURCES : existantes ou à produire »), étape 10 (D11, F11) et
 *  étape 12 (D13, F13, H13).
 *  Sources de Concevoir : Excel, étapes 4 (D5, F5, H5), 5 (D6, F6, H6) et 6
 *  (D7, F7). Sources de Produire : étapes 13 (D14, H14), 14 (F15, H15), 15
 *  (F16, G16) et 16 (F17, G17). Sources d'Intégrer : étapes 18 (D19, F19,
 *  H19) et 19 (D20, F20) ; mail M8 du kit.
 *  Aucune de ces bandes ne tranche un point de `POINTS_OUVERTS`.
 * ============================================================================
 */

export const BANDES_DESSINEES = Object.freeze({
  concevoir: {
    titre: 'Les feuilles sont prêtes : à qui passer la main ?',
    cases: [
      {
        image: 'medias/bd/concevoir-1-situation.webp',
        alt: "L'ingénieur modularisation, à sa table, rabat un grand tableau imprimé, un léger sourire aux lèvres.",
        legende: 'Étape 4 · Ingénierie de modularisation : les feuilles 2, 3 et 4 sont renseignées.',
        bulles: [
          { genre: 'parole', role: 'ingenieur', texte: 'Voilà, mes trois feuilles sont prêtes.' }
        ]
      },
      {
        image: 'medias/bd/concevoir-2-tentation.webp',
        alt: "L'ingénieur modularisation, le tableau sous le bras, regarde avec bienveillance un formateur et une formatrice qui travaillent ensemble sur un ordinateur portable au fond de la salle.",
        legende: null,
        bulles: [
          {
            genre: 'pensee',
            role: 'ingenieur',
            texte: "Si je préviens déjà l'équipe pédagogique, elle pourra commencer et prendre de l'avance."
          }
        ]
      },
      {
        image: 'medias/bd/concevoir-3-question.webp',
        alt: "L'ingénieur modularisation tient le tableau ouvert à deux mains, l'air hésitant, entre l'expert métier et la formatrice qui l'observent.",
        legende: 'À sa place, que faites-vous ?',
        bulles: [
          {
            genre: 'parole',
            role: 'equipe',
            texte: "Alors, ces feuilles sont prêtes ? On peut commencer quand tu veux."
          }
        ]
      },
      {
        image: 'medias/bd/concevoir-4-denouement.webp',
        alt: "L'ingénieur modularisation remet le tableau à l'expert métier, qui le reçoit à deux mains.",
        legende: "Premier poste de contrôle : l'expert métier ajuste et valide avant que l'équipe pédagogique ne reçoive les feuilles.",
        bulles: [
          {
            genre: 'parole',
            role: 'ingenieur',
            texte: "Étape 5, Validation métier : à toi d'ajuster et de valider les feuilles 2 à 4."
          }
        ]
      }
    ],
    question: {
      id: 'bd-concevoir-feuilles',
      question:
        "Mise en situation. L'étape 4, Ingénierie de modularisation, est terminée. À la place de l'ingénieur modularisation, que faites-vous ?",
      choix: [
        "Passer la main à l'expert métier, pour qu'il ajuste et valide les feuilles 2, 3 et 4.",
        "Passer la main à l'équipe pédagogique, pour qu'elle commence à structurer les modules.",
        "Prévenir l'expert métier et l'équipe pédagogique en même temps, pour avancer en parallèle."
      ],
      bonne: 0,
      explication:
        "À l'étape 4, l'ingénieur modularisation passe la main à l'expert métier, qui ajuste et valide les feuilles 2 à 4 à l'étape 5, premier poste de contrôle. L'équipe pédagogique ne les reçoit qu'ensuite : prévenue plus tôt, elle structurerait les modules sur une base non validée.",
      source: 'Excel, étapes 4 (D5, F5, H5), 5 (D6, F6, H6) et 6 (D7, F7) ; kit, étapes 4 à 6'
    }
  },
  produire: {
    titre: 'Une capsule est prête : à qui la confier ?',
    cases: [
      {
        image: 'medias/bd/produire-1-situation.webp',
        alt: "Le concepteur numérique, casque autour du cou, travaille devant son ordinateur portable, un sourire de satisfaction aux lèvres.",
        legende: 'Étape 13 · Conception des ressources pédagogiques digitales : la capsule a passé la recette croisée entre concepteurs.',
        bulles: [
          { genre: 'parole', role: 'concepteur', texte: 'Voilà, cette capsule me semble prête pour la suite.' }
        ]
      },
      {
        image: 'medias/bd/produire-2-tentation.webp',
        alt: "Le concepteur numérique, vu de dos, soulève son ordinateur portable à deux mains vers une formatrice qui écrit dans un carnet, assise au fond de la salle.",
        legende: null,
        bulles: [
          {
            genre: 'pensee',
            role: 'concepteur',
            texte: 'Je la montre directement à un formateur : son avis arrivera plus vite.'
          }
        ]
      },
      {
        image: 'medias/bd/produire-3-question.webp',
        alt: "Le concepteur numérique, debout, tient son ordinateur portable à deux mains, l'air hésitant, entre la gestionnaire LMS assise devant ses écrans et la formatrice.",
        legende: 'À sa place, que faites-vous ?',
        bulles: [
          {
            genre: 'parole',
            role: 'equipe',
            texte: "Cette capsule est prête ? Je suis disponible, si tu veux mon avis."
          }
        ]
      },
      {
        image: 'medias/bd/produire-4-denouement.webp',
        alt: "Le concepteur numérique, debout, présente son ordinateur portable à la gestionnaire LMS, qui se tourne vers lui, assise devant ses écrans. Une tasse est posée sur le bureau.",
        legende: 'Tous les commentaires arrivent dans le LMS : le concepteur numérique les retrouve au même endroit.',
        bulles: [
          {
            genre: 'parole',
            role: 'lms',
            texte: 'Étape 14 : je la mets en brouillon dans le LMS et je demande le recettage.'
          }
        ]
      }
    ],
    question: {
      id: 'bd-produire-capsule',
      question:
        "Mise en situation. La capsule a passé la recette croisée entre concepteurs : l'étape 13 est terminée. À la place du concepteur numérique, que faites-vous ?",
      choix: [
        "La transmettre au gestionnaire LMS, qui la met en brouillon pour l'équipe pédagogique.",
        "La montrer à un formateur de l'équipe pédagogique, pour avoir son avis plus vite.",
        'La déposer dans le dossier RESSOURCES et prévenir le pilote de programme.'
      ],
      bonne: 0,
      explication:
        "L'étape 13 passe la main au gestionnaire LMS. À l'étape 14, il met la capsule en brouillon et demande le recettage à l'équipe pédagogique, qui laisse ses commentaires dans le LMS à l'étape 15, poste de contrôle. Le concepteur numérique les y retrouve ensuite.",
      source:
        'Excel, étapes 13 (D14, H14), 14 (F15, H15), 15 (F16, G16) et 16 (F17, G17) ; kit, étapes 13 à 15'
    }
  },
  integrer: {
    titre: 'Reste la feuille 6 : qui la complète ?',
    cases: [
      {
        image: 'medias/bd/integrer-1-situation.webp',
        alt: "La pilote de programme écrit dans son carnet à spirale, un léger sourire aux lèvres.",
        legende: 'Étape 18 · Clôture ingénierie de modularisation : le pilote de programme valide la finalisation de la phase.',
        bulles: [
          { genre: 'parole', role: 'pilote', texte: "La phase d'ingénierie est terminée, place à l'import." }
        ]
      },
      {
        image: 'medias/bd/integrer-2-tentation.webp',
        alt: "La pilote de programme, stylo posé sur une feuille quadrillée, s'apprête à la remplir. Au fond, l'administrateur pédagogique INNOPIA est assis, un classeur fin et un ordinateur portable fermé devant lui.",
        legende: null,
        bulles: [
          {
            genre: 'pensee',
            role: 'pilote',
            texte: "Je remplis moi-même la feuille 6, cela rendra service à l'administrateur pédagogique INNOPIA."
          }
        ]
      },
      {
        image: 'medias/bd/integrer-3-question.webp',
        alt: "Le stylo de la pilote de programme reste au-dessus d'une feuille blanche ; à côté d'elle, l'administrateur pédagogique INNOPIA la regarde calmement, un classeur et un ordinateur portable fermé posés sur la table.",
        legende: 'À sa place, que faites-vous ?',
        bulles: [
          {
            genre: 'parole',
            role: 'pilote',
            texte: "Voilà, la phase est validée… et cette feuille 6 est encore vide."
          }
        ]
      },
      {
        image: 'medias/bd/integrer-4-denouement.webp',
        alt: "La pilote de programme, debout, un carnet sous le bras, tend la main vers l'administrateur pédagogique INNOPIA, assis devant son ordinateur portable ouvert. Un classeur est posé sur la table.",
        legende: 'Chacun intervient à son étape : la feuille 6 est complétée une seule fois, par son porteur.',
        bulles: [
          {
            genre: 'parole',
            role: 'pilote',
            texte: "La phase d'ingénierie est close et validée. Tu peux compléter la feuille 6 et importer la formation."
          }
        ]
      }
    ],
    question: {
      id: 'bd-integrer-feuille-6',
      question:
        "Mise en situation. L'étape 18, Clôture ingénierie de modularisation, est terminée et la feuille 6 reste à compléter. À la place du pilote de programme, que faites-vous ?",
      choix: [
        "Écrire à l'administrateur pédagogique INNOPIA que la formation peut être importée.",
        "Compléter soi-même la feuille 6, puis prévenir l'administrateur pédagogique INNOPIA.",
        "Demander au commanditaire de lancer l'import de la formation dans l'espace INNOPIA."
      ],
      bonne: 0,
      explication:
        "À l'étape 18, le pilote de programme valide la finalisation de la phase d'ingénierie et écrit à l'administrateur pédagogique INNOPIA. Celui-ci complète la feuille 6 à l'étape 19, puis importe la formation. Le mail suffit à lui passer la main.",
      source: 'Excel, étapes 18 (D19, F19, H19) et 19 (D20, F20) ; kit, étapes 18 et 19, mail M8'
    }
  },
  identifier: {
    titre: 'Une capsule manque : qui la commande ?',
    cases: [
      {
        image: 'medias/bd/identifier-1-situation.webp',
        alt: "Un formateur et une formatrice devant un ordinateur portable qui affiche six cases : cinq sont remplies, une reste vide. La formatrice pointe du doigt la case vide.",
        legende: "Étape 10 · L'équipe pédagogique dépose les ressources existantes.",
        bulles: [
          { genre: 'parole', role: 'equipe', texte: 'Pour ce module, il nous manque une capsule.' }
        ]
      },
      {
        image: 'medias/bd/identifier-2-tentation.webp',
        alt: "Le formateur, seul, lève son téléphone et sourit : il vient d'avoir une idée.",
        legende: null,
        bulles: [
          {
            genre: 'pensee',
            role: 'equipe',
            texte: 'Je connais le concepteur numérique. Je la lui demande directement, ce sera plus rapide.'
          }
        ]
      },
      {
        image: 'medias/bd/identifier-3-question.webp',
        alt: "Le même formateur tient son téléphone à deux mains, un doigt suspendu au-dessus de l'écran. Il hésite, le regard levé.",
        legende: 'À sa place, que faites-vous ?',
        bulles: [
          {
            genre: 'pensee',
            role: 'equipe',
            texte: "Le dépôt des ressources ne doit pas prendre de retard."
          }
        ]
      },
      {
        image: 'medias/bd/identifier-4-denouement.webp',
        alt: "La pilote de programme, carnet sous le bras, remet un dossier au concepteur numérique, casque autour du cou. Au second plan, le formateur travaille calmement à son ordinateur.",
        legende: 'Une seule commande, un seul porteur : personne ne produit deux fois la même capsule.',
        bulles: [
          {
            genre: 'parole',
            role: 'pilote',
            texte: 'Étape 12 : je commande les ressources à produire au concepteur numérique.'
          }
        ]
      }
    ],
    question: {
      id: 'bd-identifier-capsule',
      question: 'Mise en situation. Une capsule manque pour un module. À la place du formateur, que faites-vous ?',
      choix: [
        "Laisser le pilote de programme la commander au concepteur numérique, à l'étape 12.",
        'Demander la capsule directement au concepteur numérique, pour ne pas perdre de temps.',
        'Produire la capsule soi-même, pour ne pas retarder le dépôt des ressources.'
      ],
      bonne: 0,
      explication:
        "À l'étape 6, l'équipe pédagogique indique dans le tableau les ressources à produire. À l'étape 12, le pilote de programme les commande au concepteur numérique. Une demande passée en parallèle crée un doublon et place le concepteur face à deux commandes.",
      source: 'Excel, étape 12 (D13, F13, H13) ; étapes 6 (F7) et 10 (D11, F11)'
    }
  }
});
