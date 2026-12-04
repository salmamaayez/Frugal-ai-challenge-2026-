# Brouillon hassaniya — À RELIRE PAR UN LOCUTEUR

> ⚠ **Ce fichier n'est pas utilisé par l'application.** C'est une proposition écrite sans locuteur natif (par une IA). Elle contient sûrement des tournures d'arabe standard, des mots mal choisis ou des formes qui ne se disent pas.
>
> Règle du projet ([PLAN.md](PLAN.md), section 4) : seul un locuteur de l'équipe écrit les champs `has`. Ce brouillon sert seulement de point de départ pour lui faire gagner du temps.

## Comment relire

Pour chaque ligne, dans la colonne **Relecture** :

- `✓` si la proposition est correcte telle quelle ;
- la bonne formulation si elle doit changer ;
- `✗` pour la supprimer (le texte arabe restera affiché à la place, ce qui est le comportement actuel).

Une fois relu, l'intégration se fait ainsi :

| Partie | Fichier | Champ |
|---|---|---|
| Lexique | `data/musee.js` | `salles[…].motsCles.has` |
| Salles | `data/musee.js` | `salles[…].titre.has`, `resume.has`, `exemple.has` |
| Étapes | `data/musee.js` | `etapes[…].titre.has` |
| Interface | `js/textes.js` | `M.textes.has` (mêmes clés que `ar`) |

Puis lancer `node tools/valider.js` et `node tools/tester-recherche.js`.

Signes de confiance dans la colonne **Conf.** : 🟢 mot courant, probablement juste · 🟡 plausible, à vérifier · 🔴 incertain.

---

## 1. Lexique de recherche (`motsCles.has`)

C'est la partie la plus utile : la recherche découpe les mots en morceaux (TF-IDF sur n-grammes). Il faut donc les mots **tels que les gens les tapent vraiment**, avec leurs variantes d'orthographe. N'hésitez pas à en ajouter.

### Salle `ia-de-poche` (l'IA de poche, hors ligne)

| Proposition | Sens | Conf. | Relecture |
|---|---|---|---|
| ابلا انترنيت | sans Internet | 🟡 | |
| ابلا كونكسيون | sans connexion | 🟡 | |
| انترنيت | Internet | 🟢 | |
| الكونكسيون | la connexion | 🟡 | |
| الريزو | le réseau | 🟡 | |
| تلفون | téléphone | 🟢 | |
| تيليفون | téléphone (variante) | 🟢 | |
| البورتابل | le portable | 🟡 | |
| لوردينادير | l'ordinateur | 🟡 | |
| الكومبيتر | l'ordinateur (variante) | 🔴 | |
| فالجيب | dans la poche | 🟡 | |
| ذكاء اصطناعي | IA | 🟢 | |
| مساعد | assistant | 🟢 | |
| يخدم | ça marche / fonctionne | 🟡 | |
| ماهو غالي | pas cher | 🟡 | |
| ابلا اخلاص | gratuit (sans payer) | 🔴 | |
| تلفون صغير | petit téléphone | 🟡 | |

### Salle `ia-dans-sa-langue` (parler à l'IA dans sa langue)

| Proposition | Sens | Conf. | Relecture |
|---|---|---|---|
| حسانية | hassaniya | 🟢 | |
| الحسانية | le hassaniya | 🟢 | |
| بالحسانية | en hassaniya | 🟢 | |
| كلامنا | notre langue / parler | 🟡 | |
| لغتنا | notre langue | 🟢 | |
| لسان | langue | 🟡 | |
| يتكلم | il parle | 🟢 | |
| نتكلم | je parle | 🟢 | |
| الحس | la voix / le son | 🟡 | |
| يسمع | il écoute | 🟢 | |
| ترجم | traduire | 🟢 | |
| الترجمة | la traduction | 🟢 | |
| يفهم | il comprend | 🟢 | |
| يگرا | il lit | 🟡 | |
| ما يگرا | qui ne lit pas (analphabète) | 🔴 | |
| بولار | pulaar | 🟡 | |
| سوننكي | soninké | 🟡 | |
| ولف | wolof | 🟡 | |
| اللهجة | le dialecte | 🟢 | |

---

## 2. Salles (`titre`, `resume`, `exemple`)

### `ia-de-poche`

| Champ | Arabe (référence) | Proposition hassaniya | Conf. | Relecture |
|---|---|---|---|---|
| titre | ذكاء اصطناعي في الجيب للجميع، دون إنترنت | ذكاء اصطناعي فالجيب للجميع، ابلا انترنيت | 🟡 | |
| resume | كيف أصبح المساعد الذكي في متناول الجميع على هاتف بسيط ودون اتصال. | كيفاش ولّ المساعد الذكي يگدر يستعملو كل واحد، اعل تلفون صغير، ابلا كونكسيون. | 🔴 | |
| exemple | كيف أصبح الذكاء الاصطناعي متاحًا دون إنترنت؟ | كيفاش ولّ الذكاء الاصطناعي يخدم ابلا انترنيت؟ | 🟡 | |

### `ia-dans-sa-langue`

| Champ | Arabe (référence) | Proposition hassaniya | Conf. | Relecture |
|---|---|---|---|---|
| titre | التحدث إلى الذكاء الاصطناعي بلغتك | تكلم مع الذكاء الاصطناعي بلغتك | 🟡 | |
| resume | كيف تعلّمت الآلات فهم كل اللغات والتحدث بها، حتى القليلة الكتابة مثل الحسانية. | كيفاش تعلمو الماكينات يفهمو ويتكلمو گاع اللغات، حتى الّ ما تنكتب كثير كيف الحسانية. | 🔴 | |
| exemple | كيف تعلّم الذكاء الاصطناعي التحدث بلغتي؟ | كيفاش تعلم الذكاء الاصطناعي يتكلم بلغتي؟ | 🟡 | |

---

## 3. Titres des étapes (`etapes[…].titre.has`)

Ce sont les 14 éléments que signale `node tools/valider.js`. Les noms propres (Transformer, Common Voice…) restent tels quels.

| Étape | Arabe (référence) | Proposition hassaniya | Conf. | Relecture |
|---|---|---|---|---|
| apprentissage-profond-2012 | الشبكات العصبية العميقة تُثبت جدارتها | الشبكات العصبية العميقة تبيّن اعل شي تنفع | 🔴 | |
| transformer-2017 | المحوِّل (Transformer): الذكاء الاصطناعي يتعلّم قراءة جمل كاملة | المحوّل (Transformer): الذكاء الاصطناعي يتعلم يگرا جمل كاملة | 🟡 | |
| mobilenets-2017 | شبكات عصبية مصمَّمة للهواتف | شبكات عصبية امصممة للتلفونات | 🟡 | |
| quantification-2017 | الحساب بأعداد أصغر: التكميم | الحساب بأرقام اصغر: التكميم | 🟡 | |
| petits-modeles-2024 | نموذج لغوي يعمل على هاتف دون إنترنت | نموذج لغوي يخدم اعل تلفون ابلا انترنيت | 🟡 | |
| modeles-1md-2030 | نماذج ذكاء اصطناعي بنحو مليار معامل على الهواتف البسيطة | ذكاء اصطناعي فيه گريب مليار معامل اعل التلفونات الّ ماهي غالية | 🔴 | |
| assistants-locaux-2038 | مساعدات تعمل دون اتصال في المدارس والمراكز الصحية | مساعدين يخدمو ابلا انترنيت فالمدارس والمستوصفات | 🟡 | |
| ia-poche-2046 | لكل شخص ذكاء اصطناعي في جيبه، حتى دون إنترنت | كل واحد عندو ذكاء اصطناعي فجيبو، حتى ابلا انترنيت | 🟡 | |
| common-voice-2017 | متطوعون يتبرّعون بأصواتهم: Common Voice | متطوعين يعطو حسهم: Common Voice | 🔴 | |
| nllb-2022 | نموذج واحد يترجم 200 لغة | نموذج واحد يترجم 200 لغة | 🟢 | |
| whisper-2022 | ذكاء اصطناعي مفتوح يفهم الكلام بنحو 100 لغة | ذكاء اصطناعي مفتوح يفهم الكلام بگريب 100 لغة | 🟡 | |
| corpus-communautaires-2028 | المجتمعات تسجّل لغاتها بنفسها | المجتمعات تسجل لغاتها بيدها | 🔴 | |
| traduction-hors-ligne-2034 | ترجمة الكلام دون اتصال لآلاف اللغات | ترجمة الكلام ابلا انترنيت لآلاف اللغات | 🟡 | |
| langue-2046 | كل شخص يتحدث إلى الذكاء الاصطناعي بلغته الأم | كل واحد يتكلم مع الذكاء الاصطناعي بلغة امو | 🔴 | |

---

## 4. Interface (`M.textes.has`, libellés courts)

Seulement les libellés les plus visibles. Toute clé non remplie continue d'afficher l'arabe.

| Clé | Arabe (référence) | Proposition hassaniya | Conf. | Relecture |
|---|---|---|---|---|
| titre | ذكاء اصطناعي في متناول الجميع، حتى دون إنترنت | ذكاء اصطناعي لكل واحد، حتى ابلا انترنيت | 🟡 | |
| titreCourt | متحف 2046 | متحف 2046 | 🟢 | |
| passer | انتقل إلى المحتوى | امش للمحتوى | 🔴 | |
| navAccueil | المتحف | المتحف | 🟢 | |
| navJeu | اللعبة | اللعبة | 🟢 | |
| enLigne | متصل | عندك انترنيت | 🟡 | |
| horsLigne | غير متصل: كل شيء يعمل رغم ذلك | ما عندك انترنيت: كل شي يخدم ألا هو | 🔴 | |
| langue | اللغة | اللغة | 🟢 | |
| niveau | مستوى القراءة | مستوى الگراية | 🟡 | |
| enfant | طفل | ذري | 🟡 | |
| adulte | بالغ | كبير | 🟡 | |
| questionLabel | سؤالك | سؤالك | 🟢 | |
| questionAide | مثلًا: كيف تعلّم الذكاء الاصطناعي لغتي؟ | مثلا: كيفاش تعلم الذكاء الاصطناعي لغتي؟ | 🟡 | |
| demander | اسأل | اسأل | 🟢 | |
| essaie | جرّب: | جرّب: | 🟢 | |
| questionVide | اكتب سؤالًا أولًا. | اكتب سؤال قبل. | 🟡 | |
| sallesTitre | قاعات المتحف | قاعات المتحف | 🟢 | |
| pasEncore | ليس في متحفنا بعد | ماهو فمتحفنا مازال | 🟡 | |
| pasEncoreTexte | لا توجد لدينا قاعة حول هذا الموضوع. بدلًا من اختلاق إجابة، إليك أقرب القاعات: | ماعندنا قاعة اعل ذا الموضوع. بدل ما نخترعو جواب، هاذو أقرب القاعات: | 🔴 | |
| reponseTitre | جواب المتحف | جواب المتحف | 🟢 | |
| retour | العودة إلى المتحف | ارجع للمتحف | 🟡 | |
| reel | حقيقي | حقيقي | 🟢 | |
| projection | استشراف | توقّع | 🟡 | |
| fiction | خيال | خيال | 🟢 | |
| obstacles | العقبات | الصعوبات | 🟡 | |
| source | المصدر: | المصدر: | 🟢 | |
| ecouter | استمع | اسمع | 🟢 | |
| ecouterTout | استمع إلى الجولة كاملة | اسمع الجولة كاملة | 🟡 | |
| arreter | أوقف القراءة | وگّف الگراية | 🟡 | |
| voixIndispo | لا يوجد صوت مثبّت لهذه اللغة على هذا الجهاز. يبقى النص معروضًا. | ما فيه حس مثبّت لذي اللغة اعل ذا الجهاز. النص يبگى ظاهر. | 🔴 | |
| lectureFinie | انتهت الجولة. | الجولة كملت. | 🟡 | |
| oui | نعم | آه | 🟡 | |
| non | لا | لا | 🟢 | |

---

## Ce que ce brouillon ne couvre pas

Ces textes longs n'ont pas de proposition : une traduction faite sans locuteur y serait trop risquée. L'app continuera d'afficher l'arabe pour eux.

- les textes `enfant`, `adulte`, `obstacles` et `technologies` des 14 étapes ;
- les paragraphes « À propos » et les textes de la page **Mesures** ;
- les textes du mode jeu (`js/textes-jeu.js`).

**Une piste plus utile que la traduction écrite de ces textes longs :** enregistrer les fiches en audio hassaniya (tâche 7 de [PLAN.md](PLAN.md)). Le hassaniya est surtout parlé, donc l'audio touchera plus de visiteurs qu'un texte écrit.
