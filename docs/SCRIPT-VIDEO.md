# Script de la vidéo de démonstration (3 minutes maximum)

Pour l'équipe qui tourne et monte la vidéo. Durée cible : 2 min 50 s. Une voix off, l'écran du PC et un téléphone filmé.

**À préparer avant de tourner**
- Lancer `python -m http.server 8000` ; ouvrir `http://localhost:8000` une fois avec Internet, activer **Musée + jeu** (en bas de l'accueil), puis revenir en « Musée seul ».
- Une clé USB avec le dossier de l'app, et un second PC (ou une session invitée) qui n'a jamais ouvert l'app.
- Un téléphone connecté au même Wi-Fi.
- Agrandir le texte du navigateur à 125 % pour la lisibilité à l'écran.

| Temps | À l'écran | Voix off |
|---|---|---|
| **0:00 – 0:20** Le problème | Un téléphone modeste sans réseau ; puis un assistant d'IA en ligne qui affiche « Pas de connexion ». | « Les assistants d'IA demandent Internet, un compte et des serveurs puissants. Pour beaucoup de visiteurs et d'élèves, ici en Mauritanie, ce n'est pas le cas. Et une IA qui invente ne permet pas de distinguer le réel de l'imaginé. » |
| **0:20 – 0:45** La solution | Accueil du Musée 2046 en ligne (indicateur « En ligne »). Taper « Comment l'IA traduit-elle les langues africaines ? ». Montrer l'aperçu « Réponse probable » puis valider. | « Voici Musée 2046. On pose une question en français, en anglais ou en arabe ; le hassaniya est en préparation avec un locuteur. Le musée trouve la salle et l'étape qui répondent. » |
| **0:45 – 1:10** La visite | La réponse : « Un seul modèle traduit 200 langues » (2022, Réel, source NLLB). Descendre la frise : 2046 Fiction, 2034 Projection, 2022 Réel. Cliquer « Écouter ». | « Il remonte le temps : de 2046 jusqu'aux vraies découvertes, chacune avec sa source. Réel, projection ou fiction : c'est toujours écrit. Et tout peut être lu à voix haute. » |
| **1:10 – 1:20** Il n'invente pas | Taper « Comment les voitures volantes sont-elles devenues réalité ? » → « Pas encore dans notre musée ». | « Quand il ne sait pas, il le dit, au lieu d'inventer. » |
| **1:20 – 1:55** Intégration au jeu | En bas de l'accueil, choisir **Musée + jeu**. Ouvrir **Le jeu** : les 8 items et leurs avis. Ouvrir « Base lunaire permanente » : avis Ambitieux, « plausible à partir de 2038 ». Dans « Et si… ? », monter « Retour humain sur la Lune » à 3 : l'avis devient Plausible. | « Le musée se relie au jeu Museum of Humanity de l'autre équipe. Pour chaque objet du jeu, il lit la description, retrouve les technologies nécessaires et leurs vraies origines, et reconstruit le chemin jusqu'en 2046 et au-delà. Avec le simulateur, on change une hypothèse, et l'avis se recalcule aussitôt. » |
| **1:55 – 2:25** Hors connexion | Couper le Wi-Fi à l'écran. L'indicateur passe à « Hors ligne ». Recharger, poser une question en arabe : « كيف تعلم الذكاء الاصطناعي لغتي؟ » (« Comment l'IA a-t-elle appris ma langue ? »). La salle 2 s'ouvre sur Whisper, de droite à gauche. | « Coupons Internet. L'indicateur passe hors ligne, et tout fonctionne encore, même en arabe. » |
| **2:25 – 2:40** Première visite sans réseau | Brancher la clé USB sur le second PC, double-cliquer sur `index.html`, poser une question. | « Même sur un ordinateur qui n'a jamais vu l'application : un double-clic depuis une clé USB suffit. » |
| **2:40 – 2:55** La preuve frugale | Page **Mesures** : fichiers servis depuis le cache, temps de recherche ; puis le terminal avec `node tools/budget.js` (43,1 Ko). | « Le musée pèse 43 kilo-octets compressés, sans aucun modèle à télécharger. Chaque question prend une fraction de milliseconde. Musée 2046 : une IA accessible à tous, même sans Internet. » |

**Règles de tournage**
- Ne montrer que de vrais résultats de l'app ; ne rien simuler au montage.
- Garder chaque plan d'écran au moins 3 secondes pour qu'on puisse lire.
- Sous-titrer en français ; ajouter l'arabe si le temps le permet.
