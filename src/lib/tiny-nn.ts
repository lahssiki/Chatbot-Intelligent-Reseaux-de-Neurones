/**
 * Réimplémentation JavaScript du modèle WordPredictor (train.py / chat.py).
 * Même architecture : Embedding(16) -> Linear(32) -> ReLU -> Dropout(0.2) -> Linear(|V|)
 * Entraînement : Adam, CrossEntropy, Early Stopping (patience 30).
 * Utilisé pour la démo live du site (entraînement dans le navigateur).
 */

export const UNK = "<unk>";
export const CONTEXT_SIZE = 2;
export const EMBEDDING_SIZE = 16;
export const HIDDEN_SIZE = 32;
export const DROPOUT = 0.2;
export const LEARNING_RATE = 0.001;
export const PATIENCE = 30;
export const EPOCHS = 500;

export type RNG = () => number;

export function mulberry32(seed: number): RNG {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Vocab = {
  vocabulary: string[];
  wordToId: Map<string, number>;
  idToWord: string[];
};

export function buildVocab(sentences: string[][]): Vocab {
  const words = new Set<string>();
  sentences.forEach((s) => s.forEach((w) => words.add(w)));
  const vocabulary = [...words].sort();
  vocabulary.push(UNK);
  const wordToId = new Map<string, number>();
  vocabulary.forEach((w, i) => wordToId.set(w, i));
  const idToWord = vocabulary.slice();
  return { vocabulary, wordToId, idToWord };
}

export function encode(word: string, v: Vocab): number {
  const id = v.wordToId.get(word);
  return id === undefined ? v.wordToId.get(UNK)! : id;
}

export function makeExamples(sentences: string[][], v: Vocab) {
  const X: number[][] = [];
  const Y: number[] = [];
  sentences.forEach((s) => {
    const enc = s.map((w) => encode(w, v));
    for (let i = 0; i < enc.length - CONTEXT_SIZE; i++) {
      X.push(enc.slice(i, i + CONTEXT_SIZE));
      Y.push(enc[i + CONTEXT_SIZE]);
    }
  });
  return { X, Y };
}

export function splitDataset(sentences: string[][], seed = 42) {
  const rng = mulberry32(seed);
  const idx = sentences.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const trainEnd = Math.floor(idx.length * 0.7);
  const valEnd = Math.floor(idx.length * 0.85);
  const pick = (arr: number[]) => arr.map((i) => sentences[i]);
  return {
    train: pick(idx.slice(0, trainEnd)),
    val: pick(idx.slice(trainEnd, valEnd)),
    test: pick(idx.slice(valEnd)),
  };
}

export type Params = {
  emb: Float64Array;
  W1: Float64Array;
  b1: Float64Array;
  W2: Float64Array;
  b2: Float64Array;
};

export type AdamState = Record<keyof Params, { m: Float64Array; v: Float64Array }>;

export class WordPredictor {
  V: number;
  E = EMBEDDING_SIZE;
  H = HIDDEN_SIZE;
  Din = EMBEDDING_SIZE * CONTEXT_SIZE;
  p: Params;
  adam: AdamState;
  rng: RNG;
  lr = LEARNING_RATE;
  private buf?: {
    flat: Float64Array; z1: Float64Array; a1: Float64Array; mask: Float64Array;
    logits: Float64Array; probs: Float64Array; dprob: Float64Array; da1: Float64Array; dx: Float64Array;
  };
  private grads?: Record<keyof Params, Float64Array>;

  constructor(vocabSize: number, seed = 42) {
    this.V = vocabSize;
    this.rng = mulberry32(seed);
    const nEmb = vocabSize * this.E;
    const n1 = this.H * this.Din;
    const n2 = vocabSize * this.H;

    const emb = new Float64Array(nEmb);
    for (let i = 0; i < nEmb; i++) emb[i] = (this.rng() * 2 - 1) * 0.5;

    const W1 = new Float64Array(n1);
    const lim1 = Math.sqrt(6 / this.Din);
    for (let i = 0; i < n1; i++) W1[i] = (this.rng() * 2 - 1) * lim1;

    const b1 = new Float64Array(this.H);

    const W2 = new Float64Array(n2);
    const lim2 = Math.sqrt(6 / this.H);
    for (let i = 0; i < n2; i++) W2[i] = (this.rng() * 2 - 1) * lim2;

    const b2 = new Float64Array(vocabSize);

    this.p = { emb, W1, b1, W2, b2 };
    this.adam = {
      emb: { m: new Float64Array(nEmb), v: new Float64Array(nEmb) },
      W1: { m: new Float64Array(n1), v: new Float64Array(n1) },
      b1: { m: new Float64Array(this.H), v: new Float64Array(this.H) },
      W2: { m: new Float64Array(n2), v: new Float64Array(n2) },
      b2: { m: new Float64Array(vocabSize), v: new Float64Array(vocabSize) },
    };
  }

  cloneParams(): Params {
    return {
      emb: this.p.emb.slice(),
      W1: this.p.W1.slice(),
      b1: this.p.b1.slice(),
      W2: this.p.W2.slice(),
      b2: this.p.b2.slice(),
    };
  }

  loadParams(p: Params) {
    this.p = {
      emb: p.emb.slice(),
      W1: p.W1.slice(),
      b1: p.b1.slice(),
      W2: p.W2.slice(),
      b2: p.b2.slice(),
    };
  }

  /** Softmax + loss moyenne sur un batch (retourne les logits). */
  forwardBatch(X: number[][], Y: number[], training: boolean) {
    const B = X.length;
    const { V, H, Din, E, p } = this;

    if (!this.buf || this.buf.flat.length < B * Din) {
      this.buf = {
        flat: new Float64Array(B * Din), z1: new Float64Array(B * H),
        a1: new Float64Array(B * H), mask: new Float64Array(B * H),
        logits: new Float64Array(B * V), probs: new Float64Array(B * V),
        dprob: new Float64Array(V), da1: new Float64Array(H), dx: new Float64Array(Din),
      };
      this.grads = undefined;
    }
    const buf = this.buf;
    const flat = buf.flat;
    const z1 = buf.z1;
    const a1 = buf.a1;
    const mask = buf.mask;
    const logits = buf.logits;
    const probs = buf.probs;

    for (let b = 0; b < B; b++) {
      for (let k = 0; k < CONTEXT_SIZE; k++) {
        const id = X[b][k];
        for (let e = 0; e < E; e++) {
          flat[b * Din + k * E + e] = p.emb[id * E + e];
        }
      }
      for (let h = 0; h < H; h++) {
        let s = p.b1[h];
        const off = h * Din;
        for (let d = 0; d < Din; d++) s += p.W1[off + d] * flat[b * Din + d];
        z1[b * H + h] = s;
        const relu = s > 0 ? s : 0;
        const keep = training ? (this.rng() < 1 - DROPOUT ? 1 : 0) : 1;
        mask[b * H + h] = keep;
        a1[b * H + h] = relu * keep;
      }
      for (let v = 0; v < V; v++) {
        let s = p.b2[v];
        const off = v * H;
        for (let h = 0; h < H; h++) s += p.W2[off + h] * a1[b * H + h];
        logits[b * V + v] = s;
      }
      let max = -Infinity;
      for (let v = 0; v < V; v++) max = Math.max(max, logits[b * V + v]);
      let sum = 0;
      for (let v = 0; v < V; v++) {
        const e = Math.exp(logits[b * V + v] - max);
        probs[b * V + v] = e;
        sum += e;
      }
      for (let v = 0; v < V; v++) probs[b * V + v] /= sum;
    }

    let loss = 0;
    for (let b = 0; b < B; b++) loss += -Math.log(Math.max(probs[b * V + Y[b]], 1e-12));
    loss /= B;

    // Backprop
    if (!this.grads) {
      this.grads = {
        emb: new Float64Array(p.emb.length),
        W1: new Float64Array(p.W1.length),
        b1: new Float64Array(p.b1.length),
        W2: new Float64Array(p.W2.length),
        b2: new Float64Array(p.b2.length),
      };
    }
    const g = this.grads;
    g.emb.fill(0); g.W1.fill(0); g.b1.fill(0); g.W2.fill(0); g.b2.fill(0);

    for (let b = 0; b < B; b++) {
      const dprob = buf.dprob;
      dprob.fill(0);
      for (let v = 0; v < V; v++) dprob[v] = (probs[b * V + v] - (Y[b] === v ? 1 : 0)) / B;

      for (let v = 0; v < V; v++) {
        const d = dprob[v];
        if (d === 0) continue;
        g.b2[v] += d;
        const woff = v * H;
        for (let h = 0; h < H; h++) g.W2[woff + h] += d * a1[b * H + h];
      }

      const da1 = buf.da1;
      da1.fill(0);
      for (let h = 0; h < H; h++) {
        let s = 0;
        for (let v = 0; v < V; v++) s += dprob[v] * p.W2[v * H + h];
        da1[h] = s * mask[b * H + h];
      }

      const dx = buf.dx;
      dx.fill(0);
      for (let h = 0; h < H; h++) {
        const dz = da1[h] * (z1[b * H + h] > 0 ? 1 : 0);
        if (dz === 0) continue;
        g.b1[h] += dz;
        const woff = h * Din;
        for (let d = 0; d < Din; d++) {
          g.W1[woff + d] += dz * flat[b * Din + d];
          dx[d] += dz * p.W1[woff + d];
        }
      }

      for (let k = 0; k < CONTEXT_SIZE; k++) {
        const id = X[b][k];
        for (let e = 0; e < E; e++) g.emb[id * E + e] += dx[k * E + e];
      }
    }

    return { loss, grads: g };
  }

  /** Une epoch : forward + backward + Adam (batch complet, comme train.py). */
  trainStep(X: number[][], Y: number[]) {
    const { loss, grads } = this.forwardBatch(X, Y, true);
    this.applyAdam(grads);
    return loss;
  }

  applyAdam(grads: Record<keyof Params, Float64Array>) {
    const t = ((this as unknown as { _t: number })._t ?? 0) + 1;
    (this as unknown as { _t: number })._t = t;
    const b1 = 0.9, b2 = 0.999, eps = 1e-8;
    (Object.keys(this.p) as (keyof Params)[]).forEach((k) => {
      const p = this.p[k];
      const g = grads[k];
      const st = this.adam[k];
      for (let i = 0; i < p.length; i++) {
        const grad = g[i];
        st.m[i] = b1 * st.m[i] + (1 - b1) * grad;
        st.v[i] = b2 * st.v[i] + (1 - b2) * grad * grad;
        const mhat = st.m[i] / (1 - Math.pow(b1, t));
        const vhat = st.v[i] / (1 - Math.pow(b2, t));
        p[i] -= (this.lr * mhat) / (Math.sqrt(vhat) + eps);
      }
    });
  }

  evaluate(X: number[][], Y: number[]) {
    if (!X.length) return { loss: 0, accuracy: 0 };
    const { loss, probs } = this.forwardEval(X);
    let correct = 0;
    X.forEach((_, b) => {
      let best = 0;
      for (let v = 1; v < this.V; v++) if (probs[b * this.V + v] > probs[b * this.V + best]) best = v;
      if (best === Y[b]) correct++;
    });
    return { loss, accuracy: correct / X.length };
  }

  forwardEval(X: number[][]) {
    const B = X.length;
    const { V, H, Din, E, p } = this;
    const flat = new Float64Array(B * Din);
    const a1 = new Float64Array(B * H);
    const probs = new Float64Array(B * V);
    for (let b = 0; b < B; b++) {
      for (let k = 0; k < CONTEXT_SIZE; k++) {
        const id = X[b][k];
        for (let e = 0; e < E; e++) flat[b * Din + k * E + e] = p.emb[id * E + e];
      }
      for (let h = 0; h < H; h++) {
        let s = p.b1[h];
        for (let d = 0; d < Din; d++) s += p.W1[h * Din + d] * flat[b * Din + d];
        a1[b * H + h] = s > 0 ? s : 0;
      }
      let max = -Infinity;
      for (let v = 0; v < V; v++) {
        let s = p.b2[v];
        for (let h = 0; h < H; h++) s += p.W2[v * H + h] * a1[b * H + h];
        probs[b * V + v] = s;
        max = Math.max(max, s);
      }
      let sum = 0;
      for (let v = 0; v < V; v++) {
        const e = Math.exp(probs[b * V + v] - max);
        probs[b * V + v] = e;
        sum += e;
      }
      for (let v = 0; v < V; v++) probs[b * V + v] /= sum;
    }
    let loss = 0;
    for (let b = 0; b < B; b++) {
      let best = 0;
      for (let v = 1; v < V; v++) if (probs[b * this.V + v] > probs[b * this.V + best]) best = v;
      loss += -Math.log(Math.max(probs[b * V + best], 1e-12));
    }
    return { loss: loss / B, probs };
  }

  predict(context: number[]): number {
    const { probs } = this.forwardEval([context]);
    let best = 0;
    for (let v = 1; v < this.V; v++) if (probs[v] > probs[best]) best = v;
    return best;
  }

  /** Génération par échantillonnage (temperature + exclusion de <unk>). */
  generate(prompt: string, vocab: Vocab, maxWords = 20, temperature = 0.8): string {
    const words = prompt.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length < CONTEXT_SIZE) return "3tini jouj dyal lkelmat 3la l2a9al.";
    const unkId = vocab.wordToId.get(UNK)!;
    for (let i = 0; i < maxWords; i++) {
      const ctx = words.slice(-CONTEXT_SIZE).map((w) => encode(w, vocab));
      const { probs } = this.forwardEval([ctx]);
      const logits = Array.from(probs);
      const t = Math.max(temperature, 0.1);
      let sum = 0;
      const scaled = logits.map((p) => {
        const val = Math.pow(Math.max(p, 1e-12), 1 / t);
        sum += val;
        return val;
      });
      scaled[unkId] = 0;
      let total = scaled.reduce((a, b) => a + b, 0);
      if (total <= 0) return words.join(" ");
      let r = this.rng() * total;
      let pick = 0;
      for (let v = 0; v < scaled.length; v++) {
        r -= scaled[v];
        if (r <= 0) {
          pick = v;
          break;
        }
      }
      words.push(vocab.idToWord[pick]);
    }
    return words.join(" ");
  }
}

export type TrainResult = {
  epochs: number;
  bestValLoss: number;
  history: { epoch: number; trainLoss: number; valLoss: number }[];
  earlyStopped: boolean;
  trainLoss: number;
  valLoss: number;
  testLoss: number;
  accuracy: number;
  trainExamples: number;
  valExamples: number;
  testExamples: number;
  vocabSize: number;
  sentences: number;
};

export function train(
  model: WordPredictor,
  data: { train: string[][]; val: string[][]; test: string[][] },
  vocab: Vocab,
  opts: { epochs: number; patience: number; onProgress?: (r: TrainResult, i: number) => void } = { epochs: 500, patience: 30 }
): TrainResult {
  const tr = makeExamples(data.train, vocab);
  const va = makeExamples(data.val, vocab);
  const te = makeExamples(data.test, vocab);

  const history: { epoch: number; trainLoss: number; valLoss: number }[] = [];
  let bestVal = Infinity;
  let bestState = model.cloneParams();
  let counter = 0;
  let earlyStopped = false;
  let epoch = 0;

  for (epoch = 0; epoch < opts.epochs; epoch++) {
    const trainLoss = model.trainStep(tr.X, tr.Y);
    const val = model.evaluate(va.X, va.Y);

    if (val.loss < bestVal) {
      bestVal = val.loss;
      bestState = model.cloneParams();
      counter = 0;
    } else {
      counter++;
    }
    if ((epoch + 1) % 5 === 0 || epoch === 0) {
      history.push({ epoch: epoch + 1, trainLoss, valLoss: val.loss });
    }
    if (counter >= opts.patience) {
      earlyStopped = true;
      break;
    }
  }

  model.loadParams(bestState);

  const tEval = model.evaluate(tr.X, tr.Y);
  const vEval = model.evaluate(va.X, va.Y);
  const testEval = model.evaluate(te.X, te.Y);

  const result: TrainResult = {
    epochs: epoch + 1,
    bestValLoss: bestVal,
    history,
    earlyStopped,
    trainLoss: tEval.loss,
    valLoss: vEval.loss,
    testLoss: testEval.loss,
    accuracy: testEval.accuracy,
    trainExamples: tr.X.length,
    valExamples: va.X.length,
    testExamples: te.X.length,
    vocabSize: vocab.vocabulary.length,
    sentences: data.train.length + data.val.length + data.test.length,
  };
  opts.onProgress?.(result, epoch);
  return result;
}
