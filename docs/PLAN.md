# Plan de la nuit : « Une IA accessible à tous, même sans Internet »

Musée 2046 de l'innovation technologique. Ce projet répond à la fois au **sujet national de la Nuit de l'Info 2026** et au **Frugal AI Challenge de la FST Nouakchott**.

> Phrase pour le jury : « Le musée tient en moins de 200 Ko et s'ouvre par double-clic, sans Internet, même la première fois. Les modèles sont optionnels et téléchargés une seule fois. Ensuite, chaque question coûte 0 octet de réseau. »

## 1. Règles de frugalité (vérifiées, pas seulement promises)

| Règle | Comment on la vérifie |
|---|---|
| Musée (app de base) ≤ **200 Ko brut / 60 Ko gzip** ; extension jeu ≤ **100 / 30 Ko**, chargée seulement en mode « Musée + jeu » | `node tools/budget.js` (deux budgets ; échoue si l'un est dépassé) |
| Aucune dépendance, aucun build, aucun framework | Tout est en HTML/CSS/JS ; pas de `package.json` |
| Aucun modèle téléchargé sans l'accord de l'utilisateur | La taille est affichée avant le téléchargement |
| Polices système, icônes en SVG ou emoji | Pas de fichier de police, pas d'image lourde |
| Rien n'est envoyé à un serveur | Pas d'analytics, pas de compte ; les réglages restent en `localStorage` |
| S'ouvre en `file://` (double-clic, clé USB, Bluetooth) | Scripts classiques, données dans un `.js` (Chrome bloque `fetch`/modules en `file://`) |

## 2. Architecture

```
index.html            page unique
css/style.css         styles (propriétés logiques, donc l'arabe se retourne seul ; transitions douces)
js/textes.js          textes de l'interface fr / en / ar / has (repli has → ar → fr)
data/musee.js         ARBRE TECHNOLOGIQUE : salles + étapes (le vrai contenu)
js/recherche.js       niveau 1 : TF-IDF trigrammes + mots, seuil d'incertitude, réponse salle → étape
js/frise.js           parcours à rebours des prérequis (BFS), tri par année
js/ui/noyau.js        état, langues, outils HTML, routeur (ui.route), registre d'actions (ui.action, ui.ecouter),
                      transitions entre pages, chargeur de l'extension jeu
js/ui/audio.js        audioguide (synthèse vocale du système)
js/ui/musee.js        accueil (question, aperçu pendant la frappe, choix du mode) et salles
js/ui/infos.js        pages Mesures et À propos
js/app.js             démarrage : réglages de l'en-tête, événements délégués, hors ligne, premier rendu

Extension « jeu » (chargée à la demande, budget séparé) :
js/textes-jeu.js      textes de l'analyse, du simulateur et de l'import
data/briques.js       briques technologiques : motifs, maturité 2026 (estimation), origine réelle sourcée
data/jeu.js           salles du jeu Museum of Humanity (GÉNÉRÉ depuis tools/jeu/*.json)
js/analyse.js         analyse d'un item : lecture de la description, briques, chemin, avis, hypothèses
js/ui/jeu.js          pages du jeu : liste, analyse, simulateur « Et si… ? », import
sw.js                 hors ligne (cache-first + mise à jour en arrière-plan)
manifest.webmanifest  installation (PWA)
tools/                valider.js · tester-recherche.js · tester-analyse.js · budget.js · importer-jeu.js (+ jeu/*.json)
```

Parcours d'une question : **question → salle (TF-IDF) → étape de la salle qui répond → score ≥ seuil ?**
En mode « musée + jeu », la réponse du musée (sourcée) reste prioritaire ; un item du jeu est ouvert seulement si le musée n'a pas de salle, et il est proposé en « Aussi dans le jeu » sinon.
- **non** : « pas encore dans notre musée » + salles proches ;
- **oui** : salle → frise 2046 → projections → découvertes réelles sourcées → lecture à voix haute.

### Trois niveaux d'IA

| Niveau | Contenu | Poids | Appareil |
|---|---|---|---|
| 1. Léger (**actif par défaut**) | TF-IDF + lexique + transitions par gabarits | ~0 (dans l'app) | tous |
| 2. Sémantique (option) | + embeddings `paraphrase-multilingual-MiniLM-L12-v2` q8 via Transformers.js ; vecteurs des salles **précalculés en Python** | ~118 Mo, une seule fois | RAM ≥ 4 Go |
| 3. Génératif (option, en dernier) | + Qwen 0.5B q4 via WebLLM, phrases de transition FR/EN uniquement | plusieurs centaines de Mo | WebGPU |

## 3. Commandes

```bash
node tools/valider.js            # données : statuts, sources, prérequis, cycles, traductions
node tools/tester-recherche.js   # qualité de la recherche + choix du seuil (preuve pour le jury)
node tools/tester-analyse.js     # avis sur les 8 items du jeu + recherche en mode « musée + jeu »
node tools/importer-jeu.js       # tools/jeu/*.json → data/jeu.js (après chaque envoi de l'équipe du jeu)
node tools/budget.js             # poids de l'app
python -m http.server 8000       # tester le Service Worker (hors ligne) sur http://localhost:8000
```

À lancer **avant chaque commit** : `valider` puis `tester-recherche` puis `budget`.

## 4. Règles de contenu (équipe Contenu)

- **Réel** : déjà arrivé, avant 2026, **source https obligatoire** (article, arXiv, site officiel). Si on n'est pas sûr d'un fait, on ne l'écrit pas.
- **Projection** : entre 2027 et 2045. Une tendance plausible, formulée comme telle (« Projection : … »).
- **Fiction** : 2046 uniquement ; c'est la racine de chaque salle.
- Chaque étape a un titre, une version enfant, une version adulte, des obstacles et des technologies, en **fr, en et ar**.
- **Réutiliser les étapes communes** (`apprentissage-profond-2012`, `transformer-2017`…) au lieu de les recopier : moins de texte et des liens entre salles.
- **Hassaniya** : seul un locuteur de l'équipe écrit les champs `has` et le lexique `motsCles.has`. On n'utilise jamais de traduction automatique.
- Après chaque nouvelle salle : ajouter 4 questions positives et 2 questions pièges dans `tools/tester-recherche.js`.

## 5. Salles

| # | Salle (2046) | État | Ancres réelles proposées (**à vérifier avant de les écrire**) |
|---|---|---|---|
| 1 | L'IA de poche pour tous, hors ligne | ✅ 8 étapes | AlexNet 2012, Transformer 2017, MobileNets 2017, quantification 8 bits 2017, Phi-3 2024 |
| 2 | Parler à l'IA dans sa langue | ✅ 8 étapes | Common Voice 2017, NLLB-200 2022, Whisper 2022 |
| 3 | Une IA pour ceux qui ne savent pas lire | ⬜ | WaveNet 2016 (arXiv 1609.03499), synthèse vocale dans le navigateur ; réutiliser `whisper-2022` |
| 4 | Le savoir sans connexion | ⬜ | Wikipédia 2001, Kiwix 2007, Service Workers ~2015 |
| 5 | Des puces IA économes dans chaque appareil | ⬜ | puces IA dans les téléphones 2017, WebAssembly 2017, WebGPU 2023 ; réutiliser `quantification-2017` |
| 6 | L'énergie pour l'IA partout | ⬜ | batteries lithium-ion (Nobel de chimie 2019), baisse du coût du solaire (IRENA) |

## 6. Ordre de travail

- [x] **1. Squelette** : s'ouvre par double-clic, PWA, Service Worker, accessibilité de base
- [x] **2. Format des données** + script de validation + salles 1 et 2 sourcées
- [x] **3. Recherche TF-IDF** + seuil calibré (23/24) + frise à rebours + « pas encore dans notre musée »
- [ ] **4. Déployer sur Vercel** et tester le hors ligne (Wi-Fi coupé) sur PC + téléphone
- [ ] **5. Salles 3 à 6** (équipe Contenu, en parallèle de la suite)
- [ ] **6. Page Mesures complète** : machine de test, comparaison 1re visite / visites suivantes, comparaison avec une IA cloud
- [ ] **7. Hassaniya** : textes d'interface + lexique + enregistrements audio des fiches (Opus ~16 kbit/s, environ 40 Ko par fiche)
- [ ] **8. Niveau 2** : embeddings en option (taille affichée, vecteurs des salles précalculés en Python)
- [ ] **9. Dictée** Whisper tiny en option (le clavier reste le mode par défaut)
- [ ] **10. Niveau 3** : Qwen 0.5B, seulement s'il reste du temps
- [ ] **11. README** final : installation, test hors ligne, mesures, limites

## 7. Répartition

| Rôle | Pers. | Tâches |
|---|---|---|
| Contenu | 2 | Salles 3 à 6, sources, versions enfant/adulte, questions de test |
| Moteur IA | 1 | Seuil, embeddings (niveau 2), précalcul Python, SLM optionnel |
| Interface | 1 | Frise, accessibilité (clavier, lecteur d'écran, contraste), PWA |
| Langues, voix, mesures | 1 | AR, hassaniya, audio, page Mesures, README |

## 8. Limites connues (à dire au jury)

- Le musée ne connaît que les salles écrites par l'équipe. **L'IA parcourt l'arbre, elle ne l'invente pas.**
- Le TF-IDF ne comprend pas une paraphrase sans mot commun (exemple dans le test : « une IA pour ceux qui ne savent pas lire »). Parades : le lexique, puis le niveau 2.
- La lecture à voix haute dépend des voix installées sur l'appareil ; l'arabe manque souvent. Le texte reste toujours affiché.
- `navigator.deviceMemory` et `performance.memory` n'existent que sur Chrome. Sur les autres navigateurs, on affiche « non disponible » plutôt qu'une valeur inventée.
- Safari (iOS) peut vider le cache après plusieurs jours sans visite. Parade : la copie locale par fichier.
- Les modèles optionnels (niveaux 2 et 3) demandent Internet une première fois.

### Analyse des items du jeu (mode « musée + jeu »)

Règles, toutes visibles dans l'app (`M.reglesAnalyse` dans `js/analyse.js`) :
- Maturité en 2026 par brique, **estimée par l'équipe** : 1 recherche, 2 prototype, 3 premiers usages, 4 déployé.
- Un item vise « premiers usages » ; « déployé » si la description annonce une grande ampleur (universel, entièrement, permanent, guérir…), **hors phrases de limites**.
- Environ **6 ans par niveau** au rythme habituel (hypothèse) ; −3 ans par brique immature supplémentaire à faire avancer en même temps.
- Retard ≤ 0 : plausible ; jusqu'à 6 ans : ambitieux ; au-delà : très spéculatif ; aucune brique reconnue : le musée refuse de juger.
- Simulateur « Et si… ? » : l'année de l'item, le rythme (années par niveau) et la maturité de chaque brique sont réglables ; l'avis, l'année où l'item devient plausible et le chemin se recalculent aussitôt.
- Limites : la base ne connaît que 23 briques ; les perspectives 2050–2060 sont des gabarits par niveau d'avis ; le jeu est écrit en français, donc la recherche en anglais et en arabe ne marche qu'en partie (par les noms des briques).

## 9. Scénario de démo

1. **Avec Internet** : « Comment l'IA a-t-elle appris à parler ma langue ? », puis la frise, les sources et « Écouter toute la visite ».
2. **Wi-Fi coupé** : la même question en arabe fonctionne toujours (l'indicateur passe à « Hors ligne »).
3. **Clé USB** : on ouvre `index.html` par double-clic sur un PC qui n'a jamais visité le site, et tout fonctionne.
4. **Question piège** : « Comment les voitures volantes sont-elles devenues réalité ? » donne « Pas encore dans notre musée » + des suggestions.
5. **Page Mesures** sur un PC puis sur un téléphone : poids, 0 octet réseau aux visites suivantes, environ 0,1 ms par recherche.
