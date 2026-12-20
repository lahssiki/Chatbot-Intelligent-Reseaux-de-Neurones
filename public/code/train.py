import torch
import torch.nn as nn
import torch.optim as optim
import torch.nn.functional as F
import random
import copy

# =====================================
# 1. CONFIGURATION
# =====================================

random.seed(42)
torch.manual_seed(42)

EPOCHS = 500
LEARNING_RATE = 0.001
PATIENCE = 30

CONTEXT_SIZE = 2
EMBEDDING_SIZE = 16
HIDDEN_SIZE = 32

UNK = "<unk>"

# =====================================
# 2. LOAD DATASET
# =====================================

with open("dataset.txt", "r", encoding="utf-8") as file:
    text = file.read().lower()

sentences = [
    line.strip().split()
    for line in text.splitlines()
    if len(line.strip().split()) >= 3
]

if len(sentences) < 10:
    raise ValueError("Dataset is too small!")

# =====================================
# 3. SPLIT DATASET
# =====================================

indices = list(range(len(sentences)))
random.shuffle(indices)

total = len(indices)

train_end = int(total * 0.70)
val_end = int(total * 0.85)

train_sentences = [
    sentences[i] for i in indices[:train_end]
]

val_sentences = [
    sentences[i] for i in indices[train_end:val_end]
]

test_sentences = [
    sentences[i] for i in indices[val_end:]
]

# =====================================
# 4. CREATE VOCABULARY
# =====================================

train_words = [
    word
    for sentence in train_sentences
    for word in sentence
]

vocabulary = sorted(set(train_words))

if UNK not in vocabulary:
    vocabulary.append(UNK)

word_to_id = {
    word: i for i, word in enumerate(vocabulary)
}

id_to_word = {
    i: word for word, i in word_to_id.items()
}

vocab_size = len(vocabulary)

def encode_word(word):
    return word_to_id.get(word, word_to_id[UNK])

print("\n--- DATASET INFORMATION ---")
print("Total sentences:", len(sentences))
print("Unique words:", vocab_size)

# =====================================
# 5. CREATE TRAINING EXAMPLES
# =====================================

def make_examples(sentence_list):

    X = []
    Y = []

    for sentence in sentence_list:

        encoded = [
            encode_word(word)
            for word in sentence
        ]

        for i in range(len(encoded) - CONTEXT_SIZE):

            X.append(
                encoded[i:i + CONTEXT_SIZE]
            )

            Y.append(
                encoded[i + CONTEXT_SIZE]
            )

    if not X:
        raise ValueError("No training examples!")

    return (
        torch.tensor(X, dtype=torch.long),
        torch.tensor(Y, dtype=torch.long)
    )


X_train, Y_train = make_examples(train_sentences)
X_val, Y_val = make_examples(val_sentences)
X_test, Y_test = make_examples(test_sentences)

print("\n--- DATA SPLIT ---")
print("Training examples:", len(X_train))
print("Validation examples:", len(X_val))
print("Testing examples:", len(X_test))

# =====================================
# 6. NEURAL NETWORK
# =====================================

class WordPredictor(nn.Module):

    def __init__(self, vocab_size):

        super().__init__()

        self.embedding = nn.Embedding(
            vocab_size,
            EMBEDDING_SIZE
        )

        self.fc1 = nn.Linear(
            EMBEDDING_SIZE * CONTEXT_SIZE,
            HIDDEN_SIZE
        )

        self.relu = nn.ReLU()

        self.dropout = nn.Dropout(0.2)

        self.fc2 = nn.Linear(
            HIDDEN_SIZE,
            vocab_size
        )

    def forward(self, x):

        x = self.embedding(x)

        x = x.reshape(x.size(0), -1)

        x = self.fc1(x)

        x = self.relu(x)

        x = self.dropout(x)

        x = self.fc2(x)

        return x


model = WordPredictor(vocab_size)

criterion = nn.CrossEntropyLoss()

optimizer = optim.Adam(
    model.parameters(),
    lr=LEARNING_RATE
)

# =====================================
# 7. TRAINING
# =====================================

best_val_loss = float("inf")
best_model_state = None

counter = 0

print("\n--- TRAINING STARTED ---")

for epoch in range(EPOCHS):

    model.train()

    output = model(X_train)

    train_loss = criterion(
        output,
        Y_train
    )

    optimizer.zero_grad()
    train_loss.backward()
    optimizer.step()

    model.eval()

    with torch.no_grad():

        val_output = model(X_val)

        val_loss = criterion(
            val_output,
            Y_val
        )

    if val_loss.item() < best_val_loss:

        best_val_loss = val_loss.item()

        best_model_state = copy.deepcopy(
            model.state_dict()
        )

        counter = 0

    else:

        counter += 1

    if (epoch + 1) % 25 == 0:

        print(
            f"Epoch {epoch + 1} | "
            f"Train Loss: {train_loss.item():.4f} | "
            f"Val Loss: {val_loss.item():.4f}"
        )

    if counter >= PATIENCE:

        print("\nEarly Stopping Activated!")
        break


if best_model_state is None:
    raise RuntimeError("Training failed!")

model.load_state_dict(best_model_state)

print("\nTraining Finished!")
print("Best Validation Loss:", best_val_loss)

# =====================================
# 8. EVALUATION
# =====================================

model.eval()

with torch.no_grad():

    train_loss = criterion(
        model(X_train),
        Y_train
    )

    val_loss = criterion(
        model(X_val),
        Y_val
    )

    test_output = model(X_test)

    test_loss = criterion(
        test_output,
        Y_test
    )

    predictions = torch.argmax(
        test_output,
        dim=1
    )

    accuracy = (
        predictions == Y_test
    ).float().mean()

print("\n--- FINAL EVALUATION ---")

print("Training Loss:", round(train_loss.item(), 4))
print("Validation Loss:", round(val_loss.item(), 4))
print("Testing Loss:", round(test_loss.item(), 4))

print(
    "Testing Accuracy:",
    round(accuracy.item() * 100, 2),
    "%"
)

# =====================================
# 9. PREDICTION
# =====================================

def predict_next_word(word1, word2):

    ids = [
        encode_word(word1.lower()),
        encode_word(word2.lower())
    ]

    x = torch.tensor([ids], dtype=torch.long)

    model.eval()

    with torch.no_grad():

        output = model(x)

        prediction = torch.argmax(
            output,
            dim=1
        ).item()

    return id_to_word[prediction]


print("\n--- AI PREDICTION ---")

print(
    "python programming ->",
    predict_next_word("python", "programming")
)

print(
    "machine learning ->",
    predict_next_word("machine", "learning")
)

# =====================================
# 10. TEXT GENERATION
# =====================================

def generate_text(
    prompt,
    max_words=15,
    temperature=0.8
):

    words = prompt.lower().split()

    if len(words) < CONTEXT_SIZE:
        return "Please enter at least 2 words."

    model.eval()

    for _ in range(max_words):

        context = words[-CONTEXT_SIZE:]

        ids = [
            encode_word(word)
            for word in context
        ]

        x = torch.tensor([ids], dtype=torch.long)

        with torch.no_grad():

            output = model(x)

            output = output / max(temperature, 0.1)

            probabilities = F.softmax(
                output,
                dim=1
            )

            probabilities[0, word_to_id[UNK]] = 0

            probabilities = probabilities / probabilities.sum()

            next_id = torch.multinomial(
                probabilities,
                num_samples=1
            ).item()

        words.append(id_to_word[next_id])

    return " ".join(words)


print("\n--- TEXT GENERATION ---")

print(
    generate_text(
        "python programming",
        max_words=15
    )
)

# =====================================
# 11. SAVE MODEL
# =====================================

torch.save(
    {
        "model_state": model.state_dict(),
        "vocabulary": vocabulary,
        "word_to_id": word_to_id,
        "context_size": CONTEXT_SIZE,
        "embedding_size": EMBEDDING_SIZE,
        "hidden_size": HIDDEN_SIZE
    },
    "trained_ai.pth"
)

print("\nAI MODEL SAVED!")
print("File: trained_ai.pth")
