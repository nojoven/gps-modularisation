# Architecture — GPS de la modularisation INNOPIA

Site pédagogique statique en HTML, CSS et JavaScript ES natifs (sans framework ni compilation), autonome hors ligne (bibliothèques et polices locales, politique CSP stricte).

## Où se trouve quoi

| Emplacement | Rôle |
|---|---|
| `index.html`, `modularisation.html`, `phase-1-cadrer.html` … `phase-5-integrer.html`, `vue-ensemble.html` | Les **huit pages** du site (coquilles HTML légères, zéro script en ligne). |
| `donnees/` | **Source de vérité unique** : `processus.js` (phases, 20 étapes, 9 rôles), `couloirs.js` (intitulés des couloirs), `responsabilites.js` (décisions et validations sourcées), `kit.js` (livrables, métadonnées des mails, fiches), `mails.js` (corps complets M1–M9), `innopia.js` (présentation, centres, `DEPLOIEMENT`), `page-modularisation.js` (contenus validés de `modularisation.html`), `rotations.js`, `quiz.js`, `medias.js`, `bandes-dessinees.js` (cases, bulles et question des bandes dessinées ; leurs illustrations WebP carrées de 600 px sont rangées sous `medias/bd/`). |
| `js/pages/` | Points d'entrée des pages : `accueil.js`, `modularisation.js`, `phase.js` et `vue-ensemble.js`. |
| `js/logique/` | Fonctions **pures**, sans DOM, toutes couvertes par `node --test` (`navigation.js`, `roles.js`, `fiche-role.js`, `selection-route.js`, `logigramme.js`, `quiz.js`, `route.js`, `retard.js`, `fiches.js`, `sommaire.js`, `stockage.js`, `contraste.js`). |
| `js/vues/` | Rendu DOM mince (≤ 300 lignes par fichier) : en-tête à 8 onglets (`entete.js` : menu repliable ≤ 1386 px, Région/CCI ≥ 1755 px, logo 40 px ≤ 1599 px), pied (`pied-page.js`, sans « Où trouver de l'aide »), orchestrateur (`mise-en-page.js`), sommaire (`sommaire*.js`), route (`route*.js`), accueil (`accueil-*.js`), page La modularisation (`modularisation-*.js`), gabarit et étapes de phase (`phase-*.js`), schémas propres (`schema-*.js`, dont `schema-exemple.js`), vue d'ensemble (`vue-ensemble.js`), liste du kit et carrousel des mails (`carrousel-kit.js`), postes de contrôle (`controle.js`), quiz (`quiz*.js`), bande dessinée (`bande-dessinee*.js`), lecteur MP4 local uniquement (`video.js`), carte de Normandie (`carte-normandie.js`), pictogrammes (`pictogrammes.js`). |
| `js/animations/` | `fondu.js` utilise IntersectionObserver et Web Animations pour les entrées à l’écran. `route.js` gère la lecture au bouton. GSAP pilote les couloirs, la pile, le parcours et la réussite du quiz. |
| `css/` | `variables.css` (cinq couleurs de phase, fonds et traits des rôles, cinq calibres de titres, espacements), `fonts.css`, `base.css`, `animations.css` et 37 modules dans `css/composants/` (≤ 400 lignes chacun), chargés dans un ordre explicite. |
| `vendor/` et `fonts/` | Dépendances locales exactes (`gsap` 3.15.1, `splide` 4.1.4, `three` 0.187.0) et polices `.woff2` (Source Sans 3, Source Serif 4) avec leurs licences. |
| `images/logos/` | Favicons PNG/ICO, logos SVG INNOPIA, logos institutionnels Région / CCI et badge `label-ia.png`. |
| `outils/` | Serveur local (`serveur.mjs`), version unique (`version.mjs`), génération des préchargements (`precharger.mjs`) et mesures Chrome (`mesure-chargement.mjs`). |
| `tests/` | Suite `node:test` (données, logique pure, contrastes WCAG, sécurité/CSP, version unique, qualité/tailles). |

Sur l’accueil, la carte des centres précède la frise et son encadré, puis vient « Pourquoi INNOPIA ». L’accueil utilise sa route SVG. Seule La modularisation charge `vendor/three/three.module.js` et sa dépendance `three.core.js`. Le socle `js/animations/scene-3d.js` attend l’entrée à l’écran, WebGL 2, au moins 1 024 px et les animations autorisées. Il gère une scène, sa visibilité et la libération de ses ressources. La poignée `demanderRendu()` rafraîchit une scène au repos. `boutonPause: false` laisse les commandes à la section. `tests/scene-3d.test.js` vérifie les conditions, le nettoyage, les imports et les empreintes des fichiers locaux.

Dans `#comprendre-modularisation`, `js/vues/modularisation-parcours.js` fournit les boutons, la matrice HTML de repli et les synthèses. Le SVG d’introduction et les deux représentations utilisent les mêmes trois variables d’itinéraire et les mêmes formes. `js/animations/modularisation-parcours.js` pilote les cinq temps manuellement ou en lecture sur demande. Le scénario de `PARCOURS_ADAPTE` dans `donnees/page-modularisation.js` alimente les deux représentations. `js/animations/parcours-3d.js` sépare la formation en deux blocs puis six modules. Le positionnement du troisième temps détermine les ponts et les synthèses. `css/composants/modularisation-parcours.css` aligne les états et les modules. `tests/parcours-3d.test.js` vérifie la destination commune, les tracés, la validation, les textes et les commandes.

Les entrées de phase, l’accueil et les quiz partagent les pastilles HTML de `route-puces.js` jusqu’à 1 024 px. Le quiz conserve en plus ses numéros de questions. Sous 1 100 px, `schema-exemple.js` présente les libellés communs en deux listes. Sous 641 px, `carte-normandie.js` numérote les implantations selon `CENTRES` et le compteur CSS suit la liste unique. Le schéma RNCP partage le code des niveaux de la structure importée avec Intégrer dans `css/variables.css`. Les mélanges sRGB servent aux cartouches de contexte.

Sur La modularisation, « Votre mission » précède les cinq phases et les rôles. `route-puces.js` rend les boutons et `accueil-roles.js` relie les étapes aux rôles porteurs. La sélection est vierge à chaque arrivée. Seul le suivi explicite passe dans `sessionStorage` pour les phases et la vue d’ensemble. Le pied commun supprime l’ancien rôle local et arrête le suivi lors de l’effacement de la progression.

Les cinq phases et Vue d'ensemble partagent le bandeau de `js/vues/suivi-role.js` et `css/composants/suivi-role.css`. Le sélecteur active le suivi dans l'onglet. `js/logique/suivi-role.js` calcule les destinations depuis le résumé du rôle et l'étape ouverte. En entrée de phase, on commence à sa première intervention ou à la prochaine phase concernée. Après la dernière étape, Vue d'ensemble indique « Votre étape » et réutilise la fiche sous le logigramme. `tests/suivi-role.test.js` couvre les neuf parcours.

Pour un rôle sélectionné, `js/logique/fiche-role.js` croise les profils, porteurs et destinataires du processus avec les livrables du kit et les responsabilités sourcées. `js/vues/fiche-role.js` et `css/composants/fiche-role.css` présentent six rubriques et le suivi. Les valeurs nulles et les sources restent invisibles. `tests/fiche-role.test.js` vérifie les citations, les relais et les liens.

Sur les pages de phase, `js/logique/logigramme.js` associe à chaque étape les porteurs et le livrable de la précédente, ainsi que la validation issue de `responsabilites.js`. Le relais final est distinct des transitions internes du logigramme. `js/vues/phase-etapes.js` assemble les fiches (`etape-pieces.js`) et les relais (`phase-relais.js`), y compris le lien vers la phase suivante lorsque le porteur reste le même.

Le parcours principal mène de l’accueil à La modularisation, puis à `#route-et-role`. Le départ en fin de page mène à Cadrer. `js/vues/phase-structure.js` ordonne l’entrée, la vidéo éventuelle, le logigramme, les fiches, l’explication, le principe, le kit, la bande dessinée éventuelle, le quiz et la navigation. La bande (`bande-dessinee.js`) passe en carrousel Splide jusqu’à 640 px ; sa quatrième case se révèle après « Valider ma réponse ». Intégrer ajoute l’exemple après l’explication et « Et ensuite ? » après le quiz. Le sommaire reprend les titres dans l’ordre du DOM.

`js/logique/fiches.js` sélectionne toutes les pièces du kit de chaque phase, y compris la rubrique des modèles de mails. `js/vues/carrousel-kit.js` affiche leur liste et réserve Splide aux mails à copier. Sans mail, seule la liste apparaît. `tests/parcours-allege.test.js` vérifie les accès, le kit, l’ordre des sections et leurs fonds avec et sans vidéo.

Sur mobile, `js/vues/vue-ensemble.js` sélectionne la rangée du logigramme qui contient l’étape demandée par ancre, sommaire ou rôle. Les commandes de séquence partagent la grille de `css/base.css`. Dans Produire, les liaisons occupent les intervalles de la grille des cartes et suivent son orientation.

Sur Vue d’ensemble, « Qui tient le dossier » relie le logigramme au quiz. `donnees/couloirs.js` fournit les intitulés et `js/logique/couloirs.js` croise les porteurs et destinataires du processus avec les livrables et critères du kit. `js/vues/couloirs.js` et `css/composants/couloirs.css` présentent le SVG ou la liste sous 1 100 px. `js/animations/couloirs.js` pilote GSAP et les commandes. Le bandeau fournit le rôle suivi.

Sur Concevoir, `donnees/tableau-modularisation.js` décrit les dix feuilles et les interventions. Les modules homonymes de `js/logique/`, `js/vues/` et `js/animations/` calculent les changements, rendent la pile SVG et la grille HTML (cartes sous 1 024 px), puis pilotent la lecture avec GSAP. Le rappel de suivi du rôle de la phase actualise les trois présentations. La réduction des animations affiche directement la grille.

## Affichage initial et chargement différé

Les entrées de phase et de Vue d’ensemble apparaissent avant les sections détaillées. `js/vues/bouton-lecture-route.js` fournit la commande et son état accessible à l’accueil et aux cinq phases. Les logigrammes passent en serpentin de 1 025 à 1 599 px.
`node outils/precharger.mjs` réécrit les liens du point d’entrée et de ses dépendances statiques versionnées ainsi que ceux des deux polices latines. La commande de changement de version le fait aussi. `tests/lot-22.test.js` vérifie ce graphe avec le parseur de Node.
`js/vues/approche.js` déclenche le montage à 600 px pour les quiz, les carrousels, les lecteurs vidéo et les commandes des animations explicatives. Three.js attend la visibilité effective. Le contenu est lisible avant le fondu facultatif de 250 ms.
Pour mesurer les huit pages, démarrer le serveur local puis lancer `node outils/mesure-chargement.mjs` depuis la racine avec `CHROME` pointant sur Chrome ou Chromium. Le script mesure le chargement à froid puis parcourt la page par écrans successifs.

## Comment faire évoluer le site

### Ajouter ou modifier une étape
1. Mettre à jour `ETAPES` dans `donnees/processus.js` et les entrées correspondantes dans `donnees/kit.js` et `donnees/responsabilites.js` (uniquement sur décision validée du consortium).
2. Vérifier les plages dans `PHASES` (`donnees/processus.js`) ; les vues (`logigramme.js`, `phase-etapes.js`, `route.js`, `roles.js`, `sommaire.js`) s'adaptent automatiquement.
3. Lancer `node --test` pour vérifier la cohérence complète.

### Ajouter une question de quiz
1. Ajouter un objet dans `QUESTIONS` de `donnees/quiz.js` (`id`, `phase`, `question`, `choix`, `bonne`, `explication`, `source`, `etape`).
2. Lancer `node --test` : `tests/donnees.test.js` et `tests/quiz.test.js` vérifient le format, les liens d'étapes et le mélange des propositions.

### Ajouter une vidéo
1. Renseigner `src`, `sousTitres` et `transcription` dans `donnees/medias.js` pour la phase concernée. Tant que `src` vaut `null`, le gabarit omet la section et le sommaire omet son titre. Avec un fichier local, la section réapparaît entre l’entrée de phase et le logigramme.
2. Utiliser uniquement des fichiers locaux pour la vidéo MP4 de moins de 50 Mo et ses sous-titres `.vtt`. Le lecteur affiche la transcription dépliable, un paragraphe par partie séparée d’une ligne vide, et propose les sous-titres sans les imposer. La CSP des huit pages conserve `frame-src 'none'`.
3. Deux vidéos transversales, fichiers sous `medias/videos/` (MP4 720p, affiche WebP, `.vtt`), s’affichent dans une carte commune (`rendreEncartVideo`, `video.js`, styles `.encart-video` dans `video.css`) : les postes de contrôle (`VIDEO_POSTES_DE_CONTROLE`) sur Cadrer, sous l’alerte trafic (`avant-depart.js`) ; « La modularisation » (`VIDEO_MODULARISATION`) à la fin de « Votre mission », juste avant les cinq phases (`modularisation-sections.js`).

### Ajouter une section
1. Créer un module de vue dédié dans `js/vues/` (≤ 300 lignes) et, si nécessaire, un module CSS dans `css/composants/` (≤ 400 lignes) référencé dans les pages HTML concernées avec `?v=`.
2. Brancher le module dans `js/pages/accueil.js` ou `js/pages/phase.js`, et son animation éventuelle dans `js/animations/`.
3. Mettre à jour le numéro de version anti-cache en une commande : `node outils/version.mjs <version>`.

## Fichiers à ne jamais toucher sans accord explicite

- `donnees/processus.js`, `donnees/kit.js`, `donnees/innopia.js`, `donnees/rotations.js` : données officielles issues des documents de référence.
- `js/vues/carte-normandie.js` : tracé géographique exact des départements normands et des quatre centres.
- `vendor/` et `fonts/` : bibliothèques et polices verrouillées à version exacte.
- `images/logos/` : logos vectoriels et institutionnels utilisés tels quels (ne pas redessiner ni convertir).

## Fichiers et données conservés volontairement

- **`images/logos/innopia-vertical.svg`** : conservé en réserve dans `images/logos/` pour d'éventuels besoins futurs d'affichage vertical.
- **Exports de `donnees/` gardés pour référence ou évolutions** : `LIGNES_ROUGES`, `REGLES`, `RITUELS`, `RISQUES`, `INDICATEURS`, `POINTS_RESOLUS`, `POINTS_OUVERTS`, `CADRE_GENERAL`, `ROTATION` (`donnees/rotations.js`), `ACCOMPAGNEMENT` et `MODULARISATION.{avant, processus, apres}` (`donnees/innopia.js`, conservés sans être affichés).

## Commandes de contrôle

- Vérifier tous les tests : `node --test`
- Vérifier ou incrémenter la version `?v=` : `node outils/version.mjs` ou `node outils/version.mjs <version>`
- Prévisualiser localement : `node outils/serveur.mjs` (arrêter le serveur après vérification)

## Système visuel commun

Les cinq phases se lisent par leur numéro, leur position et leur nom. Chaque phase a quatre variantes pour les tracés, le texte, le fond clair et les éléments sur fond sombre. Les postes de contrôle et les alertes gardent l’orange. L’indigo identifie les actions et les repères actifs. Lors de la réussite du quiz, les cinq tronçons s’illuminent chacun dans la couleur de sa phase. Les confettis associent ces cinq couleurs à l’indigo. Le « Système visuel » d’AGENTS.md et `tests/lot-23.test.js` fixent les usages, les contrastes et les écarts CIEDE2000 des trois itinéraires.

Chaque rôle de `donnees/processus.js` possède un fond `couleur` et un `trait`. Les sélecteurs `data-teinte` de `css/variables.css` appliquent leurs équivalents CSS aux badges, aux fiches, au logigramme et au tableau. Le nom accompagne la couleur. La carte et la fiche portent le contour du rôle. Leur bandeau porte seulement un filet inférieur. `tests/lot-18.test.js` contrôle la concordance des deux sources, les contrastes et les écarts CIEDE2000.

Les deux H1, les H2, H3 et H4 utilisent les cinq variables `--taille-h…`. Les libellés de navigation du pied sont des paragraphes. `css/base.css` regroupe les règles des boutons principaux, secondaires et liens, du focus et des cibles. À partir de 1 025 px, les marges réservent au moins 66 px de chaque côté aux commandes. En dessous, le sommaire et la descente précèdent le contenu, le retour en haut suit le pied. Les réponses et le suivi restent dans le flux. Le logigramme suit un serpentin sur deux colonnes de 1 025 à 1 199 px puis trois jusqu’à 1 599 px, dans l’ordre du DOM. Le carrousel annonce sa position au changement de modèle.
Le pied utilise seul le bleu nuit. `mise-en-page.js` suit les ancres pendant les montages différés jusqu’au prochain geste. `js/vues/focus-question.js` gère le focus des quiz et des BD. `js/logique/typographie.js` prépare la ponctuation et les sources affichées sans changer les données. `tests/lot-25.test.js` couvre ces transformations et les vingt résumés de retard.
