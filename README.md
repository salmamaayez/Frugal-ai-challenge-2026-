# Musée 2046 — Une IA accessible à tous, même sans Internet

Nuit de l'Info 2026 · Frugal AI Challenge (FST, Université de Nouakchott).

Musée 2046 est un musée de l'innovation qui répond aux questions des visiteurs en remontant le temps : d'un 2046 imaginé, par des projections, jusqu'aux vraies découvertes d'avant 2026, chacune avec sa source. Il fonctionne **entièrement sur l'appareil, sans Internet, même la première fois**, et le musée pèse **49,5 Ko compressés**.

- **Démo en ligne : [frugal-ai-challenge.vercel.app](https://frugal-ai-challenge.vercel.app)** (après une première ouverture, elle fonctionne aussi hors ligne)
- Fiche technique : [docs/FICHE-TECHNIQUE.md](docs/FICHE-TECHNIQUE.md)

## Le problème

Les assistants d'IA actuels demandent une connexion, un compte et des serveurs lourds. Beaucoup de visiteurs et d'élèves n'ont ni connexion stable ni téléphone récent, et lisent en arabe ou en hassaniya plus qu'en anglais. Une IA qui invente ses réponses n'aide pas non plus à distinguer le réel de l'imaginé.

## La solution

- **Une question, une visite.** On pose une question en français, anglais ou arabe. Le musée trouve la salle et l'étape qui répondent, puis déroule la frise à rebours. Chaque étape est étiquetée **Réel** (sourcé), **Projection** ou **Fiction**.
- **Il refuse d'inventer.** Hors de ses salles, il répond « Pas encore dans notre musée » et propose des salles proches.
- **Sans modèle lourd.** Recherche TF-IDF sur des morceaux de mots (quelques Ko, environ 0,05 ms par question), analyse par règles explicites, voix de synthèse du système.
- **Accessible.** Version enfant ou adulte, texte agrandissable, contraste élevé, lecture à voix haute, clavier, arabe de droite à gauche.
- **Hassaniya : en préparation.** L'interface le propose déjà, mais ses textes doivent être écrits par un locuteur de l'équipe, jamais par traduction automatique. En attendant, l'app affiche l'arabe.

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

### Ouvrir le musée depuis le jeu (bouton « Le Conservateur »)

Le musée peut s'ouvrir avec une question déjà posée : `index.html?mode=jeu&q=Base%20lunaire%20permanente` ouvre directement l'analyse de cet item ; une question sur un sujet du musée ouvre la bonne salle ; un sujet inconnu affiche « Pas encore dans notre musée ». La question est retirée de l'adresse après usage : recharger ne la repose pas. Paramètres combinables : `q`, `mode` (`seul` ou `jeu`), `lang` (`fr`, `en`, `ar`, `has`).

Côté jeu, il suffit de brancher le bouton existant sur la version en ligne (`https://frugal-ai-challenge.vercel.app/?mode=jeu`), ou de copier ce dossier dans le site (par exemple sous `musee2046/`) :

```html
<dialog id="conservateur" style="width:min(56rem,95vw);height:90vh;padding:0;border:0;border-radius:14px;background:#0b1535">
  <button onclick="this.parentElement.close()" style="position:absolute;top:.5rem;right:.5rem">Fermer</button>
  <iframe id="cadre-conservateur" title="Le Conservateur" style="width:100%;height:100%;border:0"></iframe>
</dialog>
<script>
  // sujet : la salle ou l'objet regardé par le visiteur, ex. « Base lunaire permanente »
  function ouvrirConservateur(sujet) {
    const url = 'https://frugal-ai-challenge.vercel.app/?mode=jeu' + (sujet ? '&q=' + encodeURIComponent(sujet) : '');
    // ou, si le dossier est copié dans le site du jeu : 'musee2046/index.html?mode=jeu'
    document.getElementById('cadre-conservateur').src = url;
    document.getElementById('conservateur').showModal();
  }
</script>
```

Les deux façons fonctionnent : le site en ligne accepte d'être affiché dans le jeu, et il se met à jour à chaque nouvelle version du musée. Copier le dossier garde tout sur la même adresse que le jeu, ce qui est le plus sûr pour le mode hors ligne.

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
| Lancer les tests de l'équipe | Node.js 18 ou plus récent (testé avec Node 24), sans paquet à installer. |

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
docs/FICHE-TECHNIQUE.md                           fiche technique (architecture, frugalité, mesures, limites)
```
