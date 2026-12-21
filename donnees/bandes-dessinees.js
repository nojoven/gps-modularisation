/**
 * ============================================================================
 *  BANDES DESSINÉES DES PAGES DE PHASE — GPS DE LA MODULARISATION INNOPIA
 * ============================================================================
 *  Une bande de quatre cases par page de phase sans vidéo :
 *  1. la situation ; 2. la tentation (bulle de pensée) ; 3. la question au
 *  lecteur ; 4. le dénouement, révélé après « Valider ma réponse ».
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
 * ============================================================================
 */

export const BANDES_DESSINEES = Object.freeze({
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
        bulles: []
      },
      {
        image: 'medias/bd/identifier-4-denouement.webp',
        alt: "Le pilote de programme, carnet sous le bras, remet un dossier au concepteur numérique, casque autour du cou. Au second plan, le formateur travaille calmement à son ordinateur.",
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
        "Laisser la commande au pilote de programme : à l'étape 12, il commande les ressources à produire au concepteur numérique.",
        'Demander la capsule directement au concepteur numérique.',
        'Produire la capsule soi-même pour ne pas retarder le dépôt.'
      ],
      bonne: 0,
      explication:
        "À l'étape 6, l'équipe pédagogique indique dans le tableau les ressources à produire. À l'étape 12, le pilote de programme les commande au concepteur numérique. Une demande passée en parallèle crée un doublon et place le concepteur face à deux commandes.",
      source: 'Excel, étape 12 (D13, F13, H13) ; étapes 6 (F7) et 10 (D11, F11)'
    }
  }
});
