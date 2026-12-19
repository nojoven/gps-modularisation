# GPS de la modularisation INNOPIA

Site pédagogique statique destiné aux **responsables de filière des établissements du consortium INNOP'IA 2** pour comprendre, situer leur rôle et suivre le **processus de modularisation INNOPIA** (5 phases, 20 étapes, 6 postes de contrôle).

Site publié : https://nojoven.github.io/gps-modularisation/

## Les huit pages

- `index.html` — Accueil : présentation d'INNOPIA, raison d'être et repères du projet.
- `modularisation.html` — La modularisation : principes, parcours individualisable, route des cinq phases, choix du rôle (« Où suis-je ? ») et mission.
- `phase-1-cadrer.html` — Phase 1 : Cadrer (étapes 1 à 3, fiche de cadrage, conditions de démarrage et alerte trafic).
- `phase-2-concevoir.html` — Phase 2 : Concevoir (étapes 4 à 8, découpage et tableau de modularisation).
- `phase-3-identifier.html` — Phase 3 : Identifier (étapes 9 à 12, dossier RESSOURCES et tri avant commande).
- `phase-4-produire.html` — Phase 4 : Produire (étapes 13 à 17, bac à sable, recettage, ajustement et publication).
- `phase-5-integrer.html` — Phase 5 : Intégrer (étapes 18 à 20, alignement de la codification unique, exemple concret fictif et suite hors modularisation).
- `vue-ensemble.html` — Vue d'ensemble : logigramme complet des cinq phases et quiz de toute la route.

## Pile technique

- HTML, CSS et JavaScript ES natifs (`<script type="module">`), sans framework ni étape de compilation.
- Aucune dépendance à installer : les bibliothèques (`vendor/gsap/`, `vendor/splide/` et `vendor/three/`) et les polices (`fonts/`) sont hébergées localement.

## Commandes utiles

- Lancer la suite de tests (`node:test`) : `node --test`
- Lancer le serveur de prévisualisation local (`http://localhost:8080`) : `node outils/serveur.mjs`

Pour le détail de l'organisation du code et des règles d'évolution, consulter [ARCHITECTURE.md](ARCHITECTURE.md).
