"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DATASET_SENTENCES as FALLBACK } from "@/lib/corpus";
import {
  CONTEXT_SIZE, EMBEDDING_SIZE, EPOCHS, HIDDEN_SIZE, PATIENCE, UNK,
  WordPredictor, buildVocab, makeExamples, splitDataset, type TrainResult, type Vocab,
} from "@/lib/tiny-nn";
import { PROJECT } from "@/components/deck/content";

type ChatLine = { who: "user" | "ai"; text: string };

export default function DemoPage() {
  const [datasetText, setDatasetText] = useState<string>("");
  const [source, setSource] = useState<"fichier" | "intégré">("fichier");

  useEffect(() => {
    let alive = true;
    fetch("/code/dataset.txt")
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error("404"))))
      .then((t) => {
        if (!alive) return;
        setDatasetText(t);
        setSource("fichier");
      })
      .catch(() => {
        if (!alive) return;
        setDatasetText(FALLBACK.map((s) => s.join(" ")).join("\n"));
        setSource("intégré");
      });
    return () => {
      alive = false;
    };
  }, []);

  const sentences = useMemo(
    () =>
      datasetText
        .trim()
        .split("\n")
        .map((l) => l.trim().split(/\s+/).filter(Boolean))
        .filter((s) => s.length >= 3),
    [datasetText]
  );

  const data = useMemo(() => splitDataset(sentences, 42), [sentences]);
  const vocab: Vocab = useMemo(() => buildVocab(data.train), [data]);
  const modelRef = useRef<WordPredictor | null>(null);

  const [status, setStatus] = useState<"idle" | "training" | "done">("idle");
  const [epoch, setEpoch] = useState(0);
  const [trainLoss, setTrainLoss] = useState<number | null>(null);
  const [valLoss, setValLoss] = useState<number | null>(null);
  const [result, setResult] = useState<TrainResult | null>(null);
  const [earlyStopped, setEarlyStopped] = useState(false);
  const [history, setHistory] = useState<{ epoch: number; trainLoss: number; valLoss: number }[]>([]);

  const [lines, setLines] = useState<ChatLine[]>([
    { who: "ai", text: "Salam! Ana AI dyalek." },
    { who: "ai", text: "Kteb exit bach tsali." },
  ]);
  const [input, setInput] = useState("");
  const [temperature, setTemperature] = useState(0.8);
  const [maxWords, setMaxWords] = useState(20);
  const [prediction, setPrediction] = useState<string | null>(null);

  const train = () => {
    if (status === "training" || !sentences.length) return;
    setStatus("training");
    setResult(null);
    setEarlyStopped(false);
    setEpoch(0);
    setHistory([]);

    const model = new WordPredictor(vocab.vocabulary.length, 42);
    model.lr = 0.005; // plus rapide que 0.001 (code Python) pour une démo navigateur
    modelRef.current = model;

    const tr = makeExamples(data.train, vocab);
    const va = makeExamples(data.val, vocab);
    const te = makeExamples(data.test, vocab);

    const hist: { epoch: number; trainLoss: number; valLoss: number }[] = [];
    let bestVal = Infinity;
    let bestState = model.cloneParams();
    let counter = 0;
    let stopped = false;
    let e = 0;

    const step = () => {
      const t0 = performance.now();
      while (e < EPOCHS && performance.now() - t0 < 45) {
        const tl = model.trainStep(tr.X, tr.Y);
        const vl = model.evaluate(va.X, va.Y);
        if (vl.loss < bestVal) {
          bestVal = vl.loss;
          bestState = model.cloneParams();
          counter = 0;
        } else counter++;
        setTrainLoss(tl);
        setValLoss(vl.loss);
        if (e % 5 === 0) {
          hist.push({ epoch: e + 1, trainLoss: tl, valLoss: vl.loss });
          setHistory(hist.slice());
        }
        e++;
        if (counter >= PATIENCE) {
          stopped = true;
          break;
        }
      }
      setEpoch(e);

      if (e < EPOCHS && !stopped) {
        setTimeout(step, 0);
        return;
      }

      model.loadParams(bestState);
      const tEval = model.evaluate(tr.X, tr.Y);
      const vEval = model.evaluate(va.X, va.Y);
      const testEval = model.evaluate(te.X, te.Y);

      setResult({
        epochs: e,
        bestValLoss: bestVal,
        history: hist,
        earlyStopped: stopped,
        trainLoss: tEval.loss,
        valLoss: vEval.loss,
        testLoss: testEval.loss,
        accuracy: testEval.accuracy,
        trainExamples: tr.X.length,
        valExamples: va.X.length,
        testExamples: te.X.length,
        vocabSize: vocab.vocabulary.length,
        sentences: sentences.length,
      });
      setEarlyStopped(stopped);
      setStatus("done");
    };

    setTimeout(step, 30);
  };

  const send = () => {
    const text = input.trim();
    if (!text) return;
    if (text.toLowerCase() === "exit") {
      setLines((l) => [...l, { who: "user", text }, { who: "ai", text: "Bslama!" }]);
      setInput("");
      return;
    }
    setLines((l) => [...l, { who: "user", text }]);
    setInput("");

    if (!modelRef.current) return;
    if (text.split(/\s+/).filter(Boolean).length < CONTEXT_SIZE) {
      setLines((l) => [...l, { who: "ai", text: "3tini jouj dyal lkelmat 3la l2a9al." }]);
      return;
    }
    const reply = modelRef.current.generate(text, vocab, maxWords, temperature);
    setLines((l) => [...l, { who: "ai", text: reply }]);
  };

  const predictNext = () => {
    if (!modelRef.current) return;
    const words = input.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length < CONTEXT_SIZE) {
      setPrediction("Ecrivez au moins 2 mots.");
      return;
    }
    const ctx = words.slice(-CONTEXT_SIZE).map((w) => vocab.wordToId.get(w) ?? vocab.wordToId.get(UNK)!);
    const id = modelRef.current.predict(ctx);
    setPrediction(vocab.idToWord[id]);
  };

  const metrics = result
    ? [
        ["Training Loss", result.trainLoss.toFixed(4), "#2563EB"],
        ["Validation Loss", result.valLoss.toFixed(4), "#0E8FA8"],
        ["Testing Loss", result.testLoss.toFixed(4), "#B45309"],
        ["Testing Accuracy", `${(result.accuracy * 100).toFixed(2)} %`, "#15803D"],
      ]
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-[#EEF2F7] text-[#0F172A]">
      <header className="flex items-center gap-4 border-b border-[#DCE3EE] bg-white px-6 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#2563EB] text-[13px] font-bold text-white">
            AI
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold">{PROJECT.title}</span>
            <span className="block text-[11px] text-[#5A6880]">
              Démo live — WordPredictor entraîné dans le navigateur
            </span>
          </span>
        </Link>
        <nav className="ml-auto flex items-center gap-2 text-[12.5px] font-medium">
          <Link href="/" className="rounded-md border border-[#DCE3EE] px-3 py-1.5 text-[#5A6880] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]">
            Présentation
          </Link>
          <Link href="/code" className="rounded-md border border-[#DCE3EE] px-3 py-1.5 text-[#5A6880] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]">
            Code source
          </Link>
          <Link href="/demo" className="rounded-md border border-[#0E8FA8] bg-[#0E8FA8]/10 px-3 py-1.5 text-[#0E8FA8]">
            Démo live
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <div className="mb-6 rounded-xl border border-[#DCE3EE] bg-white p-5">
          <h1 className="text-xl font-bold">Démo interactive du modèle</h1>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[#5A6880]">
            Le réseau <span className="font-mono text-[#0F172A]">WordPredictor</span> est réimplémenté en
            JavaScript avec la même architecture et les mêmes hyperparamètres que le code Python
            (Embedding {EMBEDDING_SIZE} → Linear {HIDDEN_SIZE} → ReLU → Dropout 0.2 → Linear |V|, Adam, CrossEntropy,
            Early Stopping patience {PATIENCE}). Il s&apos;entraîne sur votre vrai fichier{" "}
            <span className="font-mono text-[#0F172A]">dataset.txt</span>, directement dans le navigateur.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {[
              ["Dataset", `${sentences.length} phrases`],
              ["Vocabulaire", `${vocab.vocabulary.length} mots (dont ${UNK})`],
              ["Context size", `${CONTEXT_SIZE} mots`],
              ["Hyperparamètres", `E=${EMBEDDING_SIZE} · H=${HIDDEN_SIZE} · Adam`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-[#DCE3EE] bg-[#F7F9FC] px-3 py-2">
                <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#0E8FA8]">{k}</div>
                <div className="mt-0.5 text-[12.5px] font-medium">{v}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={train}
              disabled={status === "training" || !sentences.length}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {status === "training"
                ? `Entraînement… epoch ${epoch}`
                : status === "done"
                  ? "Ré-entraîner le modèle"
                  : "Entraîner le modèle"}
            </button>
            {status === "training" && (
              <div className="flex items-center gap-3 text-[12.5px] text-[#5A6880]">
                <div className="h-1.5 w-56 overflow-hidden rounded-full bg-[#DCE3EE]">
                  <div className="h-full bg-[#2563EB] transition-all" style={{ width: `${(epoch / EPOCHS) * 100}%` }} />
                </div>
                <span>
                  Train loss {trainLoss?.toFixed(4)} · Val loss {valLoss?.toFixed(4)}
                </span>
              </div>
            )}
            {status === "done" && (
              <span className="text-[12.5px] text-[#5A6880]">
                Entraînement terminé en {result?.epochs} epochs{earlyStopped ? " (early stopping)" : ""} · meilleur val loss{" "}
                {result?.bestValLoss.toFixed(4)}
              </span>
            )}
            <span className="text-[11.5px] text-[#8794A8]">
              Dataset chargé : {source === "fichier" ? "public/code/dataset.txt" : "corpus intégré"}
            </span>
          </div>
        </div>

        {metrics.length > 0 && (
          <div className="mb-6 grid gap-3 sm:grid-cols-4">
            {metrics.map(([k, v, c]) => (
              <div key={k as string} className="rounded-xl border border-[#DCE3EE] bg-white px-4 py-3">
                <div className="text-[10.5px] font-bold uppercase tracking-widest" style={{ color: c as string }}>
                  {k}
                </div>
                <div className="mt-1 text-2xl font-bold" style={{ color: c as string }}>
                  {v}
                </div>
              </div>
            ))}
          </div>
        )}

        {history.length > 1 && (
          <section className="mb-6 rounded-xl border border-[#DCE3EE] bg-white p-5">
            <div className="mb-3 flex items-center gap-4">
              <h2 className="text-[13.5px] font-semibold">Courbes d&apos;entraînement</h2>
              <span className="flex items-center gap-1.5 text-[12px] text-[#5A6880]">
                <span className="h-2 w-2 rounded-full bg-[#2563EB]" /> Training loss
              </span>
              <span className="flex items-center gap-1.5 text-[12px] text-[#5A6880]">
                <span className="h-2 w-2 rounded-full bg-[#0E8FA8]" /> Validation loss
              </span>
            </div>
            <LossChart history={history} />
          </section>
        )}

        <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
          <section className="rounded-xl border border-[#DCE3EE] bg-white">
            <div className="border-b border-[#DCE3EE] bg-[#F3F6FB] px-4 py-2.5 font-mono text-[12.5px] font-semibold">
              DARIJA AI CHATBOT
            </div>
            <div className="h-[340px] space-y-3 overflow-y-auto p-4">
              {lines.map((l, i) => (
                <div key={i} className={l.who === "user" ? "text-right" : ""}>
                  <span
                    className={`inline-block max-w-[85%] rounded-xl px-3 py-2 text-[13.5px] leading-relaxed ${
                      l.who === "user"
                        ? "bg-[#2563EB] text-white"
                        : "border border-[#DCE3EE] bg-[#F7F9FC] text-[#0F172A]"
                    }`}
                  >
                    {l.text}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#DCE3EE] p-3">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  placeholder={status === "done" ? "Écrivez votre texte (exit pour quitter)…" : "Entraînez d'abord le modèle"}
                  disabled={status !== "done"}
                  className="flex-1 rounded-lg border border-[#DCE3EE] px-3 py-2 text-[13.5px] outline-none focus:border-[#2563EB] disabled:bg-[#F7F9FC]"
                />
                <button
                  onClick={send}
                  disabled={status !== "done"}
                  className="rounded-lg bg-[#0E8FA8] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-40"
                >
                  Envoyer
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-5 text-[12px] text-[#5A6880]">
                <label className="flex items-center gap-2">
                  Temperature <span className="font-mono text-[#0F172A]">{temperature.toFixed(1)}</span>
                  <input
                    type="range"
                    min={0.2}
                    max={1.5}
                    step={0.1}
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-24 accent-[#0E8FA8]"
                  />
                </label>
                <label className="flex items-center gap-2">
                  Max words <span className="font-mono text-[#0F172A]">{maxWords}</span>
                  <input
                    type="range"
                    min={5}
                    max={40}
                    step={5}
                    value={maxWords}
                    onChange={(e) => setMaxWords(parseInt(e.target.value))}
                    className="w-24 accent-[#0E8FA8]"
                  />
                </label>
                <button
                  onClick={predictNext}
                  disabled={status !== "done"}
                  className="rounded-md border border-[#DCE3EE] px-2.5 py-1 font-medium hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-40"
                >
                  Prédiction argmax
                </button>
                {prediction && <span className="font-mono">→ {prediction}</span>}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#DCE3EE] bg-white">
            <div className="flex items-center gap-3 border-b border-[#DCE3EE] bg-[#F3F6FB] px-4 py-2.5">
              <span className="font-mono text-[12.5px] font-semibold">dataset.txt</span>
              <span className="text-[11.5px] text-[#5A6880]">{sentences.length} phrases</span>
              <a href="/code/dataset.txt" download className="ml-auto text-[11.5px] font-medium text-[#0E8FA8] hover:underline">
                ⬇ Télécharger
              </a>
            </div>
            <pre className="h-[340px] overflow-auto whitespace-pre-wrap px-4 py-3 font-mono text-[11.5px] leading-relaxed text-[#334155]">
              {datasetText.trim() || "Chargement…"}
            </pre>
          </section>
        </div>
      </main>
    </div>
  );
}

function LossChart({ history }: { history: { epoch: number; trainLoss: number; valLoss: number }[] }) {
  const W = 720;
  const H = 200;
  const pad = { l: 42, r: 12, t: 10, b: 24 };
  const maxLoss = Math.max(...history.map((h) => Math.max(h.trainLoss, h.valLoss)), 1);
  const minLoss = Math.min(...history.map((h) => Math.min(h.trainLoss, h.valLoss)), 0);
  const span = Math.max(maxLoss - minLoss, 0.2);
  const maxEpoch = history[history.length - 1].epoch || 1;

  const px = (e: number) => pad.l + (e / maxEpoch) * (W - pad.l - pad.r);
  const py = (l: number) => pad.t + (1 - (l - minLoss) / span) * (H - pad.t - pad.b);

  const line = (key: "trainLoss" | "valLoss") =>
    history
      .map((h, i) => `${i === 0 ? "M" : "L"}${px(h.epoch).toFixed(1)},${py(h[key]).toFixed(1)}`)
      .join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const y = pad.t + f * (H - pad.t - pad.b);
        const v = maxLoss - f * span;
        return (
          <g key={f}>
            <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke="#E7EDF5" strokeWidth={1} />
            <text x={pad.l - 8} y={y + 4} textAnchor="end" fontSize={10} fill="#94A3B8">
              {v.toFixed(2)}
            </text>
          </g>
        );
      })}
      <path d={line("trainLoss")} fill="none" stroke="#2563EB" strokeWidth={2} />
      <path d={line("valLoss")} fill="none" stroke="#0E8FA8" strokeWidth={2} />
      <text x={pad.l} y={H - 6} fontSize={10} fill="#94A3B8">
        epoch 0
      </text>
      <text x={W - pad.r} y={H - 6} textAnchor="end" fontSize={10} fill="#94A3B8">
        epoch {maxEpoch}
      </text>
    </svg>
  );
}
