> **Archive historique** — Ce fichier retrace la construction initiale du site. Le site compte aujourd’hui huit pages. Three.js fait désormais partie du chantier. Les mentions de « bonus » ci-dessous correspondent au plan initial.

# PROMPTS À DONNER À L'AGENT, UN PAR UN, DANS L'ORDRE

Le site compte **huit pages** : l'accueil, La modularisation, une page par phase et Vue d'ensemble. Il y a **9 prompts**, plus un bonus 3D à faire seulement une fois le site en ligne.

> **Note historique** : les prompts 1 à 7 ci-dessous retracent la construction initiale du site ; les étapes 21 à 24 qu'ils citent ont été supprimées depuis (le processus de modularisation s'arrête à l'étape 20).

`AGENTS.md` est chargé automatiquement ; le rappeler avec `@AGENTS.md` ne coûte rien.

**Mise à jour du 10 décembre** : après le prompt 3, l'accueil s'est révélé fade et ne présentait pas INNOPIA. Les prompts 1 à 3 ne changent pas. Le nouveau prompt 4 donne au site son identité visuelle, le prompt 5 construit tout l'accueil (il remplace l'ancien prompt 6), puis viennent la page Cadrer (6), les autres phases (7), la recette (8) et la vérification finale (9).

**La boucle, à chaque prompt** : tu colles le prompt → l'agent présente un plan → tu réponds « OK » ou tu corriges en une phrase → il travaille, teste, ouvre la page dans son navigateur et te montre une capture → tu regardes → tu fais une sauvegarde (voir `A-LIRE-EN-PREMIER.md`) → prompt suivant.

Pour gagner du temps sur le prompt 7, ajoute à la fin : « Enchaîne sans attendre mon accord entre les pages. »

---

## Prompt 1 — Lecture et audit (aucun code)

```
@AGENTS.md @donnees @sources

Lis intégralement AGENTS.md, tous les fichiers de donnees/ et tous les documents de sources/.
N'écris aucun code. Rends-moi, en une page au plus :
1. ce que tu as compris du public, du cadre pédagogique et de la direction artistique (route + vue éclatée), en dix lignes ;
2. les contradictions entre les documents et donnees/, au-delà de celles déjà listées dans POINTS_OUVERTS ;
3. ton plan de construction des six pages, dans l'ordre de PROMPTS.md ;
4. les numéros de version exacts de GSAP et Splide (et de Three.js pour le bonus) que tu comptes utiliser, avec leurs adresses jsdelivr.
Crée JOURNAL.md avec ce compte rendu. Puis attends ma validation.
```

## Prompt 2 — Le socle et les six pages vides

```
@AGENTS.md

Construis le socle, sans contenu riche :
- l'arborescence de AGENTS.md §4, avec les SIX pages et aucune autre ;
- css/variables.css (couleurs, typographie, espacements, rayons, ombres, durées d'animation, courbes), base.css, composants.css, animations.css ;
- les micro-interactions CSS : survol et focus des boutons et des cartes, apparition douce des sections, bouton pressé ;
- un en-tête commun : nom du site, menu (Accueil et les 5 phases), marqueur « Vous êtes ici », interrupteur « Réduire les animations », version mobile ;
- l'importmap commune avec les versions validées ;
- js/logique/navigation.js (étapes d'une phase, phase précédente et suivante, étape par numéro), js/logique/stockage.js (localStorage protégé, stockage injectable pour les tests), js/logique/contraste.js (ratio de contraste), avec leurs tests ;
- un test qui vérifie le contraste des couleurs de texte de variables.css ;
- les cinq pages de phase, qui affichent pour l'instant la liste de leurs étapes tirée de donnees/.
Plan d'abord. À la fin : node --test, ouverture du site dans ton navigateur, capture d'écran, mise à jour de JOURNAL.md.
```

## Prompt 3 — Le moteur de quiz

```
@AGENTS.md @donnees/quiz.js

Construis le moteur de quiz décrit dans AGENTS.md §7. Teste-le provisoirement en bas de phase-1-cadrer.html :
- js/logique/quiz.js : préparer une partie (filtrer par phase, mélanger questions et propositions en gardant la trace de la bonne réponse), corriger une réponse, calculer le score, décider de la réussite (seuil unique, 80 % par défaut), lister les questions à revoir, mémoriser le meilleur score. Tests complets, y compris : la bonne réponse reste juste après mélange ; 79 % échoue, 80 % réussit ;
- js/vues/quiz.js : une question à la fois, « Question n sur N », choix modifiable, bouton « Valider ma réponse », retour immédiat (icône + texte, jamais la couleur seule) avec la bonne réponse, l'explication, la source et le lien vers l'étape ; « Réessayer cette question » ; « Recommencer le quiz » en un clic avec un bandeau « Annuler » de 8 secondes ;
- js/animations/reussite.js : à chaque bonne réponse, le marqueur avance sur une mini-route SVG ; en cas de réussite, le véhicule franchit l'arrivée, la route s'illumine aux couleurs des phases, des confettis aux couleurs des rôles retombent (GSAP). Version statique si les animations sont réduites ;
- en dessous du seuil : score, questions à revoir avec liens, « Recommencer ».
Plan d'abord. À la fin : tests, puis joue toi-même une partie réussie et une partie ratée dans ton navigateur, avec captures. Mets à jour JOURNAL.md.
```

## Prompt 4 — L'identité visuelle (le site cesse d'être fade)

```
@AGENTS.md @donnees/innopia.js
Le site est fade. Avant de construire la moindre page de phase, donne-lui son identité visuelle en appliquant AGENTS.md §2, « Un site vivant, jamais fade ». Ne touche ni au moteur de quiz ni à la logique existante, sauf pour les adapter.
1. css/variables.css : les cinq couleurs de phase (foncée pour le texte, franche, claire pour les fonds), l'échelle typographique, les ombres en couches, les fonds de section. Étends le test de contraste à toutes les nouvelles couleurs de texte.
2. En-tête commun : titre « GPS de la modularisation · INNOPIA » ; menu dont l'élément actif tient lieu de « vous êtes ici », chaque phase avec son numéro et sa couleur. Supprime la pastille « Vous êtes ici » redondante, la durée de lecture, et le fil d'Ariane de l'accueil.
3. Un jeu de pictogrammes SVG maison au trait uniforme : un par phase, plus le losange de contrôle, le marqueur GPS, le rôle, l'alerte et l'aide.
4. Un composant « route » réutilisable (js/vues/route.js, js/animations/route.js, et la logique de placement dans js/logique/route.js, avec tests) : cinq tronçons aux couleurs des phases, 20 points de passage, les 6 losanges à leur place (étapes 5, 8, 11, 15, 18, 20), le marqueur GPS ; horizontal au-dessus de 1024 px, vertical en dessous ; le tracé se dessine au défilement (DrawSVG), version statique si les animations sont réduites ; chaque phase est un lien vers sa page.
5. Sur index.html, deux sections seulement pour l'instant :
   - le haut de page, sur au moins 80 % de la hauteur visible : sur-titre « INNOPIA · Le GPS de la modularisation », titre, chapeau, deux boutons (« Commencer l'itinéraire » et « Trouver mon rôle »), la route animée à côté, sur un fond discret de carte ;
   - la route des cinq phases, qui remplace la grille de cartes.
6. Le bandeau coloré de chaque phase en tête des cinq pages de phase.
Commence par me proposer trois couples titre + chapeau pour le haut de l'accueil, écrits pour un responsable de filière (ce que ce site lui apporte), et attends mon choix. Ensuite, plan, puis travail.
À la fin : node --test, captures à 1440 px et à 390 px, vérification point par point des huit règles de AGENTS.md §2, JOURNAL.md à jour.
```

## Prompt 5 — L'accueil complet : INNOPIA, puis le processus

```
@AGENTS.md @donnees @sources/INNOPIA-presentation-reference.md
Complète index.html sous les deux sections du prompt 4. Les textes viennent de donnees/innopia.js et des autres fichiers de donnees/, rien d'autre. Respecte les noms, la règle sur l'IA et les lignes rouges (AGENTS.md §1). Chaque section a son visuel et un fond différent de sa voisine (AGENTS.md §2). Ordre de défilement :
1. « INNOPIA en bref » : EN_BREF, les quatre centres (CENTRES), puis le principe en trois temps (TROIS_TEMPS), en trois panneaux qui s'ouvrent l'un après l'autre comme une vue éclatée.
2. Une section sombre : REGLE_IA, en grand, avec le texte de TROIS_TEMPS[1].
3. « Pourquoi INNOPIA » : CONSTAT, puis RAISON_D_ETRE et AMBITION en citations ; une frise HISTORIQUE, de 2022 à 2029, qui se dessine au défilement, conclue par LECON_INNOPIA_1.
4. « Ce qu'INNOPIA n'est pas » : CE_QUE_CE_N_EST_PAS.
5. « Ce qui change pour vous » : GESTE_PROFESSIONNEL, les verbes d'avant qui se transforment en verbes d'après ; puis MODULARISATION (avant → après, et le processus commun qui mène de l'un à l'autre).
6. Le LEGO : une formation monobloc qui s'éclate en blocs et modules génériques, puis trois parcours qui assemblent des modules différents vers la même certification.
7. La rotation (donnees/rotations.js) : une rotation s'éclate en une semaine d'école et deux semaines en entreprise, puis se répète le long de la route ; des modules génériques (« Module A », « Module B »…) viennent s'y poser, pour montrer ce que fait l'onglet « 4. ORDONNANCEMENT HORAIRE », où chaque rotation s'appelle un « Stage ». Aucun chiffre d'heures, aucun nombre de rotations, aucune formation réelle.
8. L'exemple concret, d'après sources/Documentation fonctionnelle.pdf §10 : une fois importée, la formation s'organise dans l'application en Bloc › Module › Objectif › Activité, et un bloc déjà acquis s'éteint pendant que la route le contourne. Exemple fictif, sans chiffres, présenté comme tel.
9. Le rappel de la route (composant du prompt 4) : 5 phases, 20 étapes, 6 postes de contrôle, puis 4 étapes après la mise en exploitation.
10. « Où suis-je ? » : neuf cartes de rôles aux couleurs du logigramme ; au choix d'un rôle, ses étapes s'allument sur la route et un résumé dit « Vous intervenez à N étapes ». Rappel : être responsable de filière n'équivaut pas à occuper un rôle précis. Le rôle choisi est mémorisé. Logique dans js/logique/roles.js, avec tests (rôle inconnu, rôle partagé comme à l'étape 17). Le bouton « Trouver mon rôle » du haut de page mène ici.
11. « Où trouver de l'aide » : ACCOMPAGNEMENT, sans nom de personne ni lien inventé ; un support dont l'adresse n'existe pas encore est annoncé « bientôt disponible ».
12. Le bouton « Commencer l'itinéraire » (vers Cadrer).
Plan d'abord. Indique le poids total chargé par la page. À la fin : tests, captures à 1440 px et à 390 px, vérification de AGENTS.md §2 et des lignes rouges, JOURNAL.md à jour.
```

## Prompt 6 — La page Cadrer complète (gabarit de toutes les phases)

```
@AGENTS.md @donnees

Conçois le gabarit des pages de phase sur phase-1-cadrer.html :
1. Entrée : la route des cinq phases (composant du prompt 4) se dessine, le marqueur roule jusqu'à Cadrer, qui s'allume.
2. Vue éclatée de la phase, épinglée au défilement (ScrollTrigger pin) : le bloc « Cadrer » fermé s'ouvre en ses étapes 1, 2 et 3, reliées par la route.
3. Pour chaque étape, une seconde vue éclatée : porteur (couleur et nom du rôle), actions, moyens, livrable, critère de sortie, relais. Le livrable glisse ensuite vers le rôle suivant (animation de relais).
4. Les postes de contrôle en losange : le losange s'ouvre sur les trois réponses possibles (validé, validé avec réserves, refusé) ; « refusé » déclenche un demi-tour animé vers l'étape à corriger, sans jamais contourner le poste.
5. Un carrousel Splide « Les pièces du kit pour cette phase » (donnees/kit.js), mails compris, avec un bouton « Copier » pour les mails recopiés mot pour mot depuis sources/.
6. Pour les étapes concernées par POINTS_OUVERTS : n'affiche que ce que dit l'Excel, sans badge ni mention « à confirmer » ; liste-moi ces étapes dans ton compte rendu.
7. Un emplacement « Vidéo explicative — bientôt disponible », déclaré dans donnees/medias.js (composant js/vues/video.js, AGENTS.md §9).
8. Le bloc « Le principe à retenir » de la phase.
9. La section « Avant de prendre la route : préparez votre voyage » — AUCUNE durée, aucun chiffre, aucune date :
   - la fiche de cadrage (FICHE_DE_CADRAGE) se remplit rubrique par rubrique au défilement ; Certification, Disponibilités et Date limite de mise en exploitation s'allument en orange ;
   - les conditions de démarrage forment une barrière qui ne se lève que lorsque les trois sont cochées (cases non enregistrées) ;
   - l'alerte trafic : un clic met une étape « en retard », et toutes les étapes qui en dépendent passent une à une à l'orange, comme des dominos, jusqu'à l'arrivée (logique dans js/logique/retard.js, avec tests) ;
   - la phrase du kit : « un calendrier sans temps libéré n'engage personne ».
10. Le quiz de la phase (moteur du prompt 3).
11. En bas : « Phase suivante : Concevoir ».
12. Si un rôle a été choisi sur l'accueil, surligne « vos étapes » sur la route et dans la vue éclatée, avec un bouton pour changer de rôle.
13. Applique l'identité du prompt 4 : couleur de la phase, sections au fond alterné, une section sombre pour « Le principe à retenir », un visuel par section.
Logique des fiches dans js/logique/fiches.js, avec tests.
Plan d'abord. À la fin : tests, parcours complet de la page dans ton navigateur, en mode normal et animations réduites, captures, console vérifiée, JOURNAL.md à jour.
```

## Prompt 7 — Les quatre autres phases

```
@AGENTS.md @donnees
Applique le gabarit validé de Cadrer à Concevoir, Identifier, Produire et Intégrer, sans modifier le gabarit. Ajoute à chaque page sa vue éclatée propre, en SVG et GSAP :
- Concevoir : référentiel → blocs de compétences → modules → objectifs ; le tableau de modularisation qui s'ouvre en ses feuilles (0 à 6, modules, POSI, EVAL), chaque feuille s'allumant à l'étape qui la remplit ; deux postes de contrôle (5 et 8) ;
- Identifier : le dossier RESSOURCES qui se construit (BC, modules, OP, présentiel, distanciel capsules et non capsules), puis le tri entre l'existant validé et ce qu'il faut commander ;
- Produire : la boucle bac à sable → recettage → ajustement → publication définitive ;
- Intégrer : les trois codes (tableau, import, LMS) qui viennent s'aligner, puis l'arrivée à destination ; ensuite la section « Après l'arrivée » (étapes 21 à 24, cycle de mise à jour en boucle) ; enfin le quiz de toute la route (questions « general » et deux questions par phase).
Tests, une capture par page, JOURNAL.md à jour.
```

## Prompt 8 — Recette

```
@AGENTS.md
Fais une recette complète, sans ajouter de fonctionnalité : critère par critère du tableau AGENTS.md §6, puis liens et boutons, concordance des données affichées avec donnees/, absence de toute durée ou chiffre d'heures, les huit règles visuelles de AGENTS.md §2, les noms et les lignes rouges de AGENTS.md §1, animations réduites, clavier, mobile, console vide, commentaires et JSDoc, poids des pages, node --test. Vérifie qu'il n'existe que huit pages HTML.
Rends deux listes : corrigé, et reste à faire. JOURNAL.md à jour.
```

## Prompt 9 — Vérification finale avant diffusion

```
@AGENTS.md
Git est ici : [chemin complet de git.exe]. Le dépôt GitHub existe déjà et publie le site à chaque envoi. Vérifie que .gitignore exclut sources/, PASSATION.md et JOURNAL.md, que ces fichiers n'ont jamais été envoyés (historique compris), et qu'aucun fichier ne contient de nom de personne, d'adresse e-mail, de chemin de mon ordinateur ni de nom d'utilisateur Windows. Vérifie que l'identité git est mon pseudo GitHub et mon adresse noreply. Montre-moi le résultat, puis, avec mon accord seulement : commit et push.
```

## Bonus — La 3D, seulement quand le site est en ligne

```
@AGENTS.md
Remplace, sans rien casser, deux animations SVG par des scènes Three.js : la route en survol de l'accueil (la caméra suit le défilement), puis le tableau de modularisation de Concevoir (pile de feuilles qui s'écartent en couches nommées). Chargement différé, rendu suspendu hors écran, repli sur l'animation SVG actuelle si WebGL manque ou si les animations sont réduites. Tests, captures, JOURNAL.md.
```

---

## Quand quelque chose casse

Ne débogue pas à la main. Colle ceci :

```
@AGENTS.md
Problème : [ce que tu vois, en une phrase].
Ouvre la page concernée dans ton navigateur, lis la console, trouve la cause, corrige-la, relance node --test, et montre-moi une capture du résultat. Si la correction touche plus de trois fichiers, propose d'abord un plan.
```

Si deux tentatives échouent : reviens à ta dernière sauvegarde et redemande le lot en plus petit.

---

## Passer le relais à Claude Code (si le quota Gemini s'épuise)

Ouvre le même dossier dans Claude Code (voir `A-LIRE-EN-PREMIER.md`, partie 5), puis colle :

```
Lis PASSATION.md, puis JOURNAL.md, puis AGENTS.md. Résume en cinq lignes où en est le site et quel est le prochain prompt de PROMPTS.md. N'écris aucun code avant mon accord.
Node portable : [chemin complet de node.exe]. Appelle-le toujours avec ce chemin.
```

Puis continue avec le prompt suivant de ce fichier, exactement comme dans Antigravity.
