# Fiche technique — Musée 2046

*Une IA accessible à tous, même sans Internet* · Nuit de l'Info 2026 · Frugal AI Challenge (FST, Université de Nouakchott)

## 1. Architecture

Application web statique d'une seule page (HTML, CSS, JavaScript), sans framework, sans compilation, sans serveur applicatif. Elle s'ouvre par double-clic (`file://`), depuis un serveur de fichiers local, ou installée (PWA).

```
Question → TF-IDF (salles) → salle sûre ? ─ oui → étape qui répond → réponse sourcée + frise à rebours (2046 → réel)
                                         └ non → « Pas encore dans notre musée » + salles proches
Item du jeu → lecture de la description → briques technologiques → chemin 2026 → item → 2046 → avis
```

| Partie | Fichiers | Rôle |
|---|---|---|
| Données | `data/musee.js` | 2 salles, 14 étapes (8 réelles sourcées, 4 projections, 2 fictions), en fr / en / ar |
| IA | `js/recherche.js`, `js/frise.js` | TF-IDF, seuils d'incertitude, parcours des prérequis à rebours |
| Interface | `index.html`, `css/`, `js/ui/` | pages, réglages d'accessibilité, audioguide |
| Hors ligne | `sw.js`, `manifest.webmanifest` | Service Worker « cache d'abord », installation |
| Extension jeu | `data/briques.js`, `data/jeu.js`, `js/analyse.js`… | chargée seulement en mode « Musée + jeu » |

**Intégration au défi national.** Le jeu *Museum of Humanity* a quatre salons, de 2006 à 2046. **Salons du futur (2027 – 2046)** : le jeu fournit un fichier JSON par salon (`{ nom, date_creation, description }`), importé par `tools/importer-jeu.js` ou directement dans l'app ; chaque item est analysé (plausibilité, chemin depuis 2026, simulateur « Et si… ? »). **Salons du passé (2006 – 2026)** : les items sont réels, il n'y a rien à prédire ; le musée répond par les faits sourcés qu'il connaît, sinon « Pas encore dans notre musée ».

## 2. Technologies et modèles

- **Aucun modèle d'IA n'est téléchargé ni exécuté.** Recherche TF-IDF sur trigrammes de caractères et mots entiers (accents et arabe normalisés) ; sous un seuil, l'app dit qu'elle ne sait pas.
- **Analyse du jeu par règles explicites, affichées à l'utilisateur** : 23 briques technologiques, chacune avec des motifs de reconnaissance, une maturité estimée en 2026 (1 recherche → 4 déployé) et une origine réelle sourcée ; avis = écart de maturité × environ 6 ans par niveau.
- **API du navigateur** : synthèse vocale du système, Service Worker et Cache API, `localStorage`. Polices système et icônes SVG : aucun fichier de police ni image.

## 3. Pourquoi cette approche est frugale

| Choix | Effet mesuré |
|---|---|
| TF-IDF au lieu d'un modèle de langage | 0 octet de modèle ; moins de 0,05 ms par question |
| Contenu écrit et sourcé par l'équipe | pas d'invention ; « je ne sais pas » sous le seuil |
| Budget vérifié par `tools/budget.js` | musée **49,5 Ko gzip** (budget 60) ; extension jeu **24,8 Ko gzip** (budget 30) |
| Extension jeu chargée à la demande | le mode « Musée seul » ne télécharge rien du jeu |
| Service Worker « cache d'abord » | après la première visite, 0 octet de réseau |
| Ni serveur, ni compte, ni traceur | aucune donnée ne quitte l'appareil |

Ordre de grandeur : un petit modèle de langage quantifié pèse plusieurs centaines de Mo ; tout le musée, extension comprise, pèse moins de 75 Ko compressés.

## 4. Résultats des tests et mesures

Environnement : PC Windows 11 (Intel Core i7-13620H, 24 Go de RAM), Node.js 24, Chrome.

| Test | Résultat |
|---|---|
| Données (`valider.js`) | conformes : statuts, sources https, prérequis, absence de cycles, traductions |
| Recherche (`tester-recherche.js`) | **23/24** (16 questions, 8 pièges) ; réponse salle → étape **16/16** ; 0,047 ms par question |
| Jeu (`tester-analyse.js`) | **37/37** vérifications ; analyse d'un item : 1,6 ms |
| Parcours complet dans Chrome | **39/39**, 0 erreur JavaScript (3 langues, 2 modes, réglages, simulateur) |
| Ressources de l'accueil (Chrome) | mémoire JavaScript **1,2 à 1,9 Mo** ; processeur : 17 % pendant l'intro animée (environ 30 s), puis **0 %** au repos ; animations coupées si l'appareil demande moins de mouvement |
| Hors connexion | réseau bloqué dès la première ouverture (`file://`), puis serveur coupé après une visite : pages, recherche et réponses fonctionnent |

Avis sur les 8 items du jeu : plausibles (ville électrique, métavers, puce cérébrale) ; ambitieux (écouteurs, cancer, base lunaire, ordinateur quantique, RSA).

## 5. Limites et perspectives

**Limites**
- Le musée ne connaît que 2 salles : hors de leur sujet (dont la plupart des items des salons du passé, Kepler par exemple), il répond « Pas encore dans notre musée ».
- Le TF-IDF ne comprend pas une paraphrase sans mot commun (le seul échec du test).
- Les maturités des briques sont des estimations de l'équipe : l'avis n'est pas une prédiction.
- La lecture à voix haute dépend des voix installées (l'arabe manque souvent) ; le hassaniya attend ses textes, écrits par un locuteur (repli sur l'arabe).

**Perspectives** : nouvelles salles ; avis « Réel » pour les items des salons du passé ; niveau sémantique optionnel (embeddings MiniLM quantifiés, environ 118 Mo, téléchargés une fois avec accord) pour les paraphrases ; textes et audio en hassaniya ; validation des maturités par des enseignants.
