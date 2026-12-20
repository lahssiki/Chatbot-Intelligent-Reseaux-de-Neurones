"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NOTES, PROJECT, SLIDES } from "@/components/deck/content";
import { SlideView } from "@/components/deck/slides";
import { C, H, W } from "@/components/deck/primitives";
import Link from "next/link";

export default function DeckPage() {
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [overview, setOverview] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const total = SLIDES.length;

  const go = useCallback((next: number) => {
    setIndex((i) => Math.min(total - 1, Math.max(0, next)));
  }, [total]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setScale(Math.min(r.width / W, r.height / H));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [overview, showNotes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(e.key)) {
        e.preventDefault();
        go(index + 1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(total - 1);
      else if (e.key === "Escape") setOverview(false);
      else if (e.key.toLowerCase() === "o") setOverview((o) => !o);
      else if (e.key.toLowerCase() === "n") setShowNotes((n) => !n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, total]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const note = NOTES[index + 1];

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#EEF2F7] text-[#0F172A]">
      <header className="flex shrink-0 items-center gap-4 border-b border-[#DCE3EE] bg-white px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#2563EB] text-[13px] font-bold text-[#0F172A]">
            AI
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold">{PROJECT.title}</div>
            <div className="text-[11px] text-[#5A6880]">
              {PROJECT.module} · {PROJECT.stack}
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <a
            href={`/${PROJECT.file}`}
            download
            className="rounded-md border border-[#0E8FA8]/40 bg-[#0E8FA8]/10 px-3 py-1.5 text-[12px] font-medium text-[#0E8FA8] transition-colors hover:bg-[#0E8FA8]/20"
          >
            ⬇ Télécharger le PPTX
          </a>
          <Link
            href="/code"
            className="rounded-md border border-[#DCE3EE] px-3 py-1.5 text-[12px] font-medium text-[#5A6880] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Code source
          </Link>
          <Link
            href="/demo"
            className="rounded-md border border-[#0E8FA8]/40 bg-[#0E8FA8]/10 px-3 py-1.5 text-[12px] font-medium text-[#0E8FA8] transition-colors hover:bg-[#0E8FA8]/20"
          >
            Démo live
          </Link>
          <button
            onClick={() => setShowNotes((s) => !s)}
            className={`rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors ${
              showNotes
                ? "border-[#0E8FA8] text-[#0E8FA8]"
                : "border-[#DCE3EE] text-[#5A6880] hover:border-[#2563EB] hover:text-[#0F172A]"
            }`}
          >
            Notes orales
          </button>
          <button
            onClick={() => setOverview((o) => !o)}
            className="rounded-md border border-[#24344D] px-3 py-1.5 text-[12px] font-medium text-[#5A6880] transition-colors hover:border-[#2563EB] hover:text-[#0F172A]"
          >
            {overview ? "Fermer" : "Vignettes"}
          </button>
          <button
            onClick={toggleFullscreen}
            className="rounded-md border border-[#24344D] px-3 py-1.5 text-[12px] font-medium text-[#5A6880] transition-colors hover:border-[#2563EB] hover:text-[#0F172A]"
          >
            Plein écran
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div ref={viewportRef} className="relative flex-1 overflow-hidden">
          {overview ? (
            <div className="h-full overflow-y-auto p-6">
              <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                {SLIDES.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setIndex(i);
                      setOverview(false);
                    }}
                    className={`overflow-hidden rounded-lg border text-left transition-colors ${
                      i === index ? "border-[#0E8FA8]" : "border-[#DCE3EE] hover:border-[#2563EB]"
                    }`}
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-white">
                      <div
                        style={{
                          width: W,
                          height: H,
                          transform: "scale(0.21)",
                          transformOrigin: "top left",
                          pointerEvents: "none",
                        }}
                      >
                        <SlideView slide={s} index={i} total={total} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-white px-3 py-2 text-[12px]">
                      <span className="font-bold text-[#0E8FA8]">{i + 1}</span>
                      <span className="truncate text-[#0F172A]">{s.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <div
                style={{
                  width: W * scale,
                  height: H * scale,
                  position: "relative",
                  boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
                  borderRadius: 4,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top left" }}
                >
                  <SlideView slide={SLIDES[index]} index={index} total={total} />
                </div>
              </div>
            </div>
          )}
        </div>

        {showNotes && (
          <aside className="flex w-[340px] shrink-0 flex-col border-l border-[#DCE3EE] bg-white">
            <div className="border-b border-[#DCE3EE] px-4 py-3">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#0E8FA8]">Explication orale</div>
              <div className="mt-1 text-[13px] font-semibold">Slide {index + 1}</div>
              <div className="text-[11px] text-[#5A6880]">{SLIDES[index].title}</div>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4 text-[13px] leading-relaxed text-[#334155]">
              {note ?? "Pas de note pour cette slide."}
            </div>
          </aside>
        )}
      </div>

      <footer className="flex shrink-0 items-center gap-4 border-t border-[#DCE3EE] bg-white px-5 py-2.5">
        <button
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="rounded-md border border-[#24344D] px-3 py-1.5 text-[12px] font-medium text-[#5A6880] transition-colors enabled:hover:border-[#4F8CFF] enabled:hover:text-[#0F172A] disabled:opacity-40"
        >
          ← Précédent
        </button>

        <div className="flex flex-1 items-center gap-3">
          <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[#DCE3EE]">
            <div
              className="absolute inset-y-0 left-0 rounded-full transition-all duration-300"
              style={{
                width: `${((index + 1) / total) * 100}%`,
                background: `linear-gradient(90deg, ${C.accent2}, ${C.accent})`,
              }}
            />
          </div>
          <span className="w-20 shrink-0 text-right text-[12px] font-medium text-[#5A6880]">
            {index + 1} / {total}
          </span>
        </div>

        <span className="hidden text-[11px] text-[#8794A8] md:block">← → naviguer · O vignettes · N notes</span>
        <button
          onClick={() => go(index + 1)}
          disabled={index === total - 1}
          className="rounded-md border border-[#24344D] px-3 py-1.5 text-[12px] font-medium text-[#5A6880] transition-colors enabled:hover:border-[#4F8CFF] enabled:hover:text-[#0F172A] disabled:opacity-40"
        >
          Suivant →
        </button>
      </footer>
    </div>
  );
}
