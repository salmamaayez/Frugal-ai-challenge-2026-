# Musée 2046 — Une IA accessible à tous, même sans Internet

Nuit de l'Info 2026 · Frugal AI Challenge (FST, Université de Nouakchott).

Musée 2046 est un musée de l'innovation qui répond aux questions des visiteurs en remontant le temps : d'un 2046 imaginé, par des projections, jusqu'aux vraies découvertes d'avant 2026, chacune avec sa source. Il fonctionne **entièrement sur l'appareil, sans Internet, même la première fois**, et le musée pèse **48,7 Ko compressés**.

- Fiche technique : [docs/FICHE-TECHNIQUE.md](docs/FICHE-TECHNIQUE.md)
- Script de la vidéo de démonstration : [docs/SCRIPT-VIDEO.md](docs/SCRIPT-VIDEO.md)

## Le problème

Les assistants d'IA actuels demandent une connexion, un compte et des serveurs lourds. Beaucoup de visiteurs et d'élèves n'ont ni connexion stable ni téléphone récent, et lisent en arabe ou en hassaniya plus qu'en anglais. Une IA qui invente ses réponses n'aide pas non plus à distinguer le réel de l'imaginé.

## La solution

- **Une question, une visite.** On pose une question en français, anglais ou arabe. Le musée trouve la salle et l'étape qui répondent, puis déroule la frise à rebours. Chaque étape est étiquetée **Réel** (sourcé), **Projection** ou **Fiction**.
- **Il refuse d'inventer.** Hors de ses salles, il répond « Pas encore dans notre musée » et propose des salles proches.
- **Sans modèle lourd.** Recherche TF-IDF sur des morceaux de mots (quelques Ko, environ 0,05 ms par question), analyse par règles explicites, voix de synthèse du système.
- **Accessible.** Version enfant ou adulte, texte agrandissable, contraste élevé, lecture à voix haute, clavier, arabe de droite à gauche.
- **Hassaniya : en préparation.** L'interface le propose déjà, mais ses textes doivent être écrits par un locuteur de l'équipe, jamais par traduction automatique. En attendant, l'app affiche l'arabe. Un brouillon à relire se trouve dans [docs/BROUILLON-HASSANIYA.md](docs/BROUILLON-HASSANIYA.md).

## Intégration à l'application du défi national

L'application de l'autre équipe est le jeu **Museum of Humanity** : un musée à visiter, en quatre salons de 2006 à 2046, avec quatre items par salon. Musée 2046 ne joue pas le même rôle dans tous les salons :

| Salons du jeu | Époque | Rôle de Musée 2046 |
|---|---|---|
| 2006 → 2026 (deux salons) | **Passé** : les items ont déjà existé | Répondre aux questions des visiteurs par des **faits réels sourcés**, quand le musée les connaît (IA, langues, téléphones…). Sinon, il répond « Pas encore dans notre musée » : il **refuse d'inventer** l'histoire d'un objet réel. |
| 2027 – 2036 et 2037 – 2046 | **Futur** : les items sont imaginés | **Analyser chaque item** : est-il plausible, et par quel chemin y arriver depuis 2026 ? |

Pourquoi ce partage : l'analyse répond à la question « cette invention du futur est-elle plausible ? ». Elle n'a pas de sens pour un objet qui existe déjà, comme le télescope Kepler (2009) : on ne prédit pas le passé. Pour le passé, la seule réponse honnête est un fait sourcé.

Pour les salons du futur, le musée se relie au jeu en mode **Musée + jeu** :

1. Le jeu fournit un fichier JSON par salon (`2027_2036.json` : une liste de `{ nom, date_creation, description }`).
2. Le musée lit chaque description, reconnaît les technologies nécessaires, remonte à leurs vraies origines sourcées, reconstruit le chemin 2026 → item → 2046 → années 2050 et 2060, et donne un avis (**plausible**, **ambitieux** ou **très spéculatif**) avec l'année où l'item devient plausible.
3. Un simulateur **« Et si… ? »** recalcule l'avis quand on change l'année, le rythme du progrès ou la maturité d'une technologie.

Pour mettre à jour les salles du jeu : page **Le jeu** → importer les fichiers `.json` (ils restent sur l'appareil), ou les copier dans `tools/jeu/` puis lancer `node tools/importer-jeu.js`.

Le musée fonctionne aussi seul (mode **Musée seul**, par défaut) : il ne télécharge alors rien du jeu.

## Installation et exécution

Aucune installation, aucune compilation. Trois façons d'ouvrir l'app :

| Situation | Comment faire |
|---|---|
| **Sans Internet** (clé USB, Bluetooth, WhatsApp…) | Copier le dossier, puis double-cliquer sur `index.html`. |
| **Avec un petit serveur local** | `python -m http.server 8000` dans le dossier, puis ouvrir `http://localhost:8000`. |
| **Une classe sans Internet** | Un PC lance la commande ci-dessus ; les élèves ouvrent `http://<ip-du-pc>:8000` sur le même Wi-Fi. |

Liens utiles : `index.html?lang=ar` (ou `fr`, `en`, `has`) pour la langue, `index.html?mode=jeu` pour ouvrir directement le mode relié au jeu.

## Dépendances

| Pour quoi | Ce qu'il faut |
|---|---|
| Utiliser l'app | Un navigateur récent (Chrome, Edge, Firefox, Safari). **Aucune bibliothèque, aucun framework, aucun paquet npm.** |
| Servir l'app (optionnel) | Python 3 (`http.server`) ou n'importe quel serveur de fichiers statiques. |
| Lancer les tests de l'équipe | Node.js 18 ou plus récent (testé avec Node 26), sans paquet à installer. |

## Tester le fonctionnement hors connexion

**Test 1 — première visite sans Internet (le plus exigeant).**
1. Couper le Wi-Fi et les données.
2. Double-cliquer sur `index.html` sur un ordinateur qui n'a jamais ouvert l'app.
3. Poser « Comment l'IA traduit-elle les langues africaines ? » : la salle 2 s'ouvre sur la réponse (NLLB-200, 2022, Réel) et la frise.
4. En bas de l'accueil, choisir **Musée + jeu**, puis ouvrir **Le jeu** : les 8 items et leurs analyses s'affichent.

**Test 2 — l'app installée passe hors ligne.**
1. Lancer `python -m http.server 8000` et ouvrir `http://localhost:8000` avec Internet. Activer **Musée + jeu** une fois pour mettre l'extension en cache.
2. Couper le réseau (Wi-Fi coupé, ou outils de développement → Réseau → Hors connexion), puis recharger.
3. L'indicateur passe à « Hors ligne : tout fonctionne quand même » et toutes les pages restent utilisables.
4. La page **Mesures** montre les fichiers servis depuis le cache de l'appareil (0 octet réseau).

**Test 3 — question piège.** « Comment les voitures volantes sont-elles devenues réalité ? » donne « Pas encore dans notre musée ».

## Tests automatiques

```bash
node tools/valider.js            # données : statuts, sources https, prérequis, cycles, traductions
node tools/tester-recherche.js   # recherche : 23/24 questions, 16/16 réponses complètes
node tools/tester-analyse.js     # analyse du jeu et recherche « musée + jeu » : 37 vérifications
node tools/budget.js             # poids : musée ≤ 60 Ko gzip, extension jeu ≤ 30 Ko gzip
```

## Structure

```
index.html, css/, manifest.webmanifest, sw.js   page unique, style, installation, hors ligne
js/textes.js, data/musee.js                       textes fr/en/ar/has, salles et étapes sourcées
js/recherche.js, js/frise.js                      recherche TF-IDF, frise à rebours
js/ui/                                            noyau (routeur), audioguide, pages musée et infos
js/app.js                                         démarrage
Extension jeu (chargée à la demande) : js/textes-jeu.js, data/briques.js, data/jeu.js, js/analyse.js, js/ui/jeu.js
tools/                                            tests, budget, importeur du jeu (tools/jeu/*.json)
docs/                                             plan de l'équipe, fiche technique, script vidéo
```

Pour l'équipe : règles de contenu, architecture détaillée et limites connues dans [docs/PLAN.md](docs/PLAN.md) ; système visuel dans [DESIGN.md](DESIGN.md).
