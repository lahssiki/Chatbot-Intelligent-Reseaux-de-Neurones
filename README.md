# 🤖 Chatbot Intelligent basé sur les Réseaux de Neurones

<p align="center">
  <strong>Next Word Prediction using Deep Learning</strong>
</p>

<p align="center">
  Projet académique — Fondamentaux de l'Intelligence Artificielle  
  Année universitaire 2026–2027
</p>

<p align="center">
  <a href="https://chatbot-intelligent-reseaux-de-neur.vercel.app/">🌐 Live Demo</a> •
  <a href="https://chatbot-intelligent-reseaux-de-neur.vercel.app/code">💻 Code Source</a>
</p>

---

## 📌 Présentation du projet

Ce projet consiste à concevoir et développer un chatbot intelligent basé sur les réseaux de neurones artificiels et les techniques de Deep Learning.

L'objectif principal est de construire un modèle capable de prédire le mot suivant à partir d'un contexte textuel donné (*Next Word Prediction*).

Le modèle est entraîné avec PyTorch sur un corpus textuel, puis utilisé pour générer du texte et interagir avec l'utilisateur.

Le projet comprend également une interface web interactive permettant de découvrir le fonctionnement du modèle, consulter son code source et tester une démonstration directement dans le navigateur.

## 🎯 Objectifs pédagogiques

- Comprendre les fondamentaux des réseaux de neurones.
- Découvrir les principes du Deep Learning et du NLP.
- Préparer et exploiter un dataset textuel.
- Construire un vocabulaire et encoder les mots.
- Implémenter un réseau de neurones avec PyTorch.
- Entraîner et évaluer un modèle de prédiction.
- Comprendre la génération de texte à partir d'un contexte.

## 🧠 Architecture du modèle

Le modèle WordPredictor utilise l'architecture suivante :

```text
Input (Context Words)
        |
    Embedding
    (Dimension 16)
        |
      Linear
    (Dimension 32)
        |
       ReLU
        |
    Dropout (0.2)
        |
      Linear
        |
   Softmax / Prediction
        |
   Next Word Output
```

**Paramètres et méthodes :**

- Optimizer : Adam
- Loss Function : CrossEntropyLoss
- Regularization : Dropout (0.2)
- Early Stopping : Patience 30
- Context Size : 2 mots

## 📊 Dataset et préparation des données

Le modèle utilise un corpus textuel de 600 phrases.

Les principales étapes de préparation sont :

1. Nettoyage et normalisation du texte.
2. Tokenisation des phrases.
3. Construction du vocabulaire.
4. Conversion des mots en identifiants numériques.
5. Génération des exemples avec Sliding Window.
6. Division des données :

| Ensemble | Pourcentage |
|---|---:|
| Training | 70% |
| Validation | 15% |
| Testing | 15% |

## 🛠️ Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Python | Développement du modèle |
| PyTorch | Deep Learning |
| JavaScript | Démonstration interactive |
| Next.js | Application web |
| TypeScript | Développement frontend |
| Tailwind CSS | Interface utilisateur |
| NLP | Traitement du langage naturel |
| Vercel | Déploiement web |

## ⚙️ Fonctionnalités

### 1. Présentation interactive
- Présentation du projet en 24 diapositives.
- Navigation entre les diapositives.
- Mode plein écran.
- Téléchargement du support PowerPoint.

### 2. Consultation du code source
- Visualisation de `train.py`.
- Visualisation de `chat.py`.
- Consultation du dataset.
- Téléchargement des fichiers de code.

### 3. Démonstration interactive
- Entraînement du modèle dans le navigateur.
- Interaction avec le chatbot.
- Prédiction du mot suivant.
- Réglage de la température et du nombre maximal de mots.

## 🚀 Installation et exécution

### Prérequis

- Node.js
- npm
- Python 3
- PyTorch

### 1. Cloner le projet

```bash
git clone https://github.com/USERNAME/REPOSITORY.git
cd REPOSITORY
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Lancer l'application web

```bash
npm run dev
```

Ouvrir ensuite :

```text
http://localhost:3000
```

### 4. Entraîner le modèle Python

Depuis le répertoire contenant les scripts Python :

```bash
python train.py
```

### 5. Lancer le chatbot

```bash
python chat.py
```

## 🌐 Déploiement

L'application web est déployée sur Vercel.

**Lien du projet :**

https://chatbot-intelligent-reseaux-de-neur.vercel.app/

## 👨‍💻

**Anas LAHSSIKI**

Projet académique réalisé dans le cadre du module :

Fondamentaux de l'Intelligence Artificielle.

**Année universitaire :** 2026–2027

---

<p align="center">
  Projet académique — Intelligence Artificielle & Deep Learning
</p>
