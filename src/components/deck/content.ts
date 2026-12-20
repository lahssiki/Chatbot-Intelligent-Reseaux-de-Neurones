export type Accent = "accent" | "accent2" | "warn" | "green" | "muted";

export type Block =
  | { t: "p"; text: string; muted?: boolean; size?: number }
  | { t: "ul"; items: string[]; sub?: string[]; size?: number }
  | { t: "h"; text: string; color?: Accent }
  | { t: "cards"; cols: 2 | 3; items: { title: string; body: string; accent?: Accent }[] }
  | { t: "numbered"; items: { title: string; body: string }[]; cols?: 1 | 2 | 3 }
  | { t: "table"; head: string[]; rows: string[][]; w?: number[] }
  | { t: "code"; code: string; caption?: string }
  | { t: "kv"; items: [string, string][] }
  | { t: "note"; text: string; title?: string; accent?: Accent }
  | { t: "flow"; items: string[] }
  | { t: "two"; left: { title: string; body: string }; right: { title: string; body: string } }
  | { t: "bar"; items: { label: string; pct: number; color: Accent }[] }
  | { t: "formula"; text: string; sub?: string }
  | { t: "qa"; items: { q: string; a: string }[] }
  | { t: "spacer"; h: number };

export type Slide = {
  kicker: string;
  title: string;
  subtitle?: string;
  blocks: Block[];
};

export const ACCENTS = {
  accent: "#2563EB",
  accent2: "#0E8FA8",
  warn: "#B45309",
  green: "#15803D",
  muted: "#5A6880",
} as const;

export const PROJECT = {
  title: "Développement d'un Chatbot Intelligent basé sur les Réseaux de Neurones",
  subtitle: "Conception, entraînement et utilisation d'un modèle de prédiction du prochain mot avec PyTorch.",
  module: "Fondamentaux de l'Intelligence Artificielle",
  project: "Projet : Next Word Prediction using Deep Learning",
  stack: "Python · PyTorch · Deep Learning · NLP",
  year: "Année universitaire 2026 – 2027",
  authors: "Anas LAHSSIKI",
  // supervisor: "[Nom du professeur]",
  file: "Chatbot-Intelligent-Reseaux-de-Neurones.pptx",
};

export const SLIDES: Slide[] = [
  {
    kicker: "Slide 1 — Page de garde",
    title: "Développement d'un Chatbot Intelligent basé sur les Réseaux de Neurones",
    subtitle:
      "Conception, entraînement et utilisation d'un modèle de prédiction du prochain mot avec PyTorch.",
    blocks: [
      { t: "kv", items: [
        ["Réalisé par", PROJECT.authors],
        // ["Encadré par", PROJECT.supervisor],
        ["Module", PROJECT.module],
        ["Projet", "Next Word Prediction using Deep Learning"],
        ["Technologies", "Python · PyTorch · Deep Learning · NLP"],
        ["Année", "2026 – 2027"],
      ] },
    ],
  },
  {
    kicker: "Partie I — Introduction et contexte",
    title: "Introduction générale à l'Intelligence Artificielle",
    blocks: [
      { t: "p", text: "L'Intelligence Artificielle (IA) est un domaine de l'informatique qui vise à développer des systèmes capables d'effectuer des tâches nécessitant habituellement des capacités humaines : apprentissage, reconnaissance, prédiction et prise de décision." },
      { t: "cards", cols: 3, items: [
        { title: "1. Machine Learning", body: "Permet aux machines d'apprendre à partir des données sans programmer explicitement chaque règle.", accent: "accent" },
        { title: "2. Deep Learning", body: "Sous-domaine du Machine Learning qui utilise des réseaux de neurones artificiels composés de plusieurs couches.", accent: "accent2" },
        { title: "3. Natural Language Processing", body: "Domaine consacré au traitement, à l'analyse et à la génération du langage humain par les machines.", accent: "green" },
      ] },
      { t: "note", title: "Relation avec notre projet", text: "Notre projet combine le Deep Learning et le NLP pour développer un système de prédiction et de génération de texte.", accent: "accent2" },
    ],
  },
  {
    kicker: "Partie I — Introduction et contexte",
    title: "Problématique",
    blocks: [
      { t: "note", title: "Problématique principale", text: "Comment développer un système capable d'apprendre les relations entre les mots d'un texte et de prédire automatiquement le mot suivant à partir d'un contexte donné ?", accent: "accent" },
      { t: "h", text: "Les principales difficultés" },
      { t: "ul", items: [
        "Les ordinateurs ne traitent pas directement les mots comme les humains.",
        "Les données textuelles doivent être transformées en représentations numériques.",
        "Le modèle doit apprendre les relations entre les mots.",
        "Les paramètres du réseau doivent être optimisés pour améliorer les prédictions.",
        "Les performances doivent être évaluées sur des données non utilisées pendant l'entraînement.",
      ] },
      { t: "h", text: "Notre solution", color: "accent2" },
      { t: "p", text: "Nous proposons de développer un modèle de prédiction du prochain mot basé sur un réseau de neurones artificiels. Le système apprend à partir d'un dataset textuel, puis utilise les connaissances acquises pour générer de nouvelles séquences de mots." },
    ],
  },
  {
    kicker: "Partie I — Introduction et contexte",
    title: "Objectifs du projet",
    blocks: [
      { t: "numbered", cols: 2, items: [
        { title: "Comprendre un réseau de neurones", body: "Comprendre le fonctionnement d'un réseau de neurones artificiels." },
        { title: "Préparer les données", body: "Préparer et organiser un ensemble de données textuelles." },
        { title: "Représentation numérique", body: "Transformer les mots en identifiants numériques." },
        { title: "Architecture du modèle", body: "Construire une architecture de réseau de neurones avec PyTorch." },
        { title: "Entraînement", body: "Entraîner le modèle à prédire le prochain mot." },
        { title: "Évaluation", body: "Évaluer les performances du modèle." },
        { title: "Sauvegarde", body: "Sauvegarder le modèle entraîné." },
        { title: "Interface conversationnelle", body: "Développer une interface permettant à l'utilisateur de tester le modèle." },
      ] },
      { t: "note", title: "Résultat attendu", text: "Un programme capable de recevoir un texte en entrée et de générer automatiquement une séquence de mots en utilisant un modèle préalablement entraîné.", accent: "green" },
    ],
  },
  {
    kicker: "Partie II — Conception et préparation des données",
    title: "Technologies et outils utilisés",
    blocks: [
      { t: "table", head: ["Technologie", "Fonction"], w: [35, 65], rows: [
        ["Python", "Langage principal de programmation"],
        ["PyTorch", "Construction et entraînement du modèle"],
        ["torch.nn", "Création des couches du réseau"],
        ["torch.optim", "Optimisation des paramètres"],
        ["torch.nn.functional", "Fonctions mathématiques et Softmax"],
        ["Random", "Mélange aléatoire des données"],
        ["Copy", "Sauvegarde de la meilleure configuration du modèle"],
      ] },
      { t: "note", title: "Pourquoi PyTorch ?", text: "PyTorch est un framework de Deep Learning qui facilite la création des réseaux de neurones, la manipulation des tenseurs, le calcul automatique des gradients, l'entraînement des modèles et l'utilisation des algorithmes d'optimisation.", accent: "accent2" },
    ],
  },
  {
    kicker: "Partie II — Conception et préparation des données",
    title: "Architecture générale du système",
    blocks: [
      { t: "two", left: { title: "1. Entraînement du modèle", body: "Chargement du dataset · Préparation des données textuelles · Construction du vocabulaire · Création des exemples d'entraînement · Construction du réseau de neurones · Entraînement · Évaluation · Sauvegarde." }, right: { title: "2. Utilisation du modèle", body: "Chargement du modèle sauvegardé · Récupération du vocabulaire · Réception du texte · Prédiction des prochains mots · Génération d'une réponse textuelle · Affichage du résultat." } },
      { t: "h", text: "Schéma global" },
      { t: "flow", items: ["Dataset", "Prétraitement", "Neural Network", "Training", "Modèle sauvegardé", "Chargement", "Prédiction", "Génération"] },
    ],
  },
  {
    kicker: "Partie II — Conception et préparation des données",
    title: "Chargement et préparation du dataset",
    blocks: [
      { t: "p", text: "Le modèle apprend à partir d'un fichier texte appelé dataset.txt, qui contient les phrases utilisées pour entraîner le réseau de neurones." },
      { t: "code", code: "with open(\"dataset.txt\", \"r\", encoding=\"utf-8\") as file:\n    text = file.read().lower()\n\nsentences = [\n    line.strip().split()\n    for line in text.splitlines()\n    if len(line.strip().split()) >= 3\n]" },
      { t: "numbered", cols: 2, items: [
        { title: "1. Chargement des données", body: "Nous utilisons Python pour lire le contenu du fichier." },
        { title: "2. Normalisation", body: "Toutes les lettres sont converties en minuscules avec la méthode lower()." },
        { title: "3. Tokenisation", body: "Le texte est divisé en phrases puis en mots à l'aide de split()." },
        { title: "4. Filtrage", body: "Nous conservons uniquement les phrases contenant au moins trois mots." },
      ] },
      { t: "two", left: { title: "Avant", body: "Python Is An AI Language" }, right: { title: "Après", body: "python is an ai language" } },
      { t: "note", title: "Notre dataset.txt", text: "600 phrases de 4 à 9 mots, en darija translittérée (nlp, deep learning, data science). Après filtrage : 203 mots uniques, 204 entrées de vocabulaire avec <unk>, et 2 590 exemples d'entraînement au total (1 796 train / 404 validation / 390 test).", accent: "accent2" },
    ],
  },
  {
    kicker: "Partie II — Conception et préparation des données",
    title: "Création du vocabulaire et représentation numérique",
    blocks: [
      { t: "p", text: "Après le prétraitement, nous créons un vocabulaire contenant les mots uniques du dataset d'entraînement." },
      { t: "table", head: ["Mot", "Identifiant"], w: [50, 50], rows: [
        ["and", "0"], ["easy", "1"], ["is", "2"], ["python", "3"], ["useful", "4"],
      ] },
      { t: "code", code: "vocabulary = sorted(set(train_words))\n\nif UNK not in vocabulary:\n    vocabulary.append(UNK)\n\nword_to_id = {word: i for i, word in enumerate(vocabulary)}\nid_to_word = {i: word for word, i in word_to_id.items()}\n\ndef encode_word(word):\n    return word_to_id.get(word, word_to_id[UNK])" },
      { t: "p", text: "Exemple : « python is easy and python is useful ». Chaque mot reçoit un identifiant numérique unique." },
      { t: "two", left: { title: "word_to_id", body: "Permet de transformer un mot en identifiant numérique." }, right: { title: "id_to_word", body: "Permet de transformer un identifiant numérique en mot." } },
      { t: "note", title: "Mots inconnus — <unk>", text: "Nous ajoutons un symbole spécial appelé <unk> (Unknown). Il représente les mots qui ne figurent pas dans le vocabulaire, car les réseaux de neurones effectuent des calculs numériques.", accent: "warn" },
    ],
  },
  {
    kicker: "Partie II — Conception et préparation des données",
    title: "Division des données : Training, Validation et Testing",
    blocks: [
      { t: "bar", items: [
        { label: "Training Set — 70 %", pct: 70, color: "accent" },
        { label: "Validation Set — 15 %", pct: 15, color: "accent2" },
        { label: "Testing Set — 15 %", pct: 15, color: "warn" },
      ] },
      { t: "numbered", cols: 3, items: [
        { title: "Training Set", body: "Ensemble utilisé pour apprendre les paramètres du réseau de neurones : le modèle ajuste ses poids et ses biais." },
        { title: "Validation Set", body: "Sert à surveiller les performances pendant l'entraînement, à détecter le surapprentissage et à sélectionner le meilleur modèle." },
        { title: "Testing Set", body: "Utilisé à la fin pour mesurer les performances sur des données qui n'ont pas participé à l'apprentissage." },
      ] },
      { t: "note", title: "Importance de cette division", text: "Cette séparation permet d'évaluer la capacité du modèle à généraliser ses connaissances à de nouvelles données.", accent: "accent2" },
    ],
  },
  {
    kicker: "Partie II — Conception et préparation des données",
    title: "Création des exemples d'entraînement : Sliding Window",
    blocks: [
      { t: "p", text: "Après la création du vocabulaire, nous construisons les exemples utilisés pendant l'apprentissage grâce à une technique appelée Sliding Window. Dans notre projet, CONTEXT_SIZE = 2 : le modèle utilise deux mots pour prédire le troisième." },
      { t: "table", head: ["Input (X)", "Target (Y)"], w: [50, 50], rows: [
        ["python, is", "very"],
        ["is, very", "useful"],
      ] },
      { t: "code", code: "def make_examples(sentence_list):\n    X, Y = [], []\n    for sentence in sentence_list:\n        encoded = [encode_word(word) for word in sentence]\n        for i in range(len(encoded) - CONTEXT_SIZE):\n            X.append(encoded[i:i + CONTEXT_SIZE])\n            Y.append(encoded[i + CONTEXT_SIZE])\n    return torch.tensor(X), torch.tensor(Y)" },
      { t: "two", left: { title: "X — Contexte", body: "Représente les mots utilisés comme contexte." }, right: { title: "Y — Cible", body: "Représente le mot que le modèle doit prédire." } },
      { t: "note", title: "Phrase source", text: "« python is very useful » → le modèle apprend à associer deux mots à un mot suivant.", accent: "accent2" },
    ],
  },
  {
    kicker: "Partie III — Construction du réseau de neurones",
    title: "Présentation des réseaux de neurones artificiels",
    blocks: [
      { t: "p", text: "Un réseau de neurones artificiels est un modèle informatique inspiré du fonctionnement général des neurones biologiques. Il est constitué de plusieurs unités de calcul appelées neurones artificiels." },
      { t: "cards", cols: 3, items: [
        { title: "Input Layer", body: "Reçoit les données d'entrée.", accent: "accent" },
        { title: "Hidden Layers", body: "Effectuent les calculs nécessaires pour apprendre les relations présentes dans les données.", accent: "accent2" },
        { title: "Output Layer", body: "Produit le résultat final du modèle.", accent: "green" },
      ] },
      { t: "formula", text: "z = (x₁ × w₁) + (x₂ × w₂) + b        puis        a = f(z)", sub: "x : données d'entrée · w : poids · b : biais · f : fonction d'activation · a : résultat du neurone" },
    ],
  },
  {
    kicker: "Partie III — Construction du réseau de neurones",
    title: "Architecture de notre modèle : WordPredictor",
    blocks: [
      { t: "code", code: "class WordPredictor(nn.Module):\n    def __init__(self, vocab_size):\n        super().__init__()\n        self.embedding = nn.Embedding(vocab_size, EMBEDDING_SIZE)\n        self.fc1 = nn.Linear(EMBEDDING_SIZE * CONTEXT_SIZE, HIDDEN_SIZE)\n        self.relu = nn.ReLU()\n        self.dropout = nn.Dropout(0.2)\n        self.fc2 = nn.Linear(HIDDEN_SIZE, vocab_size)" },
      { t: "two", left: { title: "Embedding + Linear", body: "nn.Embedding(vocab_size, 16) transforme chaque identifiant en vecteur ; nn.Linear(16 × 2, 32) effectue la transformation linéaire (32 entrées → 32 sorties)." }, right: { title: "ReLU + Dropout", body: "nn.ReLU() : f(x) = max(0, x). nn.Dropout(0.2) : 20 % des unités désactivées aléatoirement pendant l'entraînement pour limiter le surapprentissage." } },
      { t: "two", left: { title: "Output Layer", body: "nn.Linear(HIDDEN_SIZE, vocab_size) produit un score pour chaque mot du vocabulaire : le modèle compare les mots possibles et sélectionne une prédiction." }, right: { title: "Paramètres", body: "Context Size = 2\nEmbedding Size = 16\nHidden Size = 32\nDropout = 0.2" } },
    ],
  },
  {
    kicker: "Partie III — Construction du réseau de neurones",
    title: "Fonctionnement du Forward Propagation",
    blocks: [
      { t: "p", text: "Le Forward Propagation représente le passage des données à travers les différentes couches du réseau. Dans notre code, cette opération est définie dans la fonction forward()." },
      { t: "table", head: ["Étape", "Dimension"], w: [50, 50], rows: [
        ["Input", "1 × 2"],
        ["Embedding", "1 × 2 × 16"],
        ["Reshape", "1 × 32"],
        ["Linear + ReLU", "1 × 32"],
        ["Output", "1 × vocab_size"],
      ] },
      { t: "code", code: "def forward(self, x):\n    x = self.embedding(x)      # 1 x 2 x 16\n    x = x.reshape(x.size(0), -1)  # 1 x 32\n    x = self.fc1(x)            # 1 x 32\n    x = self.relu(x)           # 1 x 32\n    x = self.dropout(x)        # 1 x 32\n    x = self.fc2(x)            # 1 x vocab_size\n    return x" },
      { t: "ul", items: [
        "Réception des identifiants des deux mots.",
        "Transformation des identifiants en vecteurs par Embedding.",
        "Regroupement des vecteurs en un seul vecteur.",
        "Passage dans la première couche linéaire.",
        "Application de la fonction ReLU.",
        "Application du Dropout pendant l'entraînement.",
        "Passage dans la couche de sortie.",
      ] },
    ],
  },
  {
    kicker: "Partie IV — Entraînement et évaluation",
    title: "Fonction de perte et optimisation",
    blocks: [
      { t: "two", left: { title: "1. CrossEntropyLoss", body: "criterion = nn.CrossEntropyLoss()\nMesure l'erreur entre les scores prédits et le mot correct attendu. Notre problème est une classification multiclasse : le modèle doit choisir le prochain mot parmi les mots du vocabulaire." }, right: { title: "2. Adam Optimizer", body: "optimizer = optim.Adam(model.parameters(), lr=0.001)\nAjuste les poids et les biais du réseau afin de réduire la fonction de perte." } },
      { t: "code", code: "criterion = nn.CrossEntropyLoss()\n\noptimizer = optim.Adam(\n    model.parameters(),\n    lr=LEARNING_RATE\n)" },
      { t: "kv", items: [
        ["Learning Rate", "0.001"],
        ["Optimizer", "Adam"],
        ["Loss Function", "CrossEntropyLoss"],
      ] },
      { t: "note", title: "Pourquoi ces composants ?", text: "CrossEntropyLoss mesure l'erreur, tandis qu'Adam améliore les paramètres du modèle en fonction des gradients calculés.", accent: "accent2" },
    ],
  },
  {
    kicker: "Partie IV — Entraînement et évaluation",
    title: "Backpropagation et cycle d'apprentissage",
    blocks: [
      { t: "code", code: "for epoch in range(EPOCHS):\n    model.train()\n    output = model(X_train)\n    train_loss = criterion(output, Y_train)\n    optimizer.zero_grad()\n    train_loss.backward()\n    optimizer.step()\n    model.eval()\n    with torch.no_grad():\n        val_loss = criterion(model(X_val), Y_val)" },
      { t: "numbered", cols: 3, items: [
        { title: "1. Forward", body: "model(X_train) produit les prédictions." },
        { title: "2. Loss", body: "criterion(output, Y_train) mesure l'erreur." },
        { title: "3. Zéro grad", body: "optimizer.zero_grad() remet les gradients à zéro." },
        { title: "4. Backprop", body: "train_loss.backward() calcule les gradients." },
        { title: "5. Mise à jour", body: "optimizer.step() actualise poids et biais." },
        { title: "6. Répétition", body: "Répété sur plusieurs époques jusqu'à convergence ou arrêt." },
      ] },
      { t: "note", title: "Rôle de la Backpropagation", text: "Elle permet au modèle de savoir comment ses paramètres ont contribué à l'erreur, afin que l'optimiseur les ajuste dans une direction qui réduit cette erreur.", accent: "accent" },
    ],
  },
  {
    kicker: "Partie IV — Entraînement et évaluation",
    title: "Early Stopping et prévention du surapprentissage",
    blocks: [
      { t: "p", text: "Le surapprentissage (Overfitting) apparaît lorsqu'un modèle apprend trop spécifiquement les données d'entraînement et perd sa capacité à généraliser sur de nouvelles données." },
      { t: "two", left: { title: "1. Dropout — taux 0.2", body: "20 % des unités concernées sont désactivées aléatoirement pendant chaque passage d'entraînement." }, right: { title: "2. Early Stopping", body: "Maximum Epochs : 500\nPatience : 30" } },
      { t: "ul", items: [
        "Si la Validation Loss diminue, nous sauvegardons le meilleur état du modèle.",
        "Si elle ne s'améliore plus, nous augmentons un compteur.",
        "Lorsque ce compteur atteint 30, l'entraînement s'arrête.",
      ] },
      { t: "note", title: "Intérêt", text: "Cette technique évite de continuer inutilement l'entraînement lorsque les performances de validation ne s'améliorent plus. Nous rechargeons ensuite le meilleur état du modèle sauvegardé.", accent: "green" },
    ],
  },
  {
    kicker: "Partie IV — Entraînement et évaluation",
    title: "Évaluation des performances",
    blocks: [
      { t: "cards", cols: 2, items: [
        { title: "Training Loss", body: "Mesure l'erreur du modèle sur les données d'entraînement.", accent: "accent" },
        { title: "Validation Loss", body: "Mesure l'erreur sur les données de validation.", accent: "accent2" },
        { title: "Testing Loss", body: "Mesure l'erreur finale sur les données de test.", accent: "warn" },
        { title: "Accuracy", body: "Représente le pourcentage de prédictions correctes.", accent: "green" },
      ] },
      { t: "formula", text: "Accuracy = (Nombre de prédictions correctes / Nombre total de prédictions) × 100", sub: "Exemple illustratif : si le modèle prédit correctement 80 mots sur 100 → Accuracy = 80 %" },
      { t: "note", title: "Résultats expérimentaux", text: "Training Loss : [à compléter]\nValidation Loss : [à compléter]\nTesting Loss : [à compléter]\nTesting Accuracy : [à compléter] %\n\nLa démo live du site (/demo) entraîne la même architecture sur le dataset.txt ci-dessus et recalcule ces quatre indicateurs, avec les courbes training / validation loss affichées en temps réel.", accent: "accent2" },
    ],
  },
  {
    kicker: "Partie V — Utilisation et génération de texte",
    title: "Sauvegarde et chargement du modèle",
    blocks: [
      { t: "code", code: "torch.save({\n    \"model_state\": model.state_dict(),\n    \"vocabulary\": vocabulary,\n    \"word_to_id\": word_to_id,\n    \"context_size\": CONTEXT_SIZE,\n    \"embedding_size\": EMBEDDING_SIZE,\n    \"hidden_size\": HIDDEN_SIZE\n}, \"trained_ai.pth\")" },
      { t: "ul", items: [
        "Les poids et les biais appris.",
        "Le vocabulaire utilisé.",
        "Les correspondances entre mots et identifiants.",
        "Les paramètres de l'architecture.",
      ] },
      { t: "note", title: "Avantage", text: "Nous reconstruisons la même architecture, puis load_state_dict() restaure les paramètres. Le modèle entraîné peut ainsi être utilisé sans recommencer tout le processus d'apprentissage.", accent: "green" },
    ],
  },
  {
    kicker: "Partie V — Utilisation et génération de texte",
    title: "Génération du texte",
    blocks: [
      { t: "p", text: "Après le chargement du modèle, la fonction generate_response() génère plusieurs mots à partir d'un texte fourni par l'utilisateur." },
      { t: "numbered", cols: 3, items: [
        { title: "1. Prompt", body: "L'utilisateur saisit une phrase ou une séquence de mots." },
        { title: "2. Contexte", body: "Le programme récupère les deux derniers mots." },
        { title: "3. Conversion", body: "Les mots sont transformés en identifiants grâce au vocabulaire." },
        { title: "4. Prédiction", body: "Le réseau de neurones calcule les scores des mots possibles." },
        { title: "5. Softmax", body: "Les scores sont transformés en probabilités." },
        { title: "6. Échantillonnage", body: "torch.multinomial() sélectionne un mot selon les probabilités." },
        { title: "7. Répétition", body: "Le mot est ajouté au texte, puis le processus recommence." },
      ] },
      { t: "code", code: "output = model(x)\noutput = output / max(temperature, 0.1)\nprobabilities = F.softmax(output, dim=1)\nprobabilities[0, word_to_id[UNK]] = 0\nprobabilities = probabilities / probabilities.sum()\nnext_id = torch.multinomial(probabilities, num_samples=1).item()" },
      { t: "kv", items: [
        ["Prompt", "texte initial"],
        ["Max Words", "nombre maximal de nouveaux mots"],
        ["Temperature", "contrôle la distribution des probabilités et la diversité des choix"],
      ] },
    ],
  },
  {
    kicker: "Partie V — Utilisation et génération de texte",
    title: "Interface conversationnelle et démonstration",
    blocks: [
      { t: "ul", items: [
        "L'utilisateur saisit son texte.",
        "Le programme vérifie que l'entrée n'est pas vide.",
        "Le modèle génère une suite de mots.",
        "La réponse est affichée dans le terminal.",
        "L'utilisateur peut continuer l'interaction.",
        "La commande exit permet de quitter le programme.",
      ] },
      { t: "code", caption: "Boucle interactive (chat.py)", code: "while True:\n    user_input = input(\"\\nYou: \").strip()\n    if user_input.lower() == \"exit\":\n        print(\"AI: Bslama!\")\n        break\n    if not user_input:\n        continue\n    response = generate_response(user_input, max_words=20)\n    print(\"\\nAI:\", response)" },
      { t: "code", caption: "Exemple de démonstration", code: "================================\n       DARIJA AI CHATBOT\n================================\n\nAI: Salam! Ana AI dyalek.\nAI: Kteb exit bach tsali.\n\nYou: python programming\n\nAI: [Résultat généré par le modèle]\n\nYou: machine learning\n\nAI: [Résultat généré par le modèle]\n\nYou: exit\n\nAI: Bslama!" },
      { t: "note", title: "Important", text: "Les réponses affichées pendant la présentation doivent être obtenues en exécutant réellement le programme avec votre dataset. Le site du projet propose une démo live (réimplémentation JavaScript entraînée dans le navigateur) à la page /demo.", accent: "warn" },
    ],
  },
  {
    kicker: "Partie VI — Analyse et conclusion",
    title: "Limites du modèle",
    blocks: [
      { t: "numbered", cols: 2, items: [
        { title: "1. Contexte limité", body: "Le modèle utilise seulement les deux derniers mots pour effectuer une prédiction et ne prend pas en compte toute l'histoire de la phrase." },
        { title: "2. Dépendance au dataset", body: "La qualité des prédictions dépend fortement de la quantité et de la qualité des données d'entraînement." },
        { title: "3. Absence de compréhension sémantique", body: "Le modèle apprend des régularités statistiques entre les mots, mais ne comprend pas réellement leur signification." },
        { title: "4. Absence de mémoire conversationnelle", body: "Le modèle ne conserve pas un historique structuré des échanges précédents." },
        { title: "5. Génération parfois incohérente", body: "Les mots générés peuvent former des phrases grammaticalement incorrectes ou dépourvues de sens." },
        { title: "Bilan", body: "Notre modèle constitue une première approche de génération automatique de texte, mais il ne possède pas les capacités des grands modèles de langage." },
      ] },
    ],
  },
  {
    kicker: "Partie VI — Analyse et conclusion",
    title: "Améliorations et perspectives",
    blocks: [
      { t: "cards", cols: 3, items: [
        { title: "Amélioration des données", body: "Augmenter la taille du dataset.\nUtiliser des textes plus variés.\nAméliorer la qualité des données.\nAjouter une meilleure gestion des mots inconnus.", accent: "accent" },
        { title: "Amélioration de l'architecture", body: "Augmenter la taille du contexte.\nExpérimenter avec les réseaux LSTM.\nTester les architectures GRU.\nExplorer les modèles Transformer.", accent: "accent2" },
        { title: "Amélioration de l'application", body: "Développer une interface graphique.\nCréer une application Web.\nAjouter une gestion de l'historique conversationnel.\nAméliorer la cohérence des réponses.", accent: "green" },
      ] },
      { t: "note", title: "Perspective", text: "Les architectures LSTM, GRU et Transformer permettent de traiter des contextes plus complexes et constituent des pistes intéressantes pour développer des modèles de langage plus performants.", accent: "accent2" },
    ],
  },
  {
    kicker: "Partie VI — Analyse et conclusion",
    title: "Conclusion générale",
    blocks: [
      { t: "p", text: "Ce projet nous a permis de mettre en pratique plusieurs concepts fondamentaux de l'Intelligence Artificielle à travers les différentes étapes de développement d'un modèle de Deep Learning." },
      { t: "cards", cols: 3, items: [
        { title: "Données", body: "Préparation et transformation des données.\nCréation d'un vocabulaire.", accent: "accent" },
        { title: "Réseau de neurones", body: "Construction du réseau.\nFonctions d'activation.\nForward & Backpropagation.", accent: "accent2" },
        { title: "Entraînement", body: "Optimisation des paramètres.\nÉvaluation des performances.", accent: "green" },
        { title: "Utilisation", body: "Sauvegarde et chargement du modèle.", accent: "accent" },
        { title: "Génération", body: "Génération automatique de texte.", accent: "accent2" },
        { title: "Bilan", body: "Application pratique des concepts du module Fondamentaux de l'IA.", accent: "green" },
      ] },
    ],
  },

  {
    kicker: "Fin de la présentation",
    title: "Merci pour votre attention !",
    blocks: [],
  },
];

/** Script d'explication orale, indexé par numéro de slide (1-based). */
export const NOTES: Record<number, string> = {
  1: "Bonjour à tous. Aujourd'hui, nous allons vous présenter notre projet réalisé dans le cadre du module Fondamentaux de l'Intelligence Artificielle. Notre travail consiste à développer un modèle d'intelligence artificielle capable d'apprendre à partir de données textuelles, de prédire le mot suivant et de générer automatiquement du texte. Pour réaliser ce projet, nous avons utilisé Python et la bibliothèque PyTorch afin de construire et entraîner un réseau de neurones artificiels.",
  2: "Pour situer notre projet, il faut d'abord comprendre les relations entre ces trois domaines. L'Intelligence Artificielle est le domaine général. Le Machine Learning permet aux machines d'apprendre à partir des données. Le Deep Learning utilise des réseaux de neurones pour réaliser cet apprentissage. Notre projet appartient principalement au Deep Learning appliqué au NLP, puisque nous utilisons un réseau de neurones pour apprendre les relations entre les mots.",
  3: "La problématique de notre projet est de permettre à une machine de produire une suite de mots cohérente à partir d'un texte fourni par l'utilisateur. Pour résoudre ce problème, nous avons choisi une approche basée sur les réseaux de neurones, car ils permettent d'apprendre automatiquement des relations et des régularités à partir des données.",
  4: "Notre objectif n'est pas simplement de programmer un chatbot. Nous voulons comprendre toutes les étapes nécessaires à la construction d'un modèle d'intelligence artificielle, depuis la préparation des données jusqu'à la génération du texte.",
  5: "Nous avons choisi PyTorch parce qu'il permet de construire facilement une architecture neuronale et de réaliser les opérations mathématiques nécessaires à l'apprentissage. Il nous permet également d'utiliser la Backpropagation sans devoir calculer manuellement tous les gradients.",
  6: "Nous avons séparé notre projet en deux programmes pour distinguer l'apprentissage de l'utilisation du modèle. Le premier programme construit et entraîne le modèle. Le deuxième utilise les paramètres déjà appris pour générer du texte sans recommencer l'entraînement.",
  7: "Avant de commencer l'entraînement, nous devons préparer les données. Un ordinateur ne peut pas utiliser directement un texte brut dans les calculs du réseau de neurones. Nous devons donc organiser le texte, le nettoyer et le découper en unités exploitables.",
  8: "Par exemple, si notre vocabulaire contient le mot Python avec l'identifiant 3, le programme utilisera le nombre 3 au lieu du mot Python. Cette transformation permet de passer du langage textuel à une représentation numérique.",
  9: "Nous avons choisi une répartition de 70 %, 15 % et 15 %. Les données d'entraînement servent à apprendre, les données de validation servent à surveiller l'apprentissage et les données de test servent à mesurer les performances finales.",
  10: "Prenons la phrase Python is very useful. Le modèle reçoit d'abord Python et is, puis il doit prédire very. Ensuite, il reçoit is et very, puis il doit prédire useful. Nous répétons cette opération sur toutes les phrases du dataset.",
  11: "Un neurone artificiel reçoit plusieurs informations et leur attribue une importance différente grâce aux poids. Il effectue ensuite un calcul et applique une fonction d'activation pour produire un résultat. En combinant plusieurs neurones, nous obtenons un réseau capable d'apprendre des relations plus complexes.",
  12: "Notre architecture commence par transformer les mots en vecteurs grâce à Embedding. Ensuite, les vecteurs passent dans une couche cachée de 32 neurones. Nous utilisons ReLU pour introduire la non-linéarité et Dropout pour limiter le surapprentissage. Enfin, la couche de sortie produit un score pour chaque mot du vocabulaire.",
  13: "Le Forward Propagation correspond au chemin parcouru par les données depuis l'entrée jusqu'à la sortie. Dans notre cas, le modèle reçoit deux mots, transforme ces mots en vecteurs, effectue les calculs dans la couche cachée et produit des scores correspondant aux mots possibles.",
  14: "Pendant l'apprentissage, notre modèle peut faire des erreurs. CrossEntropyLoss mesure ces erreurs. Ensuite, Adam utilise les informations fournies par les gradients pour modifier progressivement les poids et améliorer les prédictions.",
  15: "La Backpropagation permet au modèle de savoir comment ses paramètres ont contribué à l'erreur. Grâce aux gradients, l'optimiseur peut ajuster les paramètres dans une direction qui permet de réduire cette erreur. Ce processus est répété plusieurs fois afin d'améliorer progressivement les prédictions.",
  16: "Nous avons utilisé Early Stopping pour surveiller l'évolution de la Validation Loss. Lorsque le modèle n'améliore plus ses performances sur les données de validation pendant 30 époques consécutives, l'entraînement est arrêté. Nous rechargeons ensuite le meilleur état du modèle sauvegardé.",
  17: "Après l'entraînement, nous utilisons les données de test pour vérifier les performances du modèle. L'Accuracy nous permet de connaître le pourcentage de mots correctement prédits. Les valeurs réelles obtenues pendant l'exécution de notre programme seront présentées dans cette partie.",
  18: "Après l'entraînement, nous sauvegardons les paramètres du réseau et les informations nécessaires. Dans le deuxième programme, nous reconstruisons la même architecture et nous chargeons les poids sauvegardés. Cela permet de séparer la phase d'entraînement de la phase d'utilisation.",
  19: "Notre modèle ne génère pas toute la phrase en une seule fois. Il prédit un mot, l'ajoute au texte, puis utilise les deux derniers mots pour prédire le suivant. Cette opération est répétée jusqu'à atteindre le nombre de mots demandé.",
  20: "Voici la partie pratique de notre projet. Nous pouvons saisir un texte dans le terminal et observer comment notre modèle génère automatiquement la suite. Cette démonstration permet de voir concrètement le résultat de l'apprentissage effectué pendant la première phase.",
  21: "Notre modèle constitue une première approche de génération automatique de texte. Cependant, il ne possède pas les capacités des grands modèles de langage. Il prédit les mots en fonction des régularités apprises dans le dataset et d'un contexte très court.",
  22: "Pour améliorer notre projet, nous pouvons commencer par augmenter la taille du dataset et expérimenter avec des architectures plus avancées comme LSTM, GRU ou Transformer. Ces architectures permettent de traiter des contextes plus complexes et constituent des pistes intéressantes pour développer des modèles de langage plus performants.",
  24: "Nous vous remercions de votre attention pour la présentation de notre projet. Nous restons à votre disposition pour répondre à vos questions sur l'architecture du modèle, la préparation des données, l'entraînement ou la génération de texte.",
  23: "Notre projet représente une application pratique des concepts étudiés dans le module Fondamentaux de l'Intelligence Artificielle. Il nous a permis de mieux comprendre comment un réseau de neurones peut apprendre à partir des données et être utilisé dans une application de traitement automatique du langage naturel. Merci de votre attention, nous sommes à votre disposition pour vos questions.",
};
