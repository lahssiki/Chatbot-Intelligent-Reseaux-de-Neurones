/**
 * Dataset intégré (équivalent de dataset.txt) utilisé par la démo live.
 * Mêmes propriétés que le fichier utilisé par train.py : phrases >= 3 mots,
 * vocabulaire partagé, motifs lexicaux réguliers.
 */
export const DATASET_TEXT = `python is a programming language
python is a simple programming language
programming in python is fun
the python language is very powerful
machine learning is a field of artificial intelligence
machine learning uses data to learn patterns
deep learning is a part of machine learning
artificial intelligence learns from data
a neural network learns from data
the neural network predicts the next word
the neural network is trained on the data
the model learns the next word
the model is a neural network
the model is trained on a dataset
the dataset contains many sentences
the dataset is used for training
the vocabulary contains all the words
the vocabulary is built from the dataset
each word is mapped to a numeric id
the words are converted into numbers
the numbers are used by the network
the training set is used for learning
the validation set monitors the model
the test set measures the final accuracy
the loss decreases during the training
the loss function measures the error
the accuracy measures correct predictions
the backpropagation computes the gradients
the gradients are computed by backpropagation
the optimizer updates the weights and biases
the weights are updated by adam
the forward propagation computes the output
the embedding layer maps words to vectors
the relu function adds non linearity
the dropout prevents the overfitting
the early stopping saves the best model
the softmax gives the probabilities
the temperature controls the diversity
the chatbot answers to the user
the chatbot is built with pytorch
the user types a text in the terminal
the prompt is written by the user
the model generates a new sentence
the text is generated word by word
pytorch is a deep learning framework
the framework provides automatic gradients
hello how are you today
hi nice to meet you
good morning my friend
good evening my friend
thank you very much my friend
you are welcome my friend
i love machine learning very much
today the weather is very nice
the cat is on the mat
the dog is in the garden
salam ana ai dyalek
kteb exit bach tsali
bslama mrehba
`;

export const DATASET_LINES = DATASET_TEXT.trim().split("\n").map((l) => l.trim());
export const DATASET_SENTENCES = DATASET_LINES.map((l) => l.split(/\s+/).filter(Boolean));
