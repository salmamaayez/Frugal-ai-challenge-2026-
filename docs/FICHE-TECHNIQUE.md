# Fiche technique — Musée 2046

*Une IA accessible à tous, même sans Internet.* Nuit de l'Info 2026 · Frugal AI Challenge (FST, Université de Nouakchott).

## 1. Architecture

Application web statique d'une seule page : HTML, CSS et JavaScript sans framework, sans compilation, sans serveur applicatif. Elle s'ouvre par double-clic (`file://`), depuis un serveur de fichiers local, ou installée (PWA).

```
Question ──► Recherche TF-IDF (salles) ──► salle sûre ? ── oui ──► étape qui répond (TF-IDF parmi ses étapes) ──► réponse + frise à rebours
                  │                                └─ non ──► étape précise dans tout le musée (seuil strict) ──► sinon « Pas encore dans notre musée »
                  └─ mode « Musée + jeu » : item du jeu proposé en plus, ou ouvert si le musée n'a pas de salle
Item du jeu ──► lecture de la description (rôle de chaque phrase) ──► briques technologiques ──► chemin 2026 → item → 2046 → 2050-2060 ──► avis
```

| Partie | Fichiers | Rôle |
|---|---|---|
| Données | `data/musee.js` | 2 salles, 14 étapes (8 réelles sourcées, 4 projections, 2 fictions), en fr / en / ar |
| Recherche | `js/recherche.js` | TF-IDF sur trigrammes de caractères et mots, seuils d'incertitude |
| Frise | `js/frise.js` | parcours des prérequis à rebours (BFS), tri par année |
| Interface | `js/ui/*.js`, `js/app.js` | noyau (état, langues, routeur), audioguide, pages, démarrage |
| Hors ligne | `sw.js`, `manifest.webmanifest` | Service Worker écrit à la main (cache d'abord), installation |
| Extension jeu | `data/briques.js`, `data/jeu.js`, `js/analyse.js`, `js/ui/jeu.js`, `js/textes-jeu.js` | chargée seulement en mode « Musée + jeu » |

**Intégration au défi national.** Le jeu *Museum of Humanity* de l'autre équipe fournit un fichier JSON par salle (`{ nom, date_creation, description }`). `tools/importer-jeu.js` le convertit en `data/jeu.js` ; l'app peut aussi importer ces fichiers sur l'appareil, sans serveur.

## 2. Technologies et modèles

- **Aucun modèle d'apprentissage automatique n'est téléchargé ni exécuté.** Le « niveau 1 » est une recherche TF-IDF (trigrammes de caractères + mots entiers, normalisation des accents et de l'arabe), quelques Ko de code.
- **Analyse des items du jeu par règles explicites** : 23 briques technologiques, chacune avec des motifs de reconnaissance, un niveau de maturité estimé en 2026 (1 recherche → 4 déployé) et une origine réelle sourcée. Avis = écart de maturité × environ 6 ans par niveau, comparé aux années disponibles, avec une pénalité quand plusieurs briques immatures doivent progresser ensemble. Les règles sont affichées à l'utilisateur.
- **API du navigateur** : Web Speech API (voix de synthèse du système, 0 octet), Service Worker et Cache API, View Transitions (avec repli), `localStorage` pour les réglages.
- **Polices et icônes** : polices système, icônes SVG écrites à la main ; aucun fichier de police ni image.

## 3. Pourquoi cette approche est frugale

| Choix | Effet mesuré ou vérifié |
|---|---|
| Recherche TF-IDF plutôt qu'un modèle de langage | 0 octet de modèle ; environ 0,04 à 0,06 ms par question |
| Contenu écrit et sourcé par l'équipe | l'IA parcourt l'arbre et n'invente pas ; elle dit « je ne sais pas » sous le seuil |
| Budget de poids vérifié à chaque commit (`tools/budget.js`) | musée : 132,6 Ko brut / **46,7 Ko gzip** (budget 60) ; extension jeu : 68 Ko / **24,8 Ko gzip** (budget 30) |
| Extension jeu chargée à la demande | le mode « Musée seul » ne télécharge rien du jeu |
| Service Worker « cache d'abord » | après la première visite, les fichiers sont servis depuis l'appareil |
| Aucun serveur, aucun compte, aucune analytics | aucune donnée ne quitte l'appareil |

Ordre de grandeur : un petit modèle de langage quantifié pèse plusieurs centaines de Mo ; le musée complet avec l'extension pèse moins de 70 Ko compressés.

## 4. Résultats des tests et mesures

Machine de mesure : Intel Core i7-13620H, 24 Go de RAM, Node.js 26.

| Test | Résultat |
|---|---|
| Validation des données (`valider.js`) | conforme : statuts, sources https, prérequis, absence de cycles, traductions fr / en / ar |
| Recherche des salles (`tester-recherche.js`) | **23/24** bonnes réponses au seuil 0,10 (16 questions positives, 8 pièges) |
| Réponse complète salle → étape | **16/16** |
| Analyse du jeu + recherche « Musée + jeu » (`tester-analyse.js`) | **37/37** vérifications |
| Temps par question (musée + jeu) | 0,038 ms en moyenne (20 000 questions) |
| Analyse d'un item du jeu | 1,6 ms ; construction des index au démarrage : 20 ms |
| Interface dans Chrome sans fenêtre | parcours complet sans erreur JavaScript, en `http://` et en `file://` (question, aperçu, simulateur, deux modes, mesures) |

Avis produits sur les 8 items du jeu : plausibles (ville électrique 2032, métavers 2043, puce cérébrale 2045) ; ambitieux (écouteurs 2028, cancer 2034, base lunaire 2036, ordinateur quantique 2038, RSA 2040).

## 5. Limites et perspectives

**Limites**
- Le musée ne connaît que ses 2 salles ; hors de leur sujet, il répond « Pas encore dans notre musée ».
- Le TF-IDF ne comprend pas une paraphrase sans mot commun (le seul échec du test : « une IA pour ceux qui ne savent pas lire »).
- Les seuils ont été calibrés sur les mêmes questions de test ; il faut les revérifier à chaque nouvelle salle.
- Les niveaux de maturité des briques sont des **estimations de l'équipe** ; l'avis sur les items en dépend. Ce n'est pas une prédiction.
- Le jeu est écrit en français : en anglais et en arabe, ses items ne sont trouvés qu'en partie (par les noms des briques).
- La lecture à voix haute dépend des voix installées ; l'arabe manque souvent. Le texte reste toujours affiché.
- Le hassaniya n'a pas encore ses textes propres (repli sur l'arabe) : ils doivent être écrits par un locuteur.

**Perspectives**
- Salles 3 à 6 (IA pour ceux qui ne savent pas lire, savoir hors ligne, puces économes, énergie).
- Niveau 2 optionnel : embeddings multilingues (MiniLM quantifié, environ 118 Mo, téléchargé une seule fois avec accord) pour comprendre les paraphrases.
- Textes et lexique hassaniya, enregistrements audio des fiches.
- Faire valider les niveaux de maturité par des enseignants et des chercheurs.
