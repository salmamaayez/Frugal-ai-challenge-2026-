/* Base de connaissances du musée : arbre technologique écrit par l'équipe.
   Fichier .js (et non .json) pour que l'app s'ouvre par double-clic (file://) sans serveur.

   Règles (vérifiées par « node tools/valider.js ») :
   - statut "reel"       : annee <= 2026, source obligatoire (url https vérifiable)
   - statut "projection" : 2026 < annee < 2046, pas une prédiction, une tendance plausible
   - statut "fiction"    : annee = 2046 (racine d'une salle)
   - prerequis : étapes plus anciennes (ou de même année) ; pas de cycle
   - textes en fr / en / ar obligatoires ; "has" (hassaniya) optionnel, écrit uniquement par un locuteur
   - les étapes communes (apprentissage profond, Transformer…) sont partagées entre salles : ne pas les dupliquer */
(function (G) {
  'use strict';
  var M = G.Musee = G.Musee || {};

  M.donnees = {
    version: 1,

    salles: [
      {
        id: 'ia-de-poche',
        racine: 'ia-poche-2046',
        icone: '📱',
        titre: {
          fr: "L'IA de poche pour tous, hors ligne",
          en: 'Pocket AI for everyone, offline',
          ar: 'ذكاء اصطناعي في الجيب للجميع، دون إنترنت'
        },
        resume: {
          fr: 'Comment un assistant intelligent est devenu utilisable par tous, sur un petit téléphone, sans connexion.',
          en: 'How a smart assistant became usable by everyone, on a small phone, with no connection.',
          ar: 'كيف أصبح المساعد الذكي في متناول الجميع على هاتف بسيط ودون اتصال.'
        },
        exemple: {
          fr: "Comment l'IA est-elle devenue accessible sans Internet ?",
          en: 'How did AI become available without the Internet?',
          ar: 'كيف أصبح الذكاء الاصطناعي متاحًا دون إنترنت؟'
        },
        // Mots-clés et lexique : servent à la recherche (TF-IDF). "has" = lexique hassaniya fait main.
        motsCles: {
          fr: ['intelligence artificielle', 'IA', 'assistant intelligent', 'hors ligne', 'internet', 'connexion', 'réseau',
               'téléphone', 'smartphone', 'portable', 'poche', 'petit modèle', 'modèle de langage', 'chatbot',
               'accessible', 'gratuit', 'appareil peu puissant', 'frugal', 'léger', 'puce', 'ordinateur'],
          en: ['artificial intelligence', 'AI', 'smart assistant', 'offline', 'internet', 'connection', 'network',
               'phone', 'smartphone', 'mobile', 'pocket', 'small model', 'language model', 'chatbot',
               'accessible', 'free', 'on-device', 'low-end device', 'frugal', 'lightweight', 'chip', 'computer'],
          ar: ['ذكاء اصطناعي', 'مساعد ذكي', 'دون اتصال', 'إنترنت', 'انترنت', 'شبكة', 'هاتف', 'جوال', 'محمول',
               'نموذج لغوي', 'نموذج صغير', 'روبوت محادثة', 'متاح للجميع', 'مجاني', 'جهاز بسيط', 'حاسوب'],
          has: []
        }
      },
      {
        id: 'ia-dans-sa-langue',
        racine: 'langue-2046',
        icone: '🗣️',
        titre: {
          fr: "Parler à l'IA dans sa langue",
          en: 'Talking to AI in your own language',
          ar: 'التحدث إلى الذكاء الاصطناعي بلغتك'
        },
        resume: {
          fr: 'Comment les machines ont appris à comprendre et à parler toutes les langues, même les moins écrites comme le hassaniya.',
          en: 'How machines learned to understand and speak every language, even rarely written ones like Hassaniya.',
          ar: 'كيف تعلّمت الآلات فهم كل اللغات والتحدث بها، حتى القليلة الكتابة مثل الحسانية.'
        },
        exemple: {
          fr: "Comment l'IA a-t-elle appris à parler ma langue ?",
          en: 'How did AI learn to speak my language?',
          ar: 'كيف تعلّم الذكاء الاصطناعي التحدث بلغتي؟'
        },
        motsCles: {
          fr: ['langue', 'langues', 'langue maternelle', 'traduction', 'traduire', 'traducteur', 'voix', 'parler', 'parole',
               'oral', 'dictée', 'reconnaissance vocale', 'hassaniya', 'arabe', 'dialecte', 'langues africaines',
               'langue locale', 'multilingue', 'comprendre', 'lire', 'analphabète', 'écouter'],
          en: ['language', 'languages', 'mother tongue', 'translation', 'translate', 'translator', 'voice', 'speak', 'speech',
               'spoken', 'dictation', 'speech recognition', 'hassaniya', 'arabic', 'dialect', 'african languages',
               'local language', 'multilingual', 'understand', 'read', 'illiterate', 'listen'],
          ar: ['لغة', 'لغتي', 'بلغتي', 'لغات', 'اللغة الأم', 'ترجمة', 'مترجم', 'صوت', 'كلام', 'يتكلم', 'التعرف على الكلام',
               'الحسانية', 'حسانية', 'العربية', 'لهجة', 'لغات أفريقية', 'لغة محلية', 'متعدد اللغات', 'يفهم', 'قراءة', 'أمي'],
          has: []
        }
      }
    ],

    etapes: {
      /* ================= Étapes communes ================= */
      'apprentissage-profond-2012': {
        annee: 2012, statut: 'reel', prerequis: [],
        titre: {
          fr: 'Les réseaux de neurones profonds font leurs preuves',
          en: 'Deep neural networks prove themselves',
          ar: 'الشبكات العصبية العميقة تُثبت جدارتها'
        },
        enfant: {
          fr: "Des chercheurs apprennent à un ordinateur à reconnaître des images en lui montrant plus d'un million de photos. Il devient bien meilleur que tous les programmes d'avant.",
          en: 'Researchers teach a computer to recognise pictures by showing it more than a million photos. It becomes far better than every program before it.',
          ar: 'علّم باحثون حاسوبًا التعرّف على الصور بعد أن أروه أكثر من مليون صورة، فصار أفضل بكثير من كل البرامج السابقة.'
        },
        adulte: {
          fr: "En 2012, le réseau AlexNet (Krizhevsky, Sutskever, Hinton), entraîné sur des cartes graphiques, remporte le concours ImageNet avec une avance nette. C'est le départ de l'apprentissage profond moderne, base de toutes les IA actuelles.",
          en: 'In 2012, AlexNet (Krizhevsky, Sutskever, Hinton), trained on graphics cards, wins the ImageNet competition by a clear margin. This is the start of modern deep learning, the basis of all of today’s AI.',
          ar: 'في عام 2012 فازت الشبكة AlexNet (كريجيفسكي وسوتسكيفر وهينتون)، المدرَّبة على بطاقات الرسوميات، بمسابقة ImageNet بفارق واضح. كانت تلك انطلاقة التعلّم العميق الحديث الذي تقوم عليه تقنيات الذكاء الاصطناعي اليوم.'
        },
        obstacles: {
          fr: 'Il fallait énormément de calcul et de données étiquetées ; les cartes graphiques (GPU) et la base ImageNet ont levé ces deux verrous.',
          en: 'It needed huge amounts of computation and labelled data; graphics cards (GPUs) and the ImageNet dataset removed both barriers.',
          ar: 'كان الأمر يتطلب حسابات هائلة وبيانات مصنّفة كثيرة؛ وقد أزالت بطاقات الرسوميات وقاعدة ImageNet هذين العائقين.'
        },
        technologies: {
          fr: "Cartes graphiques NVIDIA, base d'images ImageNet, réseaux convolutifs.",
          en: 'NVIDIA graphics cards, the ImageNet image dataset, convolutional networks.',
          ar: 'بطاقات رسوميات NVIDIA، قاعدة صور ImageNet، الشبكات الالتفافية.'
        },
        source: { titre: 'AlexNet (Wikipedia)', url: 'https://en.wikipedia.org/wiki/AlexNet' }
      },

      'transformer-2017': {
        annee: 2017, statut: 'reel', prerequis: ['apprentissage-profond-2012'],
        titre: {
          fr: "Le Transformer : l'IA apprend à lire des phrases entières",
          en: 'The Transformer: AI learns to read whole sentences',
          ar: 'المحوِّل (Transformer): الذكاء الاصطناعي يتعلّم قراءة جمل كاملة'
        },
        enfant: {
          fr: "Des chercheurs inventent une façon pour l'ordinateur de regarder tous les mots d'une phrase en même temps et de voir lesquels vont ensemble.",
          en: 'Researchers invent a way for the computer to look at all the words of a sentence at once and see which ones belong together.',
          ar: 'ابتكر باحثون طريقة تجعل الحاسوب ينظر إلى كل كلمات الجملة في وقت واحد ويرى أيّها يرتبط ببعض.'
        },
        adulte: {
          fr: "L'article « Attention Is All You Need » (Google, 2017) présente le Transformer, fondé sur le mécanisme d'attention. Il améliore la traduction automatique et devient l'architecture de presque tous les modèles de langage et de parole actuels.",
          en: 'The paper “Attention Is All You Need” (Google, 2017) introduces the Transformer, built on the attention mechanism. It improves machine translation and becomes the architecture of almost every current language and speech model.',
          ar: 'قدّمت ورقة «Attention Is All You Need» (غوغل، 2017) بنية المحوِّل القائمة على آلية الانتباه. حسّنت الترجمة الآلية وأصبحت أساس معظم النماذج اللغوية والصوتية الحالية.'
        },
        obstacles: {
          fr: "Les modèles précédents (réseaux récurrents) lisaient mot par mot, lentement ; l'attention permet de tout calculer en parallèle.",
          en: 'Earlier models (recurrent networks) read word by word, slowly; attention lets everything be computed in parallel.',
          ar: 'كانت النماذج السابقة (الشبكات التكرارية) تقرأ كلمة بكلمة وببطء؛ أما الانتباه فيسمح بحساب كل شيء بالتوازي.'
        },
        technologies: {
          fr: 'Processeurs GPU et TPU, grands corpus de textes, apprentissage profond.',
          en: 'GPU and TPU processors, large text corpora, deep learning.',
          ar: 'معالجات GPU وTPU، مدوّنات نصية كبيرة، التعلّم العميق.'
        },
        source: { titre: 'Vaswani et al., Attention Is All You Need (arXiv, 2017)', url: 'https://arxiv.org/abs/1706.03762' }
      },

      /* ================= Salle « L'IA de poche » ================= */
      'mobilenets-2017': {
        annee: 2017, statut: 'reel', prerequis: ['apprentissage-profond-2012'],
        titre: {
          fr: 'Des réseaux de neurones conçus pour les téléphones',
          en: 'Neural networks designed for phones',
          ar: 'شبكات عصبية مصمَّمة للهواتف'
        },
        enfant: {
          fr: 'Au lieu de faire une IA géante, des ingénieurs en dessinent une petite et maligne, qui tient dans un téléphone.',
          en: 'Instead of building a giant AI, engineers design a small, clever one that fits in a phone.',
          ar: 'بدلًا من صنع ذكاء اصطناعي عملاق، صمّم مهندسون واحدًا صغيرًا وذكيًا يتّسع له الهاتف.'
        },
        adulte: {
          fr: "MobileNets (Google, 2017) utilise des convolutions séparables en profondeur pour réduire fortement les calculs et le nombre de paramètres, avec une précision proche des grands modèles. L'IA commence à tourner directement sur l'appareil.",
          en: 'MobileNets (Google, 2017) uses depthwise separable convolutions to sharply cut computation and parameters while staying close to large models in accuracy. AI starts running directly on the device.',
          ar: 'استخدمت MobileNets (غوغل، 2017) الالتفافات القابلة للفصل عمقيًا لتقليل الحسابات وعدد المعاملات بشكل كبير مع دقة قريبة من النماذج الكبيرة. بدأ الذكاء الاصطناعي يعمل مباشرة على الجهاز.'
        },
        obstacles: {
          fr: 'Les téléphones ont peu de mémoire, peu de puissance de calcul et une batterie limitée.',
          en: 'Phones have little memory, little computing power and a limited battery.',
          ar: 'للهواتف ذاكرة قليلة وقدرة حسابية محدودة وبطارية محدودة.'
        },
        technologies: {
          fr: 'Processeurs ARM des smartphones, bibliothèques de calcul mobile.',
          en: 'ARM smartphone processors, mobile computing libraries.',
          ar: 'معالجات ARM في الهواتف الذكية، مكتبات الحوسبة للأجهزة المحمولة.'
        },
        source: { titre: 'Howard et al., MobileNets (arXiv, 2017)', url: 'https://arxiv.org/abs/1704.04861' }
      },

      'quantification-2017': {
        annee: 2017, statut: 'reel', prerequis: ['apprentissage-profond-2012'],
        titre: {
          fr: 'Calculer avec des nombres plus petits : la quantification',
          en: 'Computing with smaller numbers: quantization',
          ar: 'الحساب بأعداد أصغر: التكميم'
        },
        enfant: {
          fr: "On apprend à l'IA à compter avec des petits nombres au lieu de nombres très précis. Elle devient environ quatre fois plus légère.",
          en: 'AI is taught to count with small numbers instead of very precise ones. It becomes about four times lighter.',
          ar: 'تعلّم الذكاء الاصطناعي الحساب بأعداد صغيرة بدلًا من أعداد دقيقة جدًا، فصار أخفّ بنحو أربع مرات.'
        },
        adulte: {
          fr: "Jacob et al. (Google, 2017) montrent qu'un réseau peut calculer avec des entiers sur 8 bits au lieu de nombres à virgule sur 32 bits : le modèle est environ 4 fois plus petit et plus rapide sur téléphone, pour une perte de précision faible. Notre application utilise elle-même des modèles quantifiés.",
          en: 'Jacob et al. (Google, 2017) show that a network can compute with 8-bit integers instead of 32-bit floating-point numbers: the model is about 4 times smaller and faster on phones, with little loss of accuracy. Our own app uses quantized models.',
          ar: 'بيّن جاكوب وزملاؤه (غوغل، 2017) أن الشبكة تستطيع الحساب بأعداد صحيحة من 8 بتات بدلًا من أعداد عشرية من 32 بتًا: يصبح النموذج أصغر بنحو 4 مرات وأسرع على الهاتف مع خسارة طفيفة في الدقة. وتطبيقنا نفسه يستخدم نماذج مكمَّمة.'
        },
        obstacles: {
          fr: 'Réduire la précision fait perdre de la qualité ; il a fallu entraîner les modèles en tenant compte de cette réduction.',
          en: 'Lower precision costs quality; models had to be trained with that reduction in mind.',
          ar: 'تقليل الدقة يُفقد جزءًا من الجودة؛ فكان لا بد من تدريب النماذج مع أخذ هذا التقليل في الحسبان.'
        },
        technologies: {
          fr: 'Processeurs mobiles rapides sur les calculs entiers, bibliothèques comme TensorFlow Lite.',
          en: 'Mobile processors fast at integer maths, libraries such as TensorFlow Lite.',
          ar: 'معالجات محمولة سريعة في الحساب بالأعداد الصحيحة، ومكتبات مثل TensorFlow Lite.'
        },
        source: { titre: 'Jacob et al., Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference (arXiv, 2017)', url: 'https://arxiv.org/abs/1712.05877' }
      },

      'petits-modeles-2024': {
        annee: 2024, statut: 'reel', prerequis: ['transformer-2017', 'mobilenets-2017', 'quantification-2017'],
        titre: {
          fr: 'Un modèle de langage tourne sur un téléphone, sans Internet',
          en: 'A language model runs on a phone, with no Internet',
          ar: 'نموذج لغوي يعمل على هاتف دون إنترنت'
        },
        enfant: {
          fr: "Un téléphone peut maintenant discuter avec toi grâce à une IA rangée à l'intérieur, sans se connecter à Internet.",
          en: 'A phone can now chat with you thanks to an AI stored inside it, without connecting to the Internet.',
          ar: 'صار الهاتف قادرًا على محادثتك بفضل ذكاء اصطناعي مخزَّن بداخله، دون الاتصال بالإنترنت.'
        },
        adulte: {
          fr: 'Le rapport technique Phi-3 (Microsoft, 2024) décrit phi-3-mini, un modèle de 3,8 milliards de paramètres qui, quantifié sur 4 bits (environ 1,8 Go), fonctionne hors ligne sur un smartphone récent. Les petits modèles ouverts se multiplient.',
          en: 'The Phi-3 technical report (Microsoft, 2024) describes phi-3-mini, a 3.8-billion-parameter model that, quantized to 4 bits (about 1.8 GB), runs offline on a recent smartphone. Small open models multiply.',
          ar: 'يصف التقرير التقني Phi-3 (مايكروسوفت، 2024) النموذج phi-3-mini ذا 3.8 مليار معامل، الذي يعمل دون اتصال على هاتف ذكي حديث بعد تكميمه إلى 4 بتات (نحو 1.8 غيغابايت). وتتكاثر النماذج الصغيرة المفتوحة.'
        },
        obstacles: {
          fr: 'Il faut encore un téléphone récent et cher, et ces modèles restent faibles dans beaucoup de langues, comme le hassaniya.',
          en: 'A recent, expensive phone is still needed, and these models remain weak in many languages, such as Hassaniya.',
          ar: 'ما زال الأمر يتطلب هاتفًا حديثًا وغاليًا، وتبقى هذه النماذج ضعيفة في لغات كثيرة مثل الحسانية.'
        },
        technologies: {
          fr: 'Quantification sur 4 bits, puces IA (NPU) des smartphones, données d’entraînement très filtrées.',
          en: '4-bit quantization, smartphone AI chips (NPUs), heavily filtered training data.',
          ar: 'التكميم إلى 4 بتات، شرائح الذكاء الاصطناعي (NPU) في الهواتف، بيانات تدريب منقّاة بعناية.'
        },
        source: { titre: 'Microsoft, Phi-3 Technical Report (arXiv, 2024)', url: 'https://arxiv.org/abs/2404.14219' }
      },

      'modeles-1md-2030': {
        annee: 2030, statut: 'projection', prerequis: ['petits-modeles-2024'],
        titre: {
          fr: "Des IA d'environ un milliard de paramètres sur les téléphones d'entrée de gamme",
          en: 'AIs of about one billion parameters on entry-level phones',
          ar: 'نماذج ذكاء اصطناعي بنحو مليار معامل على الهواتف البسيطة'
        },
        enfant: {
          fr: 'Les IA deviennent assez petites pour tenir dans les téléphones les moins chers, tout en restant utiles pour les questions de tous les jours.',
          en: 'AIs become small enough to fit in the cheapest phones, while staying useful for everyday questions.',
          ar: 'تصبح نماذج الذكاء الاصطناعي صغيرة بما يكفي لتعمل على أرخص الهواتف، مع بقائها مفيدة لأسئلة الحياة اليومية.'
        },
        adulte: {
          fr: "Projection : en prolongeant les tendances 2017-2025 (quantification, distillation, puces IA intégrées), des modèles d'environ un milliard de paramètres atteignent, pour les tâches courantes, un niveau utile et tournent sur des téléphones bon marché.",
          en: 'Projection: extending the 2017-2025 trends (quantization, distillation, built-in AI chips), models of about one billion parameters reach a useful level for everyday tasks and run on cheap phones.',
          ar: 'استشراف: باستمرار اتجاهات 2017-2025 (التكميم، التقطير، شرائح الذكاء الاصطناعي المدمجة) تبلغ نماذج بنحو مليار معامل مستوى مفيدًا في المهام اليومية وتعمل على هواتف رخيصة.'
        },
        obstacles: {
          fr: 'Mémoire limitée, consommation d’énergie, coût des puces IA, qualité dans les langues peu dotées.',
          en: 'Limited memory, energy use, cost of AI chips, quality in low-resource languages.',
          ar: 'الذاكرة المحدودة، استهلاك الطاقة، كلفة شرائح الذكاء الاصطناعي، الجودة في اللغات قليلة الموارد.'
        },
        technologies: {
          fr: 'Quantification sur 4 bits ou moins, distillation de grands modèles vers de petits, puces IA dans les téléphones bon marché.',
          en: '4-bit or lower quantization, distillation of large models into small ones, AI chips in cheap phones.',
          ar: 'تكميم إلى 4 بتات أو أقل، تقطير النماذج الكبيرة إلى صغيرة، شرائح ذكاء اصطناعي في الهواتف الرخيصة.'
        }
      },

      'assistants-locaux-2038': {
        annee: 2038, statut: 'projection', prerequis: ['modeles-1md-2030'],
        titre: {
          fr: 'Des assistants hors ligne dans les écoles et les centres de santé',
          en: 'Offline assistants in schools and health centres',
          ar: 'مساعدات تعمل دون اتصال في المدارس والمراكز الصحية'
        },
        enfant: {
          fr: "Dans les écoles et les dispensaires, même loin des villes, un assistant intelligent aide les élèves et les soignants sans avoir besoin d'Internet.",
          en: 'In schools and clinics, even far from cities, a smart assistant helps pupils and carers without needing the Internet.',
          ar: 'في المدارس والمستوصفات، حتى البعيدة عن المدن، يساعد مساعد ذكي التلاميذ والممرضين دون حاجة إلى الإنترنت.'
        },
        adulte: {
          fr: 'Projection : des assistants locaux, vérifiés pour l’éducation et la santé, sont installés sur des appareils partagés et mis à jour par clé USB ou réseau local. Ils indiquent clairement quand ils ne savent pas.',
          en: 'Projection: local assistants, checked for education and health, are installed on shared devices and updated by USB stick or local network. They clearly say when they do not know.',
          ar: 'استشراف: تُثبَّت مساعدات محلية، مُتحقَّق منها للتعليم والصحة، على أجهزة مشتركة وتُحدَّث بمفتاح USB أو بشبكة محلية. وتصرّح بوضوح عندما لا تعرف.'
        },
        obstacles: {
          fr: 'Fiabilité des réponses, mise à jour des connaissances sans connexion, formation des utilisateurs, confiance du public.',
          en: 'Reliability of answers, updating knowledge without a connection, user training, public trust.',
          ar: 'موثوقية الإجابات، تحديث المعارف دون اتصال، تدريب المستخدمين، ثقة الناس.'
        },
        technologies: {
          fr: 'Petits modèles spécialisés, recherche dans des bases de connaissances locales, réseaux locaux sans Internet.',
          en: 'Small specialised models, search over local knowledge bases, local networks without Internet.',
          ar: 'نماذج صغيرة متخصصة، البحث في قواعد معرفة محلية، شبكات محلية دون إنترنت.'
        }
      },

      'ia-poche-2046': {
        annee: 2046, statut: 'fiction', prerequis: ['assistants-locaux-2038'],
        titre: {
          fr: 'Chaque personne a une IA de poche, même sans Internet',
          en: 'Everyone has a pocket AI, even without the Internet',
          ar: 'لكل شخص ذكاء اصطناعي في جيبه، حتى دون إنترنت'
        },
        enfant: {
          fr: 'En 2046, tout le monde, partout, peut poser une question à une IA sur un petit appareil pas cher, même au milieu du désert, sans réseau.',
          en: 'In 2046, everyone, everywhere, can ask an AI a question on a small cheap device, even in the middle of the desert, with no network.',
          ar: 'في عام 2046 يستطيع الجميع، في كل مكان، طرح سؤال على ذكاء اصطناعي في جهاز صغير رخيص، حتى في وسط الصحراء ودون شبكة.'
        },
        adulte: {
          fr: "Fiction : une IA utile, gratuite et honnête sur ses limites fonctionne entièrement sur des appareils modestes. L'accès au savoir ne dépend plus de la connexion ni du prix des forfaits.",
          en: 'Fiction: a useful, free AI that is honest about its limits runs entirely on modest devices. Access to knowledge no longer depends on connectivity or data prices.',
          ar: 'خيال: ذكاء اصطناعي مفيد ومجاني وصادق بشأن حدوده يعمل كليًا على أجهزة متواضعة. لم يعد الوصول إلى المعرفة مرهونًا بالاتصال ولا بأسعار الباقات.'
        },
        obstacles: {
          fr: 'Rendre l’IA vraiment frugale, fiable et compréhensible pour tous, y compris les personnes qui ne lisent pas.',
          en: 'Making AI truly frugal, reliable and understandable for everyone, including people who cannot read.',
          ar: 'جعل الذكاء الاصطناعي مقتصدًا وموثوقًا ومفهومًا للجميع حقًا، بمن فيهم من لا يقرأ.'
        },
        technologies: {
          fr: 'Toutes les étapes de cette visite.',
          en: 'Every step of this tour.',
          ar: 'كل مراحل هذه الجولة.'
        }
      },

      /* ================= Salle « Parler à l'IA dans sa langue » ================= */
      'common-voice-2017': {
        annee: 2017, statut: 'reel', prerequis: [],
        titre: {
          fr: 'Des volontaires donnent leur voix : Common Voice',
          en: 'Volunteers donate their voices: Common Voice',
          ar: 'متطوعون يتبرّعون بأصواتهم: Common Voice'
        },
        enfant: {
          fr: 'Partout dans le monde, des gens enregistrent leur voix en lisant des phrases, pour que les ordinateurs apprennent à comprendre toutes les langues.',
          en: 'All over the world, people record their voices reading sentences, so that computers can learn to understand every language.',
          ar: 'في كل أنحاء العالم يسجّل الناس أصواتهم وهم يقرؤون جملًا، لكي تتعلّم الحواسيب فهم كل اللغات.'
        },
        adulte: {
          fr: 'Mozilla lance Common Voice en 2017 : un jeu de données vocales ouvert, construit par des volontaires et publié sous licence libre. Il couvre aujourd’hui plus de 100 langues, dont des langues absentes des données commerciales.',
          en: 'Mozilla launches Common Voice in 2017: an open voice dataset built by volunteers and released under a free licence. It now covers more than 100 languages, including languages missing from commercial data.',
          ar: 'أطلقت موزيلا مشروع Common Voice عام 2017: مجموعة بيانات صوتية مفتوحة يبنيها متطوعون وتُنشر برخصة حرة. وهي تغطي اليوم أكثر من 100 لغة، منها لغات غائبة عن البيانات التجارية.'
        },
        obstacles: {
          fr: 'Les entreprises gardaient leurs données vocales ; les petites langues n’avaient presque aucun enregistrement.',
          en: 'Companies kept their voice data private; small languages had almost no recordings.',
          ar: 'كانت الشركات تحتفظ ببياناتها الصوتية؛ ولم يكن للغات الصغيرة تقريبًا أي تسجيلات.'
        },
        technologies: {
          fr: 'Navigateur web et micro du téléphone, contribution participative, licence libre.',
          en: 'Web browser and phone microphone, crowdsourcing, free licence.',
          ar: 'متصفح الويب وميكروفون الهاتف، المساهمة التشاركية، الرخصة الحرة.'
        },
        source: { titre: 'Mozilla Common Voice', url: 'https://commonvoice.mozilla.org/' }
      },

      'nllb-2022': {
        annee: 2022, statut: 'reel', prerequis: ['transformer-2017'],
        titre: {
          fr: 'Un seul modèle traduit 200 langues',
          en: 'A single model translates 200 languages',
          ar: 'نموذج واحد يترجم 200 لغة'
        },
        enfant: {
          fr: 'Une IA apprend à traduire entre 200 langues, dont beaucoup de langues d’Afrique que les traducteurs automatiques ignoraient.',
          en: 'An AI learns to translate between 200 languages, including many African languages that machine translators used to ignore.',
          ar: 'تعلّم ذكاء اصطناعي الترجمة بين 200 لغة، منها لغات أفريقية كثيرة كانت برامج الترجمة الآلية تتجاهلها.'
        },
        adulte: {
          fr: 'Le projet NLLB-200 (« No Language Left Behind », Meta, 2022) publie un modèle ouvert de traduction entre 200 langues, avec un effort particulier sur les langues peu dotées, notamment africaines.',
          en: 'The NLLB-200 project (“No Language Left Behind”, Meta, 2022) releases an open model translating between 200 languages, with a special focus on low-resource languages, especially African ones.',
          ar: 'نشر مشروع NLLB-200 («لا لغة تُترك خلفًا»، ميتا، 2022) نموذجًا مفتوحًا للترجمة بين 200 لغة، مع اهتمام خاص باللغات قليلة الموارد، ولا سيما الأفريقية.'
        },
        obstacles: {
          fr: 'Très peu de textes traduits existent pour beaucoup de langues ; le hassaniya, par exemple, reste très peu représenté dans les données.',
          en: 'Very few translated texts exist for many languages; Hassaniya, for example, remains barely represented in the data.',
          ar: 'النصوص المترجمة نادرة جدًا في لغات كثيرة؛ فالحسانية مثلًا ما زالت ممثَّلة بشكل ضئيل جدًا في البيانات.'
        },
        technologies: {
          fr: 'Transformers, données collectées sur le web, évaluation par des locuteurs natifs.',
          en: 'Transformers, web-mined data, evaluation by native speakers.',
          ar: 'المحوِّلات، بيانات مجمَّعة من الويب، تقييم من متحدثين أصليين.'
        },
        source: { titre: 'NLLB Team, No Language Left Behind (arXiv, 2022)', url: 'https://arxiv.org/abs/2207.04672' }
      },

      'whisper-2022': {
        annee: 2022, statut: 'reel', prerequis: ['transformer-2017'],
        titre: {
          fr: 'Une IA ouverte comprend la parole dans près de 100 langues',
          en: 'An open AI understands speech in nearly 100 languages',
          ar: 'ذكاء اصطناعي مفتوح يفهم الكلام بنحو 100 لغة'
        },
        enfant: {
          fr: "Une IA apprend à écrire ce qu'on lui dit à voix haute, dans des dizaines de langues, en écoutant énormément d'enregistrements.",
          en: 'An AI learns to write down what is said out loud, in dozens of languages, by listening to a huge number of recordings.',
          ar: 'تعلّم ذكاء اصطناعي كتابة ما يُقال بصوت عالٍ، بعشرات اللغات، بعد الاستماع إلى عدد هائل من التسجيلات.'
        },
        adulte: {
          fr: 'Whisper (OpenAI, 2022) est entraîné sur 680 000 heures d’audio et transcrit la parole dans près de 100 langues. Ses modèles sont publiés ; la plus petite version (39 millions de paramètres) peut tourner dans un navigateur.',
          en: 'Whisper (OpenAI, 2022) is trained on 680,000 hours of audio and transcribes speech in nearly 100 languages. Its models are released; the smallest one (39 million parameters) can run in a browser.',
          ar: 'دُرِّب Whisper (أوبن إيه آي، 2022) على 680 ألف ساعة من الصوت، ويحوّل الكلام إلى نص بنحو 100 لغة. نماذجه منشورة، وأصغرها (39 مليون معامل) يمكن تشغيله داخل المتصفح.'
        },
        obstacles: {
          fr: "Les langues peu dotées sont bien moins reconnues que l'anglais ; les grands modèles restent lourds.",
          en: 'Low-resource languages are recognised far less well than English; the large models remain heavy.',
          ar: 'تُفهم اللغات قليلة الموارد أقل بكثير من الإنجليزية؛ وتبقى النماذج الكبيرة ثقيلة.'
        },
        technologies: {
          fr: 'Transformers, très grands corpus audio collectés sur le web.',
          en: 'Transformers, very large audio corpora collected from the web.',
          ar: 'المحوِّلات، مدوّنات صوتية ضخمة مجمَّعة من الويب.'
        },
        source: { titre: 'Radford et al., Robust Speech Recognition via Large-Scale Weak Supervision (arXiv, 2022)', url: 'https://arxiv.org/abs/2212.04356' }
      },

      'corpus-communautaires-2028': {
        annee: 2028, statut: 'projection', prerequis: ['common-voice-2017'],
        titre: {
          fr: 'Les communautés enregistrent leurs propres langues',
          en: 'Communities record their own languages',
          ar: 'المجتمعات تسجّل لغاتها بنفسها'
        },
        enfant: {
          fr: "Des écoles, des universités et des familles enregistrent et écrivent leur langue, comme le hassaniya, pour que l'IA puisse l'apprendre.",
          en: 'Schools, universities and families record and write down their language, such as Hassaniya, so that AI can learn it.',
          ar: 'تسجّل المدارس والجامعات والأسر لغتها وتكتبها، مثل الحسانية، لكي يتعلّمها الذكاء الاصطناعي.'
        },
        adulte: {
          fr: 'Projection : des universités (comme la FST de Nouakchott) et des associations constituent des corpus ouverts de parole et de texte pour les langues peu dotées, avec le consentement des locuteurs et des règles claires d’usage.',
          en: 'Projection: universities (such as FST Nouakchott) and associations build open speech and text corpora for low-resource languages, with speakers’ consent and clear usage rules.',
          ar: 'استشراف: تبني الجامعات (مثل كلية العلوم والتقنيات في نواكشوط) والجمعيات مدوّنات مفتوحة للكلام والنص في اللغات قليلة الموارد، بموافقة المتحدثين وبقواعد استخدام واضحة.'
        },
        obstacles: {
          fr: 'Langues surtout orales, orthographes variables, consentement et propriété des données, financement.',
          en: 'Mostly spoken languages, varying spellings, consent and data ownership, funding.',
          ar: 'لغات شفهية في الغالب، كتابة غير موحّدة، الموافقة وملكية البيانات، التمويل.'
        },
        technologies: {
          fr: 'Téléphones pour enregistrer, plateformes comme Common Voice, licences ouvertes.',
          en: 'Phones to record, platforms such as Common Voice, open licences.',
          ar: 'الهواتف للتسجيل، منصات مثل Common Voice، الرخص المفتوحة.'
        }
      },

      'traduction-hors-ligne-2034': {
        annee: 2034, statut: 'projection', prerequis: ['corpus-communautaires-2028', 'nllb-2022', 'whisper-2022'],
        titre: {
          fr: 'La traduction de la parole, hors ligne, pour des milliers de langues',
          en: 'Offline speech translation for thousands of languages',
          ar: 'ترجمة الكلام دون اتصال لآلاف اللغات'
        },
        enfant: {
          fr: "Tu parles dans ta langue, le téléphone répond à voix haute dans la langue de l'autre personne, même sans réseau.",
          en: 'You speak in your language, and the phone answers out loud in the other person’s language, even with no network.',
          ar: 'تتكلم بلغتك فيجيب الهاتف بصوت عالٍ بلغة الشخص الآخر، حتى دون شبكة.'
        },
        adulte: {
          fr: "Projection : des modèles de parole et de traduction compacts, entraînés sur les corpus communautaires, traduisent directement de la parole à la parole sur l'appareil, pour des milliers de langues.",
          en: 'Projection: compact speech and translation models, trained on community corpora, translate directly from speech to speech on the device, for thousands of languages.',
          ar: 'استشراف: نماذج مدمجة للكلام والترجمة، مدرَّبة على المدوّنات المجتمعية، تترجم مباشرة من كلام إلى كلام على الجهاز لآلاف اللغات.'
        },
        obstacles: {
          fr: 'Accents et dialectes, langues sans écriture standard, évaluation de la qualité, taille des modèles.',
          en: 'Accents and dialects, languages without a standard spelling, quality evaluation, model size.',
          ar: 'اللكنات واللهجات، لغات بلا كتابة موحّدة، تقييم الجودة، حجم النماذج.'
        },
        technologies: {
          fr: 'Modèles parole-à-parole compacts, quantification, corpus ouverts.',
          en: 'Compact speech-to-speech models, quantization, open corpora.',
          ar: 'نماذج مدمجة من كلام إلى كلام، التكميم، المدوّنات المفتوحة.'
        }
      },

      'langue-2046': {
        annee: 2046, statut: 'fiction', prerequis: ['traduction-hors-ligne-2034'],
        titre: {
          fr: "Chacun parle à l'IA dans sa langue maternelle",
          en: 'Everyone talks to AI in their mother tongue',
          ar: 'كل شخص يتحدث إلى الذكاء الاصطناعي بلغته الأم'
        },
        enfant: {
          fr: 'En 2046, une grand-mère peut parler hassaniya à son téléphone, et il lui répond en hassaniya, sans Internet.',
          en: 'In 2046, a grandmother can speak Hassaniya to her phone, and it answers her in Hassaniya, with no Internet.',
          ar: 'في عام 2046 تستطيع جدّة أن تكلّم هاتفها بالحسانية فيجيبها بالحسانية، دون إنترنت.'
        },
        adulte: {
          fr: 'Fiction : aucune langue n’est laissée de côté. Les personnes qui ne lisent pas accèdent au savoir par la voix, dans leur langue, sans connexion.',
          en: 'Fiction: no language is left behind. People who cannot read access knowledge by voice, in their own language, with no connection.',
          ar: 'خيال: لا تُترك أي لغة خلفًا. يصل من لا يقرأ إلى المعرفة بالصوت وبلغته ودون اتصال.'
        },
        obstacles: {
          fr: 'Respecter les langues et leurs locuteurs, éviter les erreurs de traduction dangereuses (santé, droit).',
          en: 'Respecting languages and their speakers, avoiding dangerous translation errors (health, law).',
          ar: 'احترام اللغات ومتحدثيها، وتجنّب أخطاء الترجمة الخطرة (الصحة، القانون).'
        },
        technologies: {
          fr: 'Toutes les étapes de cette visite.',
          en: 'Every step of this tour.',
          ar: 'كل مراحل هذه الجولة.'
        }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
