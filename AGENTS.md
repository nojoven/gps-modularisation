# AGENTS.md — Consignes permanentes du site « GPS de la modularisation INNOPIA »

> Antigravity charge ce fichier automatiquement à chaque demande.
> Il prime sur toute autre instruction, sauf si je te dis explicitement le contraire.

---

## 1. Le projet en une phrase

Un site pédagogique statique qui fait comprendre, retenir et respecter le **processus de modularisation INNOPIA** à **tous les responsables de filière de tous les établissements du consortium**, en déconstruisant chaque idée sous leurs yeux, au fil du défilement, comme un moteur dont on verrait les pièces s'écarter pour révéler leur fonctionnement.

### Public
Des professionnels de la formation, d'environ quarante ans en moyenne, compétents dans leur métier mais pas forcément familiers de la gestion de projet ni du vocabulaire du processus. Ils viennent une première fois pour comprendre, puis reviennent chercher une information précise.

### Cadre pédagogique (ce que le site doit obtenir)
1. Les sensibiliser à l'importance de **suivre le processus**.
2. Les rendre capables de **citer les cinq phases** : Cadrer, Concevoir, Identifier, Produire, Intégrer.
3. Leur permettre de **se situer** : retrouver leur rôle et les étapes où ils interviennent.
4. Leur faire mesurer l'importance de **respecter les délais**.

Avant le processus, l'accueil **présente INNOPIA et rappelle tout le projet** : ce qu'est la démarche, pourquoi elle existe et d'où elle vient ; il mène ensuite vers la page **La modularisation**, qui explique ce que l'on construit, ce qui change pour eux, la route des cinq phases et où se situe leur rôle (le site ne présente plus de bloc « Où trouver de l'aide » ni de « Supports d'appropriation »). Un responsable de filière qui arrive sans rien savoir doit comprendre pourquoi on lui demande de suivre ce processus avant qu'on le lui détaille.

### Document de référence sur INNOPIA (prime sur tous les autres)
`sources/INNOPIA-presentation-reference.md` décrit le projet ; ce qu'il contient d'utile au site est rassemblé dans `donnees/innopia.js`. Ce document **n'est pas destiné aux équipes** : n'en recopie rien d'autre que ce qui figure dans `donnees/innopia.js`. Applique ses règles :
- **Les noms.** La démarche s'écrit **INNOPIA**, sans apostrophe, partout dans les textes du site (titre du site compris). **INNOP'IA 2**, avec apostrophe, désigne seulement le projet financé par la Région. Les libellés officiels des rôles et des étapes, repris de l'Excel et du logigramme, restent tels quels.
- **La règle sur l'IA** affichée sur le site est `REGLE_IA` : « L'IA prépare, l'équipe pédagogique décide. » Ne l'écris jamais autrement, et ne présente jamais l'IA au centre du propos.
- **Les lignes rouges** (`LIGNES_ROUGES`) ne sont jamais franchies. Vérifie-les avant chaque compte rendu.
- **Partir de ce que vit le lecteur**, pas de ce que fait le projet : ce qui change pour lui, ce qu'on attend de lui. Valoriser le travail collectif sans l'exagérer. Rassurer sur la place de l'humain. Rester concret ; ne décrire comme fait que ce qui est livré.
- N'affiche **aucun chiffre** de production, de pilotage ou d'impact, aucun calendrier de formations, aucun point encore ouvert.

Ce cadre fixe la destination, pas la quantité de moyens. **Mets des animations, des visualisations, des carrousels, des quiz et des emplacements vidéo partout où ils aident à comprendre**, et nulle part où ils ne font que décorer.

---

## 2. Direction artistique : la route et la vue éclatée

### Le GPS, fil conducteur unique
- Le processus est un **itinéraire**. Les cinq phases sont des **régions** traversées par une route continue, les 20 étapes des **points de passage** numérotés, et les 6 points de contrôle (étapes 5, 8, 11, 15, 18, 20) des **postes de contrôle** en forme de **losange**, comme dans le logigramme officiel.
- Un **marqueur de position** accompagne l'utilisateur : c'est l'élément actif du menu, mis en évidence, et le marqueur GPS posé sur la route. **Pas de redondance** : pas de pastille « Vous êtes ici » en plus du menu, pas de fil d'Ariane sur l'accueil (seulement sur La modularisation, les pages de phase et Vue d'ensemble), pas de durée de lecture.
- Le vocabulaire du GPS sert de repère : itinéraire, étape, alerte trafic (retard), recalcul (correction après un refus), arrivée (mise en exploitation). Le vrai terme métier figure **toujours** à côté de la métaphore.
- Un recalcul d'itinéraire ne contourne **jamais** un poste de contrôle.

### La vue éclatée, procédé visuel principal
Chaque concept, chaque phase et chaque étape importante se présente d'abord **fermé**, sous la forme d'un bloc compact et lisible, puis **s'ouvre au défilement ou au clic** : les pièces s'écartent, se nomment, se relient par des traits, et l'on comprend de quoi le tout est fait. Ce procédé s'applique par exemple :
- à une **phase**, qui s'éclate en ses étapes ;
- à une **étape**, qui s'éclate en porteur, actions, moyens, livrable, critère de sortie et relais ;
- au **tableau de modularisation**, qui s'éclate en ses feuilles (0 à 6, feuilles modules, POSI, EVAL) ;
- à la **formation**, qui s'éclate en blocs, puis en modules, chaque module s'ouvrant sur ses compétences, ses objectifs, son positionnement et son évaluation ;
- au **dossier RESSOURCES**, qui s'éclate en son arborescence (BC, modules, OP, présentiel, distanciel capsules et non capsules, puis disciplines) ;
- à la **codification unique**, dont les trois occurrences (tableau, import, LMS) viennent s'aligner.

### « Du même parcours pour tous au parcours de chacun », modèle mental de la page La modularisation
Sur la page **La modularisation** (`modularisation.html`), l'animation « Du même parcours pour tous au parcours de chacun » (`#comprendre-modularisation`) montre sur trois apprenants fictifs (« Apprenant 1 » à « Apprenant 3 ») et six modules génériques (`M1` à `M6`) comment une formation organisée en blocs et modules reliés passe d'un parcours unique à des itinéraires différenciés vers la même certification (quatre états distingués par pictogramme, motif et couleur : à suivre, acquis constaté, à renforcer, non suivi). Ce visuel explique *ce qu'on construit*, et la route *comment on y arrive*.

### Inspirations, pas modèles
Les sites de l'équipe (« INNOP'IA · Prise en main », première version du GPS) et le kit de lancement HTML sont des **sources d'inspiration**. Ne les recopie pas : fais mieux, en restant plus lisible, plus guidant et plus cohérent avec la route et la vue éclatée. Ce qu'on en garde : la carte « le principe à retenir », les mises en situation concrètes, une palette indigo et orange. Ce qu'on améliore : des retours d'erreur qui expliquent, un sens jamais porté par la seule couleur, des colonnes assez larges pour éviter un texte haché, et une navigation libre.

### Un site vivant, jamais fade (règles vérifiables)
La première version de l'accueil était **fade** : texte à gauche et moitié droite vide, une grille de cartes blanches identiques, une seule couleur, aucun visuel, aucune trace de la route. Ces règles l'interdisent :
1. **Une couleur par phase.** Applique la palette du [système visuel](#système-visuel) pour reconnaître chaque phase de la route au quiz.
2. **Les phases ne sont jamais une grille de cartes.** Elles forment une **route** : horizontale sur grand écran, verticale sur mobile, avec cinq arrêts numérotés, les postes de contrôle en losange à leur vraie place, et le marqueur GPS.
3. **Chaque section a un visuel** qui explique : schéma SVG animé, illustration, pictogrammes. Aucune section faite de texte seul.
4. **Du rythme.** Alterne blanc, fond de page #F8F8FC et teinte de phase claire pour distinguer les sections voisines. Réserve une section sombre #3730A3 par page au message essentiel, selon les [règles de contraste](#actions-alertes-et-contrastes).
5. **Un en-tête de page qui remplit l'écran** : le haut de l'accueil occupe au moins 80 % de la hauteur visible, texte d'un côté, visuel animé de l'autre (la route qui se dessine), et un fond discret de carte (courbes de niveau ou quadrillage, en SVG ou CSS, très faible opacité). Aucune moitié d'écran vide.
6. **Une typographie affirmée.** Suis l’[échelle des titres](#échelle-des-titres-et-libellés-de-schéma) et traite les numéros d’étape comme des repères graphiques pour faciliter le balayage de la page.
7. **De la profondeur et de la matière** : ombres en couches douces, coins arrondis cohérents, états de survol animés, un jeu de pictogrammes SVG maison au trait uniforme (un par phase et par notion clé).
8. **Contrôle visuel** : avant chaque compte rendu, fais deux captures (1440 px et 390 px de large) et vérifie point par point ces sept règles. Dis-moi lesquelles ne sont pas encore tenues.

## Système visuel

### Palette des phases

Utilise les quatre variantes de chaque phase selon le support et associe toujours la couleur au numéro et au nom pour que la route reste compréhensible en niveaux de gris. Les couleurs de phase désignent exclusivement une phase, sauf pour les niveaux de formation repris d’Intégrer (bloc, module, objectif et activité dans cet ordre), afin de conserver un seul code pédagogique.

| Phase | Tracé | Texte sur clair | Fond | Tracé sur sombre |
| --- | --- | --- | --- | --- |
| 1 · Cadrer | #2563EB | #1D4ED8 | #E8EFFE | #93B4FB |
| 2 · Concevoir | #047857 | #047857 | #E3F6EE | #6EE7B7 |
| 3 · Identifier | #C026D3 | #A21CAF | #FAE8FC | #F0ABFC |
| 4 · Produire | #E11D48 | #BE123C | #FDE8EC | #FDA4AF |
| 5 · Intégrer | #65A30D | #3F6212 | #EEF5E0 | #BEF264 |

### Couleurs des rôles et contours

Fais correspondre `--role-<id>-trait` et `--role-<id>` aux champs `trait` et `couleur` de `donnees/processus.js` et écris le nom du rôle pour identifier le même porteur dans toutes les vues.

| Rôle | Trait | Fond |
| --- | --- | --- |
| Commanditaire | #475569 | #DCE1E8 |
| Pilote de programme | #1F4E8C | #D3E2F6 |
| Ingénieur modularisation | #4D6B12 | #E3EEC6 |
| Expert métier | #7A5A36 | #EEE2CF |
| Équipe pédagogique | #6D4C9F | #E7DEF6 |
| Contrôleur qualité pédagogique | #756400 | #FAF0B0 |
| Concepteur numérique | #1F6F4A | #CDEBDA |
| Gestionnaire LMS | #A3245E | #F9D5E6 |
| Administrateur pédagogique INNOPIA | #8E3B46 | #F6D9DC |

Place `data-teinte` et le contour complet de 2 px sur la carte ou la fiche elle-même et limite le bandeau à un filet inférieur de 1 px pour rendre les limites du rôle visibles sans doubler le cadre.

### Actions, alertes et contrastes

- Limite l’indigo (#4F46E5, #3730A3, #818CF8, #EFEFFE) aux actions, à la navigation, au GPS, aux repères en cours (tableau, voiture, départ) et aux sections sombres pour que les commandes se détachent des supports.
- Préserve les supports inactifs de la 9.27 (sous-tracé de route, frise, traverses, bornes, tirets du module non suivi, axe et relais ordinaires des couloirs) avec #7A7A94 ou #4E4E60 pour laisser la couleur à l’explication. N’ajoute aucun rail, axe ou tracé ordinaire indigo. Les socles et la chaussée 3D peuvent garder #EFEFFE pour séparer les voies du fond.
- Réserve l’orange #F17127 aux pictogrammes, badges, cadres et tracés d’alerte, de retard ou de contrôle, avec #B4500F pour le texte orange sur blanc ou #FEF8F4, car l’orange vif est trop clair pour le texte sur blanc.
- Réserve l’encre #191929 au texte, utilise le gris secondaire #4E4E60 pour le texte courant sur fond clair et exige au moins 7:1 pour les deux afin de faciliter la lecture. Exclus le cyan pour éviter une couleur sans fonction définie.
- Sur les sections sombres #3730A3 et le pied bleu nuit #12123A, sépare les cartes par un fond #312E81 et garde textes, boutons et liens clairs pour éviter les superpositions indigo sur indigo.
- Vérifie un contraste d’au moins 4,5 pour le texte et de 3 pour les traits indispensables sur le fond réel afin que l’éclairage, l’opacité et les états interactifs ne fassent pas disparaître l’information.

### Itinéraires et scènes Three.js

- Associe « Apprenant 1 » au rond indigo #4F46E5, « Apprenant 2 » au carré ocre #756400 et « Apprenant 3 » au triangle bordeaux #8E3B46 dans le SVG, le repli HTML et la 3D pour distinguer les voies même sans couleur. Réserve les pointillés à la proposition du temps 4 pour préserver ce signal.
- Exige un écart CIEDE2000 d’au moins 20 entre voies et de 15 entre les voies 2 et 3 et chacun des cinq tracés de phase et l’orange #F17127 pour séparer les parcours du processus. La voie 1 reprend l’indigo d’action malgré sa proximité avec Cadrer.
- Dans Three.js, exclus les couleurs de rôle, l’orange et le losange pour éviter de suggérer un porteur ou un contrôle. Seules les voies 2 et 3 de la formation éclatée empruntent deux traits de rôle, car ce trio respecte les écarts retenus sans reprendre le violet de l’équipe pédagogique nommée dans la légende.
- Réserve les confettis aux cinq tracés de phase et à l’indigo pour célébrer le parcours sans attribuer la réussite à un rôle.

### Échelle des titres et libellés de schéma

Utilise Source Serif 4 en gras et les cinq variables de `css/variables.css` sans taille locale concurrente pour conserver une hiérarchie régulière à toutes les largeurs.

| Variable | Usage | Minimum et maximum à 16 px par rem |
| --- | --- | --- |
| `--taille-h1-accueil` | Titre de l’accueil | 36 à 56 px |
| `--taille-h1-page` | Titre des autres pages | 36 à 48 px |
| `--taille-h2` | Section | 28,8 à 38 px |
| `--taille-h3` | Sous-section | 23 à 28 px |
| `--taille-h4` | Détail ou carte | 20 à 22 px |

- Compose le texte en Source Sans 3, avec `--taille-texte` de 17 à 19 px, `--taille-petit` à 17 px au moins, des chapeaux plus grands et des lignes proches de 70 caractères pour faciliter la lecture continue.
- Réserve les 14 à 16 px aux badges et surtitres en capitales et garde les onglets et l’interrupteur à 16 px au moins pour rendre les commandes lisibles.
- Seule exception, décidée par écrit le 21/12/2026 : la mention d'IA générative d'une vidéo s'écrit à 10 px (`--taille-mention-ia`). Aucun autre texte ne descend sous 14 px.
- Mesure les libellés de schéma après toute mise à l’échelle, y compris celle du SVG, et recompose la vue avant de descendre sous 14 px effectifs pour éviter de réduire le texte avec le dessin.

### Trois styles d’éléments cliquables et leurs états

1. **Bouton principal.** Utilise un fond indigo, un texte blanc et un fond plus foncé au survol pour faire ressortir l’action principale.
2. **Bouton secondaire.** Utilise un contour indigo, un texte indigo foncé, un fond blanc puis #EFEFFE au survol pour rendre les autres commandes visibles sans concurrencer l’action principale.
3. **Lien.** Souligne le lien dans le texte, accentue-le au survol et signale les cartes-liens par une flèche et un relief au survol pour annoncer le déplacement avant le clic.

- Marque le focus clavier par un contour contrasté de 3 px décalé de 3 px et la pression par un relief intérieur afin de montrer la cible et de confirmer le geste.
- Signale la sélection par un repère visible et l’état accessible approprié et rends l’indisponibilité explicite par un contour en tirets et un état désactivé lisible pour distinguer ces états sans la seule couleur.
- Donne à chaque cible au moins 24 × 24 px sur ordinateur et 44 × 44 px sur mobile pour limiter les activations involontaires.

### Éléments flottants et révélations au défilement

À 640 px et moins, le logigramme de Vue d’ensemble affiche une seule phase. Les cinq boutons indiquent la sélection par `aria-pressed`. Le premier affichage suit la première étape du rôle ou la phase 1. Une étape demandée par lien ou par le sommaire ouvre sa phase. Au-delà, les cinq rangées restent visibles.

- Réserve aux commandes une marge ou une ligne dans le flux et vérifie leurs boîtes sur tout le défilement de 320 à 1 920 px afin qu’aucun flottant ne recouvre titre, lien, bouton, schéma, paragraphe ou réponse.
- Affiche le contenu dès son rendu et limite la première apparition hors écran à un fondu facultatif de 300 ms et 8 px au maximum, sans départ invisible ni masquage au retour, pour que la lecture reste immédiate.
- Supprime le fondu pour le contenu déjà visible, le mouvement réduit ou l’interrupteur désactivé et lance les séquences explicatives sur commande pour laisser le lecteur choisir son rythme.

### En-tête et navigation

- **En-tête commun** : barre fixe sur une ligne à huit onglets (`Accueil`, `Modularisation`, `1. Cadrer` à `5. Intégrer`, `Vue d'ensemble`), avec menu repliable jusqu'à 1 386 px, logos Région Normandie et CCI Normandie dans l'en-tête à partir de 1 755 px (dans le menu mobile en dessous), et logo INNOPIA à 40 px de haut jusqu'à 1 599 px (44 px à partir de 1 600 px).
- **Largeur** : conteneur principal de 1 200 px, élargi à `min(1760px, 100vw - 2 × 96px)` à partir de 1 600 px de large (sections, en-tête et pied alignés), la place gagnée allant aux visuels.

---

## 3. Pile technique (non négociable)

- **HTML, CSS et JavaScript vanille** en modules ES (`<script type="module">`). Aucun framework, aucune compilation, aucun TypeScript, aucun `npm install` pour faire tourner le site.
- Bibliothèques **hébergées localement**, avec un **numéro de version exact** (jamais `latest`), importées par chemin relatif (aucune importmap, aucun CDN, aucun serveur tiers) :
  - **GSAP** `3.15.1` dans `vendor/gsap/`, avec ScrollTrigger, MotionPathPlugin et DrawSVGPlugin (Flip si utile, copié de la même version) : vues éclatées au défilement, route qui se dessine, marqueur qui avance, relais d'un livrable.
  - **Three.js** `0.187.0` dans `vendor/three/` fait partie du chantier. Une seule scène par page. Une scène 3D ne se justifie que si elle fait comprendre ce que le plat montre mal. Le socle `js/animations/scene-3d.js` diffère l'import local jusqu'à l'entrée à l'écran, avec WebGL 2, au moins 1 024 px de largeur et les animations autorisées par le site et le système. Conserve le repli SVG tant que la 3D n'est pas prête ou si une condition manque. Suspends le rendu hors écran et quand l'onglet est masqué. Libère les ressources à l'arrêt et à la sortie de page.
  - **Splide** `4.1.4` dans `vendor/splide/` : carrousels accessibles.
  - **Polices** Source Sans 3 et Source Serif 4 en `.woff2` dans `fonts/` (avec leur licence `OFL.txt`), déclarées par `@font-face` locaux dans `css/fonts.css` (`font-display: swap`).
- **Pas de htmx, pas de jQuery, pas d'autre bibliothèque** sans mon accord écrit. Pour charger un fichier : `fetch()` natif.
- **CSS optimisé et animé** :
  - toutes les valeurs (couleurs, espacements, rayons, ombres, durées, courbes d'accélération) sont des **variables CSS** dans `css/variables.css` ;
  - on n'anime que `transform` et `opacity`, jamais `width`, `height`, `top` ou `left` ; `will-change` seulement pendant l'animation ;
  - les micro-interactions (survol, focus, apparition d'une carte, bouton pressé) se font en **CSS pur** (`transition`, `@keyframes`), et GSAP prend le relais pour les séquences et le défilement ;
  - `content-visibility: auto` sur les longues sections ; images en `loading="lazy"` avec dimensions déclarées ;
  - des fichiers CSS modulaires par composant ou section dans `css/composants/` (400 lignes au plus chacun), chargés dans un ordre explicite, aucune règle dupliquée, aucun `!important`.
- **Huit pages HTML, pas une de plus** : l'accueil, La modularisation (`modularisation.html`), une page par phase et Vue d'ensemble (`vue-ensemble.html`), reliées par des liens classiques. Cela fonctionne tel quel sur GitHub Pages. Ne crée aucune autre page sans mon accord écrit.
- Stockage : `localStorage` pour la progression, les scores et les préférences, `sessionStorage` pour le rôle suivi dans l'onglet, toujours dans un `try/catch`, avec une phrase indiquant que rien n'est synchronisé entre appareils.
- Aucune donnée personnelle, aucun compte, aucune API payante, aucun traceur.

---

## 4. Arborescence

```
LES HUIT PAGES DU SITE
index.html                       Accueil : haut de page, INNOPIA en bref, section sombre
                                 Pourquoi INNOPIA, repères 2022-2029 et Ce qu'INNOPIA n'est pas,
                                 puis appel vers La modularisation
modularisation.html              La modularisation : entrée (« Votre destination » + Fiche de route),
                                 quatre raisons de transformer une formation, « Du même parcours
                                 pour tous au parcours de chacun », ce qui change pour vous (section
                                 sombre), la route des 5 phases et « Où suis-je ? » (sélection temporaire
                                 d'une étape, d'un rôle ou d'une phase, fiche de rôle et suivi explicite
                                 dans les phases et la vue d'ensemble), votre mission et la vidéo
                                 « La modularisation » qui la termine, puis départ vers Cadrer
phase-1-cadrer.html              Étapes 1 à 3, avec la section sur les délais
phase-2-concevoir.html           Étapes 4 à 8
phase-3-identifier.html          Étapes 9 à 12
phase-4-produire.html            Étapes 13 à 17
phase-5-integrer.html            Étapes 18 à 20, l'exemple concret (formation importée fictive),
                                 mention sur le déploiement commercial hors modularisation
                                 (`DEPLOIEMENT`), puis départ vers Vue d'ensemble
vue-ensemble.html                Vue d'ensemble : entrée sombre, bandeau de suivi, logigramme complet
                                 avec les mentions « Votre étape », fiche du rôle suivi et quiz de toute la route
Le même bandeau sur les cinq phases et Vue d'ensemble permet de choisir, changer ou arrêter
le suivi dans l'onglet. Les liens précédent et suivant parcourent les interventions du rôle
entre les phases, puis mènent à Vue d'ensemble après sa dernière étape.
Il n'y a PAS de page séparée pour les rôles ou la boîte à outils :
ces contenus sont des sections des huit pages. Le site ne présente plus « Où trouver de l'aide »
ni « Supports d'appropriation » (`ACCOMPAGNEMENT` reste conservé dans `donnees/innopia.js`).
L'action principale de l'accueil mène à La modularisation. Sur cette page, le premier
bouton mène à #route-et-role et le dernier à Cadrer.

Chaque phase présente l'entrée avec la route et le suivi, la vidéo si elle existe,
le logigramme, les fiches et les relais, puis l'explication propre à la phase.
Viennent ensuite le principe à retenir, le kit, la bande dessinée éventuelle (`donnees/bandes-dessinees.js`), le quiz et la navigation. Sur Intégrer,
l'exemple concret suit l'explication et « Et ensuite ? » suit le quiz.
Le kit réunit une liste compacte des pièces utiles à la phase et, si elle comporte
des modèles de mails, un carrousel réservé à ces mails.

LES AUTRES FICHIERS
donnees/processus.js             Étapes, rôles, phases (tiré de l'Excel — NE PAS MODIFIER sans accord)
donnees/kit.js                   Livrables, critères, métadonnées des mails, risques (tiré du kit — idem)
donnees/couloirs.js              Intitulés des couloirs du dossier dans Vue d’ensemble
donnees/responsabilites.js       Décisions, responsabilités et validations sourcées des fiches de rôle
donnees/mails.js                 Corps complets des mails M1 à M9 (mot pour mot depuis le kit — idem)
donnees/quiz.js                  Banque de questions sourcées
donnees/rotations.js             La définition de la rotation (conservée en référence)
donnees/innopia.js               La présentation d'INNOPIA pour l'accueil (tiré du document de référence — idem)
donnees/page-modularisation.js   Textes validés propres à `modularisation.html` (source et date en en-tête)
donnees/medias.js                Vidéos et images : adresse, légende, transcription
js/pages/                        Points d'entrée des pages (`accueil.js`, `modularisation.js`, `phase.js`, `vue-ensemble.js`)
js/logique/                      Fonctions pures, sans DOM, toutes testées
js/vues/                         Code qui touche le DOM, le plus mince possible (≤ 300 lignes)
js/animations/                   GSAP, Three.js, une animation par fichier (≤ 300 lignes)
css/                             variables.css, fonts.css, base.css, animations.css, composants/*.css (≤ 400 lignes)
medias/                          Images, vidéos légères, sous-titres .vtt
tests/                           Tests unitaires (node:test)
outils/                          serveur.mjs (serveur local) et version.mjs (version ?v= unique)
ARCHITECTURE.md                  Carte du code publiable (< 100 lignes)
sources/                         Documents internes : à LIRE, JAMAIS à publier ni à copier dans le site
```

---

## 5. Données : règles absolues

- Tout numéro, intitulé, rôle, action, moyen, livrable, critère de sortie, relais ou point de contrôle **vient de `donnees/`**. Rien en dur dans le HTML.
- **N'invente aucun rôle, document, délai, chiffre ou règle.**
- **Le site concerne toutes les formations du consortium (plusieurs dizaines), jamais une formation en particulier.** Aucune formation précise ne sert d'exemple chiffré.
- **Aucune durée, aucun calcul d'heures, aucun simulateur de calendrier** : n'affiche jamais qu'une étape, une phase, un module ou une formation dure tant de temps, ni ne le fais calculer à l'utilisateur. On ne le sait pas pour les autres formations. Pour parler des délais, montre l'**ordre** et les **dépendances** (une étape attend la précédente, un retard se répercute sur toutes les suivantes), jamais des jours, des semaines ou des dates.
- **Aucune durée de lecture** sur aucune page.
- **Aucune rubrique « Points à clarifier », aucun badge « À confirmer » sur le site.** `POINTS_OUVERTS` est à usage interne : tant qu'un point n'est pas tranché, affiche pour l'étape concernée uniquement ce que dit l'Excel officiel (sans son point d'interrogation), ne prends pas parti, et n'affiche rien de ce qui reste incertain (par exemple, n'affirme pas qu'il existe une revue de validation à l'étape 18, ni que le parcours EVAL est saisi à l'étape 19 : écris « et, s'il est retenu, le parcours d'évaluation », comme le kit). Signale-moi ces points dans tes comptes rendus.
- Corps des mails M1 à M9 et textes détaillés du kit : à recopier **mot pour mot** depuis `sources/Kit_lancement_modularisation_INNOPIA2_v2.html` dans `donnees/`, sans reformuler.
- **La rotation** : le site n'explique plus la rotation ; si le mot apparaît, il garde sa définition exacte (`donnees/rotations.js` : période de **3 semaines**, **1 semaine à l'école et 2 semaines en entreprise**, appelée **« Stage »** dans l'onglet « 4. ORDONNANCEMENT HORAIRE » du tableau de modularisation).
- Plages : Cadrer 1-3, Concevoir 4-8, **Identifier 9-12**, **Produire 13-17**, Intégrer 18-20 (le processus de modularisation s'arrête à l'étape 20 ; le déploiement commercial qui suit est conduit par d'autres équipes).

---

## 6. Ergonomie : les critères de Bastien et Scapin appliqués

| Critère | Règle concrète sur ce site |
|---|---|
| **Guidage — incitation** | L'élément actif du menu et le marqueur sur la route ; un fil d'Ariane sur les pages de phase ; « Question 3 sur 8 » dans les quiz ; aucune durée de lecture ; chaque bouton dit ce qu'il fait (« Valider ma réponse », jamais « OK »). |
| **Guidage — groupement et distinction** | Distingue les zones de lecture, d’action et de retour selon le [système visuel](#système-visuel). |
| **Guidage — feedback immédiat** | Toute action produit une réponse visible en moins de 0,1 s : bouton pressé, réponse cochée, progression mise à jour. |
| **Guidage — lisibilité** | Applique les [contrastes](#actions-alertes-et-contrastes) et l’[échelle des titres](#échelle-des-titres-et-libellés-de-schéma). Évite les colonnes étroites et les paragraphes en capitales. |
| **Charge de travail — brièveté** | Une idée par écran ; l'explication simple d'abord, le détail dans « En savoir plus ». Au plus deux actions pour atteindre n'importe quelle étape depuis le menu. |
| **Charge de travail — densité** | Jamais plus de 3 à 5 éléments nouveaux à la fois. On ne demande pas à l'utilisateur de retenir une information d'un écran à l'autre : le rappel est affiché. |
| **Contrôle explicite — actions explicites** | Dans un quiz, choisir une réponse ne la valide pas : un bouton « Valider ma réponse » le fait. Aucune page ne change sans action de l'utilisateur. |
| **Contrôle explicite — contrôle utilisateur** | Toute animation se met en pause, se rejoue et se passe. Les six routes de l'accueil et des cinq phases sont dispensées du bouton « Passer l'animation » car elles ont une pause et ne cachent aucune information. Un interrupteur global « Réduire les animations » existe en plus du réglage du système. Le défilement n'est jamais détourné. |
| **Adaptabilité — flexibilité** | Navigation libre : aucune phase verrouillée. On peut entrer par la carte, par le menu, par son rôle ou par le quiz. |
| **Adaptabilité — expérience** | Deux niveaux : « L'essentiel » (parcours guidé) et « Accès direct » (sommaire de toutes les étapes, recherche par numéro). |
| **Gestion des erreurs — protection** | Effacer toute sa progression demande une confirmation. Recommencer un quiz se fait en un clic, mais un bandeau « Annuler » permet de revenir en arrière pendant 8 secondes. |
| **Gestion des erreurs — qualité des messages** | Après une mauvaise réponse : la bonne réponse, la raison, et le lien vers l'étape concernée. Ton neutre, ni reproche, ni humour, ni « Raté ! ». Le sens n'est jamais porté par la couleur seule (icône et texte). |
| **Gestion des erreurs — correction** | Avant de valider, on peut changer de réponse. Après une erreur, « Réessayer cette question » est proposé. |
| **Homogénéité / cohérence** | Le même gabarit pour toutes les pages de phase, la même place pour les mêmes boutons, les mêmes mots pour les mêmes choses (on ne dit pas tantôt « contrôle », tantôt « jalon »). |
| **Signifiance des codes et dénominations** | Conserve le losange de contrôle, les intitulés officiels et les codes du [système visuel](#système-visuel). |
| **Compatibilité** | Le vocabulaire des utilisateurs et du processus (Planner, Teams, Loop, LMS, feuilles 0 à 6, POSI, EVAL) ; dates au format jj/mm/aaaa ; ordre des étapes identique au logigramme. |

---

## 7. Les quiz

- **Un quiz à la fin de chaque page de phase**, et un **quiz de toute la route** en fin de page Vue d'ensemble (`vue-ensemble.html`). Questions tirées de `donnees/quiz.js`, propositions mélangées à chaque partie.
- Deux formes de questions : la question directe (« Qui valide en premier… ? ») et la **mise en situation** sur la route (« Vous êtes à l'étape 5. L'expert métier ne répond pas depuis huit jours. Que faites-vous ? »). Les mises en situation sont écrites dans `donnees/quiz.js`, avec leur source.
- Déroulé d'une question : l'utilisateur choisit, peut changer d'avis, puis clique sur « Valider ma réponse » ; le site affiche aussitôt si c'est juste, la bonne réponse, l'explication, la source et un lien vers l'étape.
- **Recommencer le quiz en un clic**, toujours visible, avec un bandeau « Annuler » de 8 secondes.
- **Animation de réussite** : à chaque bonne réponse, le marqueur avance d'un point de passage sur une mini-route. Quand le quiz est réussi (seuil réglable en un seul endroit du code, 80 % par défaut), le véhicule franchit la ligne d'arrivée, la route s'illumine aux couleurs des cinq phases et des confettis aux couleurs du [système visuel](#itinéraires-et-scènes-threejs) retombent. Avec les animations réduites, un message et une icône statiques remplacent l'animation.
- En dessous du seuil : le score, la liste des questions à revoir avec un lien vers chaque étape, et « Recommencer ».
- Le meilleur score de chaque quiz est mémorisé. Aucun classement, aucune certification.

---

## 8. Animations

- Chaque animation a un seul bouton de lecture. Il porte « Lancer l'animation » à l'arrêt, en pause ou à la fin, et « Mettre en pause l'animation » pendant la lecture.
- Chaque animation **explique** quelque chose ; si on ne sait pas dire quoi, on la supprime.
- Suis les [règles de révélation](#éléments-flottants-et-révélations-au-défilement) et utilise `gsap.matchMedia()` pour basculer proprement entre les modes de lecture et permettre de rejouer ou suspendre chaque séquence.
- Aucune information n'est transmise **seulement** par une animation, une couleur ou une vidéo : il existe toujours un texte équivalent.
- Fluidité visée : 60 images par seconde sur un ordinateur de bureau ordinaire. Aucune animation ne bloque la lecture.
- Jamais de défilement détourné (vitesse ou sens du défilement modifiés) ni de parallaxe. Un épinglage reste court, moins d'une hauteur d'écran, et ce qui est apparu au défilement reste affiché.
- Une animation en plusieurs temps avance au clic ou au clavier, temps par temps ; elle ne s'enchaîne seule qu'après « Lancer l'animation ».
- On anime ce qui change (un relais, un état) ; ce qui reste stable reste immobile.

---

## 9. Vidéos et images

- Un composant réutilisable `js/vues/video.js` lit un fichier mp4 local (moins de 50 Mo, sous-titres `.vtt`) et affiche une transcription dépliable. Aucune vidéo n'est hébergée ailleurs que sur le site.
- La section vidéo reste masquée tant que `src` vaut `null`. Pour la faire apparaître, renseigne `src`, `sousTitres` et `transcription` dans `donnees/medias.js`.
- Toutes les vidéos et images sont déclarées dans `donnees/medias.js`. Pour en ajouter une, je modifie seulement ce fichier.

---

## 10. Qualité et maintenabilité du code

- **Commentaires en français**, clairs : un en-tête par fichier (son rôle), une JSDoc par fonction exportée (ce qu'elle fait, paramètres, valeur renvoyée), un commentaire avant chaque bloc dont l'intention n'est pas évidente. On commente le *pourquoi*.
- **Noms en français**, explicites (`etapesDuRole`, `pied-page.js`, pas `f2` ni `utils.js`).
- **Tailles maximales (vérifiées par `tests/qualite.test.js`)** :
  - **CSS** : au plus **400 lignes** par fichier dans `css/` ; découper par composant ou section dans `css/composants/`.
  - **JavaScript** : au plus **300 lignes** par fichier dans `js/` ; **une responsabilité par fichier** (ex. en-tête et pied séparés, rendu HTML pur séparé du contrôleur d'état).
- **Où ranger quoi** (voir aussi `ARCHITECTURE.md`) :
  - Données officielles : `donnees/` (ne jamais modifier sans accord explicite, ne jamais supprimer une donnée pour faire passer un test).
  - Logique métier pure et testable sans DOM : `js/logique/`.
  - Rendu DOM et interactions : `js/vues/`.
  - Séquences GSAP ou Three.js : `js/animations/`.
  - Points d'entrée de page : `js/pages/`.
  - Styles partagés et modules par composant : `css/` et `css/composants/`.
  - Fichiers temporaires, scripts d'audit et captures : **toujours hors du dossier du site**.

---

## 11. Tests : toujours joués

Tout test qui lit un fichier normalise les fins de ligne, pour réussir aussi sous Windows.

- Tests avec `node:test` et `node:assert/strict`, **sans aucune dépendance**, dans `tests/*.test.js`.
- **Chaque fonction de `js/logique/` a ses tests**, cas limites compris.
- **Après chaque modification, lance `node --test` et montre-moi le résultat.** Ne me présente jamais un travail dont les tests échouent. Ne modifie jamais un test pour le faire passer sans mon accord.
- `tests/contraste.test.js` vérifie que les couleurs de `css/variables.css` utilisées pour du texte atteignent au moins 4,5:1 (et 7:1 pour le texte courant/secondaire).
- `tests/version.test.js` garantit un numéro `?v=` unique partout sur le site. Pour changer de version anti-cache en une commande : `node outils/version.mjs <X.Y>` (source unique `VERSION_SITE` dans `outils/version.mjs` ; sans argument, le script vérifie l'alignement).
- `tests/qualite.test.js` vérifie les tailles maximales (CSS ≤ 400 lignes, JS ≤ 300 lignes), l'absence de fichier JS orphelin et d'export JS inutilisé, et la cohérence des exports de `donnees/` (avec liste blanche explicite des données conservées volontairement).
- Les tests sont rejoués sur GitHub à chaque envoi (`.github/workflows/deploiement.yml`) : le site n'est publié que si tout passe.
- Node.js est installé en version portable sur ce poste : utilise le chemin que je t'indique.

---

## 12. Méthode de travail

1. Une tâche par lot. Chaque lot arrive par une consigne qui nomme la branche de départ, la branche de travail `codex/…` et la branche visée par la pull request.
2. Lis d'abord ce fichier, puis chaque fichier avant de le modifier. Si une consigne est ambiguë, contradictoire ou impossible, ou si une source manque, signale-le dans la pull request au lieu de contourner ou d'inventer. Si la consigne demande un plan, présente-le avant d'écrire du code.
3. À la fin de chaque lot :
   - lance `node --test` et recopie son résultat exact dans la pull request ;
   - lance `node outils/serveur.mjs`, vérifie les pages touchées et leur console dans un navigateur, fais les captures demandées, puis arrête le serveur ;
   - applique la liste de nettoyage de fin de lot :
     1. aucun code mort, aucune règle CSS orpheline, aucun export JS inutilisé ;
     2. aucun fichier ni image inutilisé (sauf fichiers conservés volontairement en réserve et signalés dans `ARCHITECTURE.md`) ;
     3. version anti-cache `?v=` alignée partout via `node outils/version.mjs` ;
     4. `ARCHITECTURE.md` à jour (< 100 lignes, sans chemin local ni nom de personne) ;
     5. `tests/qualite.test.js` et `tests/securite.test.js` verts dans `node --test` ;
   - décris dans la pull request les fichiers créés, modifiés et supprimés, avec leur nombre de lignes, et tout point douteux.
4. Ne crée aucun bouton ou lien qui ne mène nulle part.
5. Git : ne pousse jamais sur `main`, `dev` ni `three`, et ne fusionne jamais : la fusion revient au responsable du site, après relecture. N'ajoute à Git que des fichiers nommés explicitement (jamais `git add -A`, `git add .` ni `git add -f`), et jamais `JOURNAL.md`, `JOURNAL-archive.md`, `PASSATION.md` ni `sources/`. Ne modifie `.github/` que si la consigne le demande.

---

## 13. Sécurité (vérification permanente à chaque étape)

À chaque modification, avant tout commit ou compte rendu, assure-toi qu'aucun fichier du dépôt ne contient de code malicieux, problématique ou dangereux pour le site, les utilisateurs, le poste ou l'entreprise :
- **Aucune exécution dynamique ni injection** : jamais d'`eval`, `new Function`, `document.write`, `javascript:`, gestionnaires HTML inline (`onclick=`, `onerror=`, `onload=`), ni `<script>`/`<foreignObject>` dans les SVG ; toute donnée insérée en HTML passe par `echapperHtml` et toute URL média (`js/vues/video.js`) est validée.
- **Zéro serveur tiers, zéro traceur, zéro fuite** : aucun `fetch`/`XHR`/`WebSocket`/`sendBeacon` caché, aucun cookie, aucune donnée personnelle, **aucun domaine externe autorisé** dans les fichiers publiés (GSAP, Splide et les polices Source Sans 3 / Source Serif 4 sont hébergés localement dans `vendor/` et `fonts/`), aucun chemin local Windows ni secret/jeton, et `sources/`, `PASSATION.md`, `JOURNAL.md` strictement exclus du dépôt.
- **CSP stricte sans script en ligne** : les huit pages HTML déclarent `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'` et chargent leurs scripts par `<script type="module" src="...">` (aucun script en ligne ni `importmap`).
- **Outils locaux sûrs** : `outils/serveur.mjs` écoute uniquement sur `127.0.0.1`, interdit la traversée de chemin (`path.relative`) et bloque les fichiers cachés et dossiers internes.
- **Garde-fou automatisé** : `tests/securite.test.js` est exécuté à chaque `node --test` (en local et dans GitHub Actions avant toute publication) ; ne le contourne ni ne l'affaiblis jamais sans accord explicite.

---

## 14. Performances

- Mesurer avant de corriger : Chrome, onglet Réseau, cache désactivé, 4G lente ; onglet Performance. Penser aux postes modestes et aux autres navigateurs que Chrome.
- Three.js est chargé seulement sur la page qui s'en sert et seulement à l'entrée à l'écran (WebGL, 1 024 px au moins, animations autorisées) ; une scène par page ; rendu suspendu hors écran et onglet masqué ; ressources libérées ; densité de pixels plafonnée à 1,5.
- N'animer que transform et opacity ; CSS pour les effets simples, GSAP pour les séquences orchestrées.
- Générer avec `node outils/precharger.mjs` les `modulepreload` versionnés du point d’entrée et de tous ses imports statiques. Exclure les imports dynamiques. La commande de changement de version régénère ces liens.
- Précharger avec `as="font"` et `crossorigin` les seules polices WOFF2 utilisées dans le premier écran. Déclarer `font-display: swap`.
- Respecter les [limites des révélations au défilement](#éléments-flottants-et-révélations-au-défilement) pour garantir une lecture immédiate.
- Préparer quiz, carrousels, vidéo et contrôleur 3D avec IntersectionObserver à 600 px de l’écran. Attendre la visibilité effective avant de charger Three.js. Vidéos sans téléchargement avant le clic.
- Déclarer la largeur et la hauteur des images et utiliser `loading="lazy"` sous la première fenêtre.
