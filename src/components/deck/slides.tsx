"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { PROJECT, SLIDES, type Block, type Slide } from "./content";
import {
  Bar, Bullets, C, Card, Code, CONTENT_TOP, FONT, Flow, Formula, H, KV, M, MONO,
  Note, NumCard, QA, SlideShell, Table, W, acc,
} from "./primitives";

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "p":
      return (
        <p style={{ margin: 0, fontSize: b.size ?? 16, color: b.muted ? C.muted : C.text, lineHeight: 1.5 }}>
          {b.text}
        </p>
      );
    case "ul":
      return <Bullets items={b.items} sub={b.sub} />;
    case "h":
      return (
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: acc(b.color) }}>
          {b.text}
        </div>
      );
    case "cards":
      return (
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${b.cols}, 1fr)`, gap: 14 }}>
          {b.items.map((it, i) => (
            <Card key={i} title={it.title} body={it.body} accent={acc(it.accent)} />
          ))}
        </div>
      );
    case "numbered":
      return (
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${b.cols ?? 2}, 1fr)`, gap: 12 }}>
          {b.items.map((it, i) => (
            <NumCard key={i} num={i + 1} title={it.title} body={it.body} />
          ))}
        </div>
      );
    case "table":
      return <Table head={b.head} rows={b.rows} w={b.w} />;
    case "code":
      return <Code code={b.code} caption={b.caption} />;
    case "kv":
      return <KV items={b.items} />;
    case "note":
      return <Note title={b.title} text={b.text} accent={acc(b.accent)} />;
    case "flow":
      return <Flow items={b.items} />;
    case "two":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Card title={b.left.title} body={b.left.body} accent={C.accent2} />
          <Card title={b.right.title} body={b.right.body} accent={C.accent} />
        </div>
      );
    case "bar":
      return <Bar items={b.items.map((i) => ({ label: i.label, pct: i.pct, color: acc(i.color) }))} />;
    case "formula":
      return <Formula text={b.text} sub={b.sub} />;
    case "qa":
      return <QA items={b.items} />;
    case "spacer":
      return <div style={{ height: b.h }} />;
    default:
      return null;
  }
}

function Cover({ index, total }: { index: number; total: number }) {
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, color: C.text, fontFamily: FONT, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 9, background: C.accent }} />
      <div style={{ position: "absolute", top: 0, left: 0, width: 298, height: 9, background: C.accent2 }} />

      <div style={{ position: "absolute", left: 950, top: 144, width: 250, height: 250, background: C.card, border: `1px solid ${C.accent}`, borderRadius: 14 }}>
        <div style={{ position: "absolute", left: 56, top: 50, width: 62, height: 62, borderRadius: 31, background: C.accent2 }} />
        <div style={{ position: "absolute", left: 142, top: 50, width: 62, height: 62, borderRadius: 31, background: C.accent }} />
        <div style={{ position: "absolute", left: 99, top: 118, width: 62, height: 62, borderRadius: 31, background: C.accent }} />
        <div style={{ position: "absolute", left: 79, top: 85, width: 40, height: 58, background: C.line }} />
        <div style={{ position: "absolute", left: 161, top: 85, width: 40, height: 58, background: C.line }} />
      </div>

      <div style={{ position: "absolute", left: M, top: 120, fontSize: 14, fontWeight: 700, letterSpacing: 3, color: C.accent2 }}>
        PROJET ACADÉMIQUE — 2026 / 2027
      </div>
      <div style={{ position: "absolute", left: M, top: 160, width: 830, fontSize: 42, fontWeight: 700, lineHeight: 1.14 }}>
        {PROJECT.title}
      </div>
      <div style={{ position: "absolute", left: M, top: 336, width: 211, height: 5, background: C.accent }} />
      <div style={{ position: "absolute", left: M, top: 356, width: 800, fontSize: 17, fontStyle: "italic", color: C.muted, lineHeight: 1.45 }}>
        {PROJECT.subtitle}
      </div>

      <div style={{ position: "absolute", left: M, top: 430, display: "flex", flexDirection: "column", gap: 9 }}>
        {[
          ["Réalisé par", PROJECT.authors],
          ["Encadré par", "Pr.Amina ABOULMIRA"],
          ["Module", PROJECT.module],
          ["Projet", "Next Word Prediction using Deep Learning"],
          ["Technologies", "Python · PyTorch · Deep Learning · NLP"],
          ["Année universitaire", PROJECT.year],
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", alignItems: "baseline" }}>
            <div style={{ width: 176, fontSize: 12, fontWeight: 700, letterSpacing: 1.4, color: C.accent2, textTransform: "uppercase" }}>{k}</div>
            <div style={{ fontSize: 15.5, color: C.text }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", right: M, top: 670, fontSize: 12.5, color: C.muted, textAlign: "right" }}>
        {index} / {total}
      </div>
    </div>
  );
}

export function SlideView({ slide, index, total }: { slide: Slide; index: number; total: number }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [factor, setFactor] = useState(1);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const avail = H - CONTENT_TOP - 74;
    const natural = el.scrollHeight;
    setFactor(natural > avail ? Math.max(0.55, avail / natural) : 1);
  }, [slide, index]);

  if (index === 0) return <Cover index={index + 1} total={total} />;

  return (
    <SlideShell kicker={slide.kicker} title={slide.title} index={index + 1} total={total}>
      <div style={{ position: "absolute", left: M, right: M, top: CONTENT_TOP, bottom: 70, overflow: "hidden" }}>
        <div
          ref={innerRef}
          style={{ display: "flex", flexDirection: "column", gap: 14, transform: `scale(${factor})`, transformOrigin: "top left", width: `${100 / factor}%` }}
        >
          {slide.subtitle && (
            <p style={{ margin: 0, fontSize: 17, color: C.muted, fontStyle: "italic" }}>{slide.subtitle}</p>
          )}
          {slide.blocks.map((b, i) => (
            <BlockView key={i} b={b} />
          ))}
        </div>
      </div>
    </SlideShell>
  );
}

export { SLIDES };
