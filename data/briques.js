/* Briques technologiques : la base qui permet de « remonter » une description d'item du jeu jusqu'à ses racines réelles.
   Fichier .js (et non .json) pour que l'app s'ouvre par double-clic (file://).

   Chaque brique :
   - motifs     : débuts de mots cherchés dans la description (minuscules, sans accents ; « - » et « ’ » deviennent des espaces) ;
   - maturite   : niveau en 2026, ESTIMATION DE L'ÉQUIPE (1 recherche, 2 prototype, 3 premiers usages, 4 déployé) ;
   - origine    : découverte réelle d'avant 2026 avec source https, ou { etape: '<id>' } pour réutiliser une étape du musée ;
                  sans origine sûre, on n'en écrit pas (« Si on n'est pas sûr d'un fait, on ne l'écrit pas ») ;
   - requiert   : briques indispensables en amont (ajoutées automatiquement à l'analyse) ;
   - role       : 'contexte' si la brique est la cible ou une conséquence, pas un prérequis (ne compte pas dans le verdict) ;
   - vigilance  : point à surveiller, affiché dans les recommandations.
   Vérifié par « node tools/valider.js ». */
(function (G) {
  'use strict';
  var M = G.Musee = G.Musee || {};

  M.briques = [
    /* ---------- Langues et IA (liées aux salles du musée) ---------- */
    {
      id: 'reconnaissance-vocale', maturite: 4,
      nom: { fr: 'Reconnaissance de la parole', en: 'Speech recognition', ar: 'التعرّف على الكلام' },
      motifs: ['reconnaissance vocale', 'reconnaissance de la parole', 'microphone', 'speech recognition'],
      origine: { etape: 'whisper-2022' }
    },
    {
      id: 'traduction-automatique', maturite: 4,
      nom: { fr: 'Traduction automatique', en: 'Machine translation', ar: 'الترجمة الآلية' },
      motifs: ['traduction', 'machine translation'],
      origine: { etape: 'nllb-2022' }
    },
    {
      id: 'ecouteurs-traducteurs', maturite: 3, requiert: ['reconnaissance-vocale', 'traduction-automatique'],
      nom: { fr: 'Écouteurs qui traduisent', en: 'Translating earbuds', ar: 'سماعات تترجم' },
      motifs: ['ecouteur', 'earbud'],
      origine: {
        annee: 2017, url: 'https://en.wikipedia.org/wiki/Pixel_Buds',
        titre: { fr: 'Pixel Buds de Google : traduction en temps réel dans des écouteurs', en: 'Google Pixel Buds: real-time translation in earbuds', ar: 'سماعات Pixel Buds من غوغل: ترجمة فورية داخل السماعات' }
      }
    },
    {
      id: 'ia', maturite: 4,
      nom: { fr: 'Intelligence artificielle (modèles de langage)', en: 'Artificial intelligence (language models)', ar: 'الذكاء الاصطناعي (النماذج اللغوية)' },
      motifs: ['intelligence artificielle', 'apprentissage automatique', 'artificial intelligence'],
      origine: { etape: 'transformer-2017' }
    },

    /* ---------- Énergie ---------- */
    {
      id: 'renouvelables', maturite: 4,
      nom: { fr: 'Électricité solaire et éolienne', en: 'Solar and wind power', ar: 'الكهرباء الشمسية والريحية' },
      motifs: ['panneaux solaires', 'panneau solaire', 'photovolta', 'eolienne', 'solar panel', 'wind turbine'],
      origine: {
        annee: 1954, url: 'https://en.wikipedia.org/wiki/Solar_cell',
        titre: { fr: 'Première cellule solaire au silicium utilisable (Bell Labs)', en: 'First practical silicon solar cell (Bell Labs)', ar: 'أول خلية شمسية سيليكونية عملية (مختبرات بيل)' }
      },
      vigilance: { fr: 'Production variable selon le soleil et le vent : il faut du stockage.', en: 'Output varies with sun and wind: storage is needed.', ar: 'الإنتاج يتغيّر مع الشمس والرياح: لا بد من التخزين.' }
    },
    {
      id: 'batteries', maturite: 4,
      nom: { fr: 'Batteries lithium-ion', en: 'Lithium-ion batteries', ar: 'بطاريات الليثيوم أيون' },
      motifs: ['batterie', 'dispositifs de stockage', 'battery', 'batteries'],
      origine: {
        annee: 2019, url: 'https://www.nobelprize.org/prizes/chemistry/2019/summary/',
        titre: { fr: 'Prix Nobel de chimie pour les batteries lithium-ion', en: 'Nobel Prize in Chemistry for lithium-ion batteries', ar: 'جائزة نوبل في الكيمياء لبطاريات الليثيوم أيون' }
      },
      vigilance: { fr: 'Extraction et recyclage des métaux (lithium, cobalt).', en: 'Mining and recycling of metals (lithium, cobalt).', ar: 'استخراج المعادن وإعادة تدويرها (الليثيوم والكوبالت).' }
    },
    {
      id: 'reseau-intelligent', maturite: 3,
      nom: { fr: 'Réseau électrique intelligent', en: 'Smart grid', ar: 'الشبكة الكهربائية الذكية' },
      motifs: ['reseau electrique intelligent', 'smart grid', 'equilibre en permanence la production']
    },
    {
      id: 'vehicules-electriques', maturite: 4, requiert: ['batteries'],
      nom: { fr: 'Véhicules électriques', en: 'Electric vehicles', ar: 'المركبات الكهربائية' },
      motifs: ['transports publics', 'vehicule electrique', 'vehicules electriques', 'voiture electrique', 'electric vehicle'],
      origine: {
        annee: 2010, url: 'https://en.wikipedia.org/wiki/Nissan_Leaf',
        titre: { fr: 'Nissan Leaf : une des premières voitures électriques vendues en grand nombre', en: 'Nissan Leaf: one of the first electric cars sold in large numbers', ar: 'نيسان ليف: من أوائل السيارات الكهربائية التي بيعت بأعداد كبيرة' }
      }
    },

    /* ---------- Santé ---------- */
    {
      id: 'sequencage', maturite: 4,
      nom: { fr: 'Séquençage génétique', en: 'Genetic sequencing', ar: 'تحديد التسلسل الجيني' },
      motifs: ['genetique', 'sequencage', 'genome', 'genetic'],
      origine: {
        annee: 2003, url: 'https://www.genome.gov/human-genome-project',
        titre: { fr: 'Fin du Projet génome humain', en: 'Human Genome Project completed', ar: 'اكتمال مشروع الجينوم البشري' }
      }
    },
    {
      id: 'therapies-ciblees', maturite: 4,
      nom: { fr: 'Thérapies ciblées', en: 'Targeted therapies', ar: 'العلاجات الموجَّهة' },
      motifs: ['therapies ciblees', 'therapie ciblee', 'moleculaires de la tumeur', 'targeted therap'],
      origine: {
        annee: 2001, url: 'https://en.wikipedia.org/wiki/Imatinib',
        titre: { fr: 'Imatinib (Glivec) : premier grand succès d’une thérapie ciblée contre un cancer', en: 'Imatinib (Gleevec): first major success of a targeted cancer therapy', ar: 'إيماتينيب (غليفيك): أول نجاح كبير لعلاج موجَّه ضد السرطان' }
      }
    },
    {
      id: 'immunotherapie', maturite: 4,
      nom: { fr: 'Immunothérapie', en: 'Immunotherapy', ar: 'العلاج المناعي' },
      motifs: ['immunotherapie', 'systeme immunitaire', 'immunotherapy', 'immune system'],
      origine: {
        annee: 2018, url: 'https://www.nobelprize.org/prizes/medicine/2018/summary/',
        titre: { fr: 'Prix Nobel de médecine pour l’immunothérapie du cancer (Allison, Honjo)', en: 'Nobel Prize in Medicine for cancer immunotherapy (Allison, Honjo)', ar: 'جائزة نوبل في الطب للعلاج المناعي للسرطان (أليسون وهونجو)' }
      },
      vigilance: { fr: 'Efficace seulement chez une partie des patients ; effets secondaires possibles.', en: 'Works only for some patients; side effects are possible.', ar: 'فعّال لدى جزء من المرضى فقط؛ والآثار الجانبية ممكنة.' }
    },
    {
      id: 'vaccins-cancer', maturite: 2, requiert: ['immunotherapie'],
      nom: { fr: 'Vaccins thérapeutiques contre le cancer', en: 'Therapeutic cancer vaccines', ar: 'اللقاحات العلاجية ضد السرطان' },
      motifs: ['vaccins therapeutiques', 'vaccin', 'cancer vaccine'],
      origine: {
        annee: 2010, url: 'https://en.wikipedia.org/wiki/Sipuleucel-T',
        titre: { fr: 'Sipuleucel-T : premier vaccin thérapeutique contre un cancer autorisé (États-Unis)', en: 'Sipuleucel-T: first approved therapeutic cancer vaccine (USA)', ar: 'سيبوليوسل-تي: أول لقاح علاجي ضد السرطان يُرخَّص (الولايات المتحدة)' }
      }
    },

    /* ---------- Espace ---------- */
    {
      id: 'station-spatiale', maturite: 4,
      nom: { fr: 'Vie humaine dans l’espace', en: 'Human life in space', ar: 'الحياة البشرية في الفضاء' },
      motifs: ['modules d habitation', 'pressuris', 'recycler', 'habitee en permanence', 'space station'],
      origine: {
        annee: 2000, url: 'https://en.wikipedia.org/wiki/International_Space_Station',
        titre: { fr: 'Station spatiale internationale habitée en permanence depuis novembre 2000', en: 'International Space Station continuously crewed since November 2000', ar: 'محطة الفضاء الدولية مأهولة باستمرار منذ نوفمبر 2000' }
      }
    },
    {
      id: 'retour-lune', maturite: 2, requiert: ['station-spatiale'],
      nom: { fr: 'Retour humain sur la Lune', en: 'Humans returning to the Moon', ar: 'عودة البشر إلى القمر' },
      motifs: ['lune', 'lunaire', 'moon', 'lunar'],
      origine: {
        annee: 2022, url: 'https://en.wikipedia.org/wiki/Artemis_I',
        titre: { fr: 'Artemis I : vol d’essai sans équipage autour de la Lune', en: 'Artemis I: uncrewed test flight around the Moon', ar: 'أرتميس 1: رحلة تجريبية دون طاقم حول القمر' }
      },
      vigilance: { fr: 'Coût très élevé, dépendance aux budgets publics, radiations et poussière lunaire.', en: 'Very high cost, dependence on public budgets, radiation and lunar dust.', ar: 'تكلفة عالية جدًا، واعتماد على الميزانيات العامة، والإشعاع وغبار القمر.' }
    },

    /* ---------- Calcul quantique et sécurité ---------- */
    {
      id: 'qubits', maturite: 2,
      nom: { fr: 'Processeurs quantiques (qubits)', en: 'Quantum processors (qubits)', ar: 'المعالجات الكمّية (الكيوبتات)' },
      motifs: ['qubit', 'supraconduct', 'ordinateur quantique', 'ordinateurs quantiques', 'quantum computer'],
      origine: {
        annee: 2019, url: 'https://www.nature.com/articles/s41586-019-1666-5',
        titre: { fr: 'Sycamore (Google) : un calcul hors de portée pratique des superordinateurs, selon ses auteurs', en: 'Sycamore (Google): a computation beyond practical reach of supercomputers, according to its authors', ar: 'سيكامور (غوغل): حساب يتجاوز القدرة العملية للحواسيب الفائقة بحسب مؤلفيه' }
      },
      vigilance: { fr: 'Machines très sensibles au bruit, refroidies près du zéro absolu.', en: 'Machines very sensitive to noise, cooled close to absolute zero.', ar: 'آلات شديدة الحساسية للضجيج، تُبرَّد قرب الصفر المطلق.' }
    },
    {
      id: 'correction-quantique', maturite: 1,
      nom: { fr: 'Correction d’erreurs quantiques', en: 'Quantum error correction', ar: 'تصحيح الأخطاء الكمّية' },
      motifs: ['correction d erreurs', 'error correction'],
      origine: {
        annee: 1995, url: 'https://en.wikipedia.org/wiki/Quantum_error_correction',
        titre: { fr: 'Premier code de correction d’erreurs quantiques (Peter Shor)', en: 'First quantum error-correcting code (Peter Shor)', ar: 'أول شيفرة لتصحيح الأخطاء الكمّية (بيتر شور)' }
      }
    },
    {
      id: 'algorithme-shor', maturite: 1, requiert: ['qubits', 'correction-quantique'],
      nom: { fr: 'Factorisation quantique (algorithme de Shor)', en: 'Quantum factoring (Shor’s algorithm)', ar: 'التحليل الكمّي إلى عوامل (خوارزمية شور)' },
      motifs: ['algorithme de shor', 'factoris', 'shor s algorithm'],
      origine: {
        annee: 1994, url: 'https://en.wikipedia.org/wiki/Shor%27s_algorithm',
        titre: { fr: 'Algorithme de Shor : factoriser vite avec un ordinateur quantique (en théorie)', en: 'Shor’s algorithm: fast factoring on a quantum computer (in theory)', ar: 'خوارزمية شور: تحليل سريع إلى عوامل بحاسوب كمّي (نظريًا)' }
      }
    },
    {
      id: 'rsa', maturite: 4, role: 'contexte',
      nom: { fr: 'Chiffrement RSA', en: 'RSA encryption', ar: 'تشفير RSA' },
      motifs: ['rsa'],
      origine: {
        annee: 1977, url: 'https://en.wikipedia.org/wiki/RSA_(cryptosystem)',
        titre: { fr: 'Invention du chiffrement à clé publique RSA', en: 'RSA public-key encryption invented', ar: 'اختراع تشفير RSA بالمفتاح العام' }
      }
    },
    {
      id: 'crypto-post-quantique', maturite: 3, role: 'contexte',
      nom: { fr: 'Cryptographie post-quantique', en: 'Post-quantum cryptography', ar: 'التشفير ما بعد الكمّي' },
      motifs: ['post quantique', 'post quantum'],
      origine: {
        annee: 2024, url: 'https://en.wikipedia.org/wiki/Post-quantum_cryptography',
        titre: { fr: 'Premières normes de cryptographie post-quantique publiées par le NIST', en: 'NIST publishes the first post-quantum cryptography standards', ar: 'المعهد الأمريكي NIST ينشر أولى معايير التشفير ما بعد الكمّي' }
      },
      vigilance: { fr: 'Les données chiffrées aujourd’hui pourraient être déchiffrées plus tard : migrer tôt.', en: 'Data encrypted today could be decrypted later: migrate early.', ar: 'البيانات المشفّرة اليوم قد تُفكّ لاحقًا: يجب الانتقال مبكرًا.' }
    },

    /* ---------- Mondes virtuels et interfaces ---------- */
    {
      id: 'realite-virtuelle', maturite: 3,
      nom: { fr: 'Réalité virtuelle et augmentée', en: 'Virtual and augmented reality', ar: 'الواقع الافتراضي والمعزَّز' },
      motifs: ['realite virtuelle', 'realite augmentee', 'suivi des mouvements', 'spatialisation sonore', 'virtual reality'],
      origine: {
        annee: 2016, url: 'https://en.wikipedia.org/wiki/Oculus_Rift',
        titre: { fr: 'Oculus Rift : casque de réalité virtuelle vendu au grand public', en: 'Oculus Rift: a virtual reality headset sold to the public', ar: 'أوكولوس ريفت: نظارة واقع افتراضي تُباع لعامة الناس' }
      },
      vigilance: { fr: 'Fatigue, mal des transports virtuel, prix des casques.', en: 'Fatigue, virtual motion sickness, headset prices.', ar: 'الإرهاق، ودوار الحركة الافتراضي، وأسعار النظارات.' }
    },
    {
      id: 'mondes-virtuels', maturite: 4,
      nom: { fr: 'Mondes virtuels et avatars', en: 'Virtual worlds and avatars', ar: 'العوالم الافتراضية والصور الرمزية' },
      motifs: ['metavers', 'mondes virtuels', 'avatar', 'espaces numeriques persistants', 'metaverse'],
      origine: {
        annee: 2003, url: 'https://en.wikipedia.org/wiki/Second_Life',
        titre: { fr: 'Second Life : un monde virtuel persistant peuplé d’avatars', en: 'Second Life: a persistent virtual world full of avatars', ar: 'سكند لايف: عالم افتراضي دائم تسكنه الصور الرمزية' }
      },
      vigilance: { fr: 'Vie privée, sécurité et modération des espaces partagés.', en: 'Privacy, safety and moderation of shared spaces.', ar: 'الخصوصية والأمان والإشراف على الفضاءات المشتركة.' }
    },
    {
      id: 'haptique', maturite: 2,
      nom: { fr: 'Retour haptique (toucher)', en: 'Haptic feedback (touch)', ar: 'الاستجابة اللمسية' },
      motifs: ['haptique', 'haptic']
    },
    {
      id: 'interface-cerveau', maturite: 2,
      nom: { fr: 'Interface cerveau-machine', en: 'Brain-computer interface', ar: 'واجهة الدماغ والحاسوب' },
      motifs: ['cerveau machine', 'interface neuronale', 'signaux neuronaux', 'implantable', 'brain computer'],
      origine: {
        annee: 2006, url: 'https://en.wikipedia.org/wiki/BrainGate',
        titre: { fr: 'BrainGate : une personne paralysée déplace un curseur par la pensée (publié en 2006)', en: 'BrainGate: a paralysed person moves a cursor by thought (published 2006)', ar: 'BrainGate: شخص مشلول يحرّك مؤشرًا بالتفكير (نُشر عام 2006)' }
      },
      vigilance: { fr: 'Chirurgie, consentement, confidentialité des données cérébrales.', en: 'Surgery, consent, privacy of brain data.', ar: 'الجراحة، والموافقة، وسرّية بيانات الدماغ.' }
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
