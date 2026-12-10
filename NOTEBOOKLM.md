# Les vidéos explicatives avec NotebookLM

## Ce que NotebookLM sait faire ici

NotebookLM fabrique des **aperçus vidéo** narrés à partir des documents que tu lui donnes, en français, et tu peux les **télécharger**. Il ne connaît que tes sources, ce qui convient à notre règle de ne rien inventer. Il peut cependant mal reformuler : **chaque vidéo se relit avant publication**, à côté de l'Excel.

D'autres boutons du panneau Studio peuvent servir au site, s'ils apparaissent dans ton compte : une **infographie** pour illustrer une phase, une **carte mentale** pour la boîte à outils. Les fiches et quiz de NotebookLM ne remplacent pas ceux du site, dont les réponses sont sourcées et testées.

## Préparer le carnet (une fois)

1. Ouvre **notebooklm.google.com** avec ton compte Google étudiant, puis crée un carnet « GPS modularisation ».
2. Ajoute les sources :
   - `Logigramme Process Modularisation_INNOPIA_VD.pdf` ;
   - l'Excel du processus. Si NotebookLM refuse le `.xlsx`, ouvre-le dans Excel, puis Fichier › Exporter › PDF ;
   - le kit de lancement : ouvre le `.html` dans le navigateur, puis Ctrl + P › Enregistrer au format PDF.
3. Dans les paramètres, vérifie que la **langue de sortie** est le français.

## Fabriquer une vidéo

1. Panneau **Studio** › **Aperçu vidéo**. Ouvre la personnalisation (l'icône crayon ou « Personnaliser », selon la version) pour choisir la langue, le format et le style, et pour coller une consigne.
2. Colle la consigne correspondante ci-dessous.
3. Lance la génération, puis **regarde la vidéo jusqu'au bout, Excel ouvert à côté**. Une erreur sur un rôle ou une phase ? Régénère, en ajoutant à la consigne : « Attention : … ».
4. Menu **⋮** › **Télécharger**.

## Où la mettre

- **Fichier léger (moins de 50 Mo)** : copie-le dans `gps-modularisation/medias/`.
- **Fichier plus lourd** : mets-le en ligne sur YouTube en **non répertorié**, puis copie l'adresse. YouTube produit aussi des sous-titres, qu'il faut relire.
- Puis, dans Antigravity : « Ajoute la vidéo [fichier ou adresse] à la phase [X] dans donnees/medias.js, avec cette légende : [une phrase]. »
- Les vidéos doivent avoir des **sous-titres** ou une **transcription**, que le site affiche sous la vidéo.

## Les consignes, une par vidéo

Avant chacune, colle ce **socle commun** :
```
Public : responsables de filière d'établissements de formation, professionnels expérimentés qui découvrent ce processus.
Appuie-toi uniquement sur le logigramme, l'Excel du processus et le kit de lancement.
Utilise les intitulés exacts des étapes et des rôles. N'invente aucune durée : le processus n'en fixe aucune.
Métaphore : un itinéraire GPS ; les phases sont des régions, les étapes des points de passage, les validations des postes de contrôle qu'on ne contourne jamais.
Ton clair, posé, sans jargon non expliqué. Durée courte.
```

**V0 — La modularisation en trois minutes (accueil)**
```
Explique ce qu'est la modularisation d'une formation : la découper en briques (blocs de compétences, modules, objectifs) que des parcours différents assemblent vers la même certification. Explique la rotation : trois semaines, dont une à l'école et deux en entreprise, appelées « Stage » dans l'onglet « 4. ORDONNANCEMENT HORAIRE » du tableau de modularisation ; l'ordonnancement répartit les modules de la formation sur ces rotations. Ne cite aucune formation particulière, aucun nombre d'heures, aucune durée. Puis présente la route : cinq phases, vingt étapes, six postes de contrôle, et quatre étapes de mise à jour après la mise en exploitation.
```

**V1 — Cadrer (étapes 1 à 3)**
```
Montre pourquoi le cadrage conditionne tout le reste : décision d'ouverture par le commanditaire, dossier MOD préparé par le pilote, réunion de lancement. Ne donne aucune durée. Insiste sur les conditions de démarrage du kit : fiche de cadrage complète, chaque rôle attribué à une personne qui a accepté, dates des validations 5, 8 et 11 posées dans les agendas. Explique qu'un calendrier sans temps libéré n'engage personne.
```

**V2 — Concevoir (étapes 4 à 8)**
```
Montre comment on passe du référentiel au tableau de modularisation : feuilles 2, 3 et 4 par l'ingénieur modularisation, validation métier par l'expert métier, feuilles modules, POSI et EVAL par l'équipe pédagogique, finalisation, puis validation qualité et conformité réglementaire par le pilote. Rappelle que l'IA propose et que l'humain décide.
```

**V3 — Identifier (étapes 9 à 12)**
```
Explique qu'on réutilise l'existant avant de produire : dossier RESSOURCES, dépôt par les référents de discipline, validation par le contrôleur qualité pédagogique avec la grille de conformité, puis commande de ce qui manque aux concepteurs numériques.
```

**V4 — Produire (étapes 13 à 17)**
```
Montre la boucle de production : conception des capsules et non capsules, publication en bac à sable, relecture et recettage par l'équipe pédagogique, ajustement, publication définitive. Pour l'étape 17, cite les deux rôles indiqués dans l'Excel, le contrôleur qualité pédagogique et le gestionnaire LMS, sans en privilégier aucun.
```

**V5 — Intégrer (étapes 18 à 20)**
```
Explique la clôture de l'ingénierie, l'administration du parcours dans l'appli INNOP'IA, puis la validation de l'import : codification identique entre le tableau, l'import et le LMS, et chaque ligne reliée à une ressource publiée. Termine sur l'arrivée : la formation est en exploitation.
```

**V6 — Les délais et les postes de contrôle**
```
Explique les trois réponses possibles d'un valideur (validé, validé avec réserves, refusé avec motif et délai de reprise), que le silence ne vaut pas validation, et comment un retard à une étape se répercute sur toutes les suivantes. Appuie-toi sur le registre des risques du kit.
```
