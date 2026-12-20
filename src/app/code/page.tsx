"use client";

import { useEffect, useState } from "react";
import { CodeViewer } from "@/components/code-viewer";
import { PROJECT } from "@/components/deck/content";
import Link from "next/link";

const FILES: { name: string; label: string; desc: string; accent: string; plain?: boolean }[] = [
  {
    name: "train.py",
    plain: false,
    label: "train.py — Entraînement & évaluation",
    desc: "Chargement du dataset, division 70/15/15, création du vocabulaire, génération des exemples par Sliding Window, définition de WordPredictor, boucle d'entraînement avec Adam + Early Stopping, évaluation, sauvegarde de trained_ai.pth.",
    accent: "#2563EB",
  },
  {
    name: "dataset.txt",
    label: "dataset.txt — Corpus d'entraînement",
    desc: "600 phrases utilisées pour l'entraînement du modèle,.tokenisées par split() puis filtrées (≥ 3 mots). Chaque phrase sert de fenêtre d'apprentissage pour la prédiction du mot suivant.",
    accent: "#15803D",
    plain: true,
  },
  {
    name: "chat.py",
    label: "chat.py — Génération & chat CLI",
    desc: "Chargement du modèle sauvegardé (torch.load + load_state_dict), génération de texte par échantillonnage avec Softmax et Temperature, exclusion de <unk>, interface conversationnelle en ligne de commande.",
    accent: "#0E8FA8",
  },
];

export default function CodePage() {
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [active, setActive] = useState(FILES[0].name);

  useEffect(() => {
    let alive = true;
    Promise.all(
      FILES.map((f) =>
        fetch(`/code/${f.name}`)
          .then((r) => r.text())
          .then((t) => [f.name, t] as const)
      )
    ).then((pairs) => {
      if (!alive) return;
      setCodes(Object.fromEntries(pairs));
    });
    return () => {
      alive = false;
    };
  }, []);

  const current = FILES.find((f) => f.name === active)!;

  return (
    <div className="min-h-screen bg-[#EEF2F7] text-[#0F172A]">
      <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-[#DCE3EE] bg-white px-6 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#2563EB] text-[13px] font-bold text-white">
            AI
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold">{PROJECT.title}</span>
            <span className="block text-[11px] text-[#5A6880]">Code source du projet</span>
          </span>
        </Link>
        <nav className="ml-auto flex items-center gap-2 text-[12.5px] font-medium">
          <Link href="/" className="rounded-md border border-[#DCE3EE] px-3 py-1.5 text-[#5A6880] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]">
            Présentation
          </Link>
          <Link href="/code" className="rounded-md border border-[#2563EB] bg-[#2563EB]/10 px-3 py-1.5 text-[#2563EB]">
            Code source
          </Link>
          <Link href="/demo" className="rounded-md border border-[#DCE3EE] px-3 py-1.5 text-[#5A6880] transition-colors hover:border-[#0E8FA8] hover:text-[#0E8FA8]">
            Démo live
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Code source — {PROJECT.module}</h1>
          <p className="mt-1 max-w-3xl text-[14px] leading-relaxed text-[#5A6880]">
            Les deux programmes du projet, tels qu&apos;exécutés : <span className="font-mono text-[#0F172A]">train.py</span>{" "}
            entraîne et sauvegarde le modèle, <span className="font-mono text-[#0F172A]">chat.py</span>{" "}
            le recharge et génère du texte. La syntaxe Python est colorisée ; chaque bloc est téléchargeable.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {FILES.map((f) => (
            <button
              key={f.name}
              onClick={() => setActive(f.name)}
              className={`rounded-lg border px-4 py-2 text-[13px] font-semibold transition-colors ${
                active === f.name
                  ? "border-transparent text-white"
                  : "border-[#DCE3EE] bg-white text-[#5A6880] hover:border-[#2563EB] hover:text-[#2563EB]"
              }`}
              style={active === f.name ? { background: f.accent } : undefined}
            >
              {f.label}
            </button>
          ))}
        </div>

        <p className="mb-4 rounded-lg border border-[#DCE3EE] bg-white px-4 py-3 text-[13px] leading-relaxed text-[#5A6880]">
          <span className="font-semibold text-[#0F172A]">{current.name}</span> — {current.desc}
        </p>

        {codes[active] ? (
          <CodeViewer code={codes[active]} filename={active} plain={!!current.plain} />
        ) : (
          <div className="rounded-xl border border-[#DCE3EE] bg-white p-10 text-center text-[13px] text-[#5A6880]">
            Chargement du fichier…
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["Dataset", "dataset.txt — 600 phrases de ≥ 3 mots, minuscules, tokenisées par split()"],
            ["Modèle", "trained_ai.pth — poids, vocabulaire, word_to_id et hyperparamètres"],
            ["Exécution", "python train.py puis python chat.py"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-[#DCE3EE] bg-white px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#0E8FA8]">{k}</div>
              <div className="mt-1 font-mono text-[12px] leading-relaxed text-[#334155]">{v}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
