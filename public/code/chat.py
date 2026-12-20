import torch
import torch.nn as nn
import torch.nn.functional as F

# =====================================
# 1. LOAD SAVED MODEL
# =====================================

device = torch.device("cpu")

checkpoint = torch.load(
    "trained_ai.pth",
    map_location=device,
    weights_only=True
)

vocabulary = checkpoint["vocabulary"]
word_to_id = checkpoint["word_to_id"]

CONTEXT_SIZE = checkpoint["context_size"]
EMBEDDING_SIZE = checkpoint["embedding_size"]
HIDDEN_SIZE = checkpoint["hidden_size"]

vocab_size = len(vocabulary)

UNK = "<unk>"

id_to_word = {
    i: word for word, i in word_to_id.items()
}

def encode_word(word):
    return word_to_id.get(word, word_to_id[UNK])


# =====================================
# 2. MODEL ARCHITECTURE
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


# =====================================
# 3. LOAD WEIGHTS
# =====================================

model = WordPredictor(vocab_size)

model.load_state_dict(
    checkpoint["model_state"]
)

model.eval()

print("Model loaded successfully!")


# =====================================
# 4. TEXT GENERATION
# =====================================

def generate_response(
    prompt,
    max_words=20,
    temperature=0.8
):

    words = prompt.lower().split()

    if len(words) < CONTEXT_SIZE:
        return "3tini jouj dyal lkelmat 3la l2a9al."

    model.eval()

    for _ in range(max_words):

        context = words[-CONTEXT_SIZE:]

        ids = [
            encode_word(word)
            for word in context
        ]

        x = torch.tensor(
            [ids],
            dtype=torch.long
        )

        with torch.no_grad():

            output = model(x)

            output = output / max(temperature, 0.1)

            probabilities = F.softmax(
                output,
                dim=1
            )

            # Avoid unknown token generation
            probabilities[0, word_to_id[UNK]] = 0

            probabilities /= probabilities.sum()

            next_id = torch.multinomial(
                probabilities,
                num_samples=1
            ).item()

        words.append(id_to_word[next_id])

    return " ".join(words)


# =====================================
# 5. INTERACTIVE CHAT
# =====================================

print("\n================================")
print("       DARIJA AI CHATBOT")
print("================================")

print("AI: Salam! Ana AI dyalek.")
print("AI: Kteb exit bach tsali.")

while True:

    user_input = input("\nYou: ").strip()

    if user_input.lower() == "exit":
        print("AI: Bslama!")
        break

    if not user_input:
        continue

    response = generate_response(
        user_input,
        max_words=20
    )

    print("\nAI:", response)
