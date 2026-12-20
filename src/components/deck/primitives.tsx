import type { ReactNode } from "react";
import { ACCENTS, type Accent } from "./content";

export const C = {
  bg: "#FFFFFF",
  bg2: "#F3F6FB",
  accent: "#2563EB",
  accent2: "#0E8FA8",
  text: "#0F172A",
  muted: "#5A6880",
  line: "#DCE3EE",
  card: "#F7F9FC",
  warn: "#B45309",
  green: "#15803D",
};

export const W = 1280;
export const H = 720;
export const M = 86;
export const CONTENT_TOP = 196;
export const CONTENT_BOTTOM = 648;

export const FONT = "var(--font-geist-sans), Arial, Helvetica, sans-serif";
export const MONO = "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace";

export function acc(c?: Accent) {
  return c ? ACCENTS[c] : C.accent;
}

export function SlideShell({
  kicker,
  title,
  index,
  total,
  children,
}: {
  kicker?: string;
  title?: string;
  index: number;
  total: number;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: C.bg,
        color: C.text,
        fontFamily: FONT,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 9, background: C.accent }} />
      <div style={{ position: "absolute", top: 0, left: 0, width: 298, height: 9, background: C.accent2 }} />

      {kicker && (
        <div
          style={{
            position: "absolute", left: M, top: 48, right: M, fontSize: 13, fontWeight: 700,
            letterSpacing: 1.6, color: C.accent2, textTransform: "uppercase",
          }}
        >
          {kicker}
        </div>
      )}
      {title && (
        <div
          style={{
            position: "absolute", left: M, top: 74, right: M, fontSize: 33,
            fontWeight: 700, lineHeight: 1.12, color: C.text,
          }}
        >
          {title}
        </div>
      )}
      {title && (
        <div style={{ position: "absolute", left: M, top: 156, width: 144, height: 5, background: C.accent }} />
      )}

      {children}

      <div style={{ position: "absolute", left: M, right: M, top: 662, height: 1, background: C.line }} />
      <div style={{ position: "absolute", left: M, top: 670, fontSize: 12.5, color: C.muted }}>
        Chatbot Intelligent — Réseaux de Neurones | Fondamentaux de l&apos;IA
      </div>
      <div style={{ position: "absolute", right: M, top: 670, fontSize: 12.5, color: C.muted, textAlign: "right" }}>
        {index} / {total}
      </div>
    </div>
  );
}

export function Card({
  title,
  body,
  accent,
  titleColor,
}: {
  title?: string;
  body?: ReactNode;
  accent?: string;
  titleColor?: string;
}) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.line}`,
        borderRadius: 10,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: 5, height: "100%", background: accent || C.accent }} />
      <div style={{ padding: "14px 16px 15px 20px" }}>
        {title && (
          <div style={{ fontSize: 16.5, fontWeight: 700, color: titleColor || accent || C.accent, marginBottom: 6, lineHeight: 1.25 }}>
            {title}
          </div>
        )}
        {body !== undefined && (
          <div style={{ fontSize: 13.5, color: C.text, lineHeight: 1.45, whiteSpace: "pre-wrap" }}>{body}</div>
        )}
      </div>
    </div>
  );
}

export function NumCard({ num, title, body }: { num: number; title: string; body: string }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 10, padding: "13px 15px", display: "flex", gap: 12 }}>
      <div
        style={{
          flex: "none", width: 30, height: 30, borderRadius: 15, background: C.accent,
          color: C.bg, fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        {num}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.text, marginBottom: 4, lineHeight: 1.25 }}>{title}</div>
        <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.45, whiteSpace: "pre-wrap" }}>{body}</div>
      </div>
    </div>
  );
}

export function Note({
  title,
  text,
  accent,
}: {
  title?: string;
  text: string;
  accent?: string;
}) {
  return (
    <div
      style={{
        background: C.bg2,
        border: `1px solid ${C.line}`,
        borderLeft: `5px solid ${accent || C.accent2}`,
        borderRadius: 8,
        padding: "12px 16px",
      }}
    >
      {title && (
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: accent || C.accent2, marginBottom: 5 }}>
          {title}
        </div>
      )}
      <div style={{ fontSize: 14, color: C.text, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{text}</div>
    </div>
  );
}

export function Code({ code, caption }: { code: string; caption?: string }) {
  return (
    <div style={{ background: "#070D18", border: `1px solid ${C.line}`, borderRadius: 8, overflow: "hidden" }}>
      {caption && (
        <div style={{ padding: "7px 14px", background: C.card, borderBottom: `1px solid ${C.line}`, fontSize: 12.5, fontWeight: 700, color: C.accent2 }}>
          {caption}
        </div>
      )}
      <pre style={{ margin: 0, padding: "12px 16px", fontFamily: MONO, fontSize: 13, lineHeight: 1.5, color: "#DCE6F5", whiteSpace: "pre-wrap" }}>
        {code}
      </pre>
    </div>
  );
}

export function Table({ head, rows, w }: { head: string[]; rows: string[][]; w?: number[] }) {
  const cols = head.map((_, i) => `${w?.[i] ?? 100 / head.length}%`);
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: 8, overflow: "hidden" }}>
      <div style={{ display: "flex", background: C.accent }}>
        {head.map((h, i) => (
          <div key={h} style={{ width: cols[i], padding: "8px 14px", fontSize: 14, fontWeight: 700, color: "#FFFFFF" }}>{h}</div>
        ))}
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "flex", background: i % 2 ? C.card : C.bg2, borderTop: `0.5px solid ${C.line}` }}>
          {r.map((cell, j) => (
            <div
              key={j}
              style={{
                width: cols[j], padding: "7px 14px", fontSize: 13.5,
                color: j === 0 ? C.accent2 : C.text, fontWeight: j === 0 ? 700 : 400,
              }}
            >
              {cell}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function KV({ items }: { items: [string, string][] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 26px" }}>
      {items.map(([k, v], i) => (
        <div key={i} style={{ display: "flex", gap: 14, alignItems: "baseline", borderBottom: `0.5px solid ${C.line}`, paddingBottom: 6 }}>
          <div style={{ flex: "none", minWidth: 150, fontSize: 13, fontWeight: 700, letterSpacing: 0.8, color: C.accent2, textTransform: "uppercase" }}>{k}</div>
          <div style={{ fontSize: 14, color: C.text, fontFamily: MONO }}>{v}</div>
        </div>
      ))}
    </div>
  );
}

export function Bullets({ items, sub, size = 15.5 }: { items: string[]; sub?: string[]; size?: number }) {
  const all = [...(sub ?? []).map((t) => ({ t, sub: true })), ...items.map((t) => ({ t, sub: false }))];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      {all.map((it, i) => (
        <div key={i} style={{ display: "flex", gap: 11, alignItems: "flex-start" }}>
          <div
            style={{
              flex: "none", width: it.sub ? 6 : 8, height: it.sub ? 6 : 8, marginTop: it.sub ? 8 : 7,
              borderRadius: it.sub ? 3 : 2, background: it.sub ? C.muted : C.accent2,
            }}
          />
          <div style={{ fontSize: it.sub ? size - 1 : size, color: it.sub ? C.muted : C.text, lineHeight: 1.4 }}>{it.t}</div>
        </div>
      ))}
    </div>
  );
}

export function Flow({ items }: { items: string[] }) {
  return (
    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 7, padding: "8px 14px", fontSize: 13.5, fontWeight: 600, color: C.text }}>
            {it}
          </div>
          {i < items.length - 1 && <div style={{ color: C.accent, fontSize: 13 }}>›</div>}
        </div>
      ))}
    </div>
  );
}

export function Bar({ items }: { items: { label: string; pct: number; color: string }[] }) {
  return (
    <div>
      <div style={{ display: "flex", height: 46, borderRadius: 7, overflow: "hidden", border: `1px solid ${C.line}` }}>
        {items.map((it, i) => (
          <div
            key={i}
            style={{ width: `${it.pct}%`, background: it.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13.5, fontWeight: 700, color: "#FFFFFF" }}
          >
            {it.pct}%
          </div>
        ))}
      </div>
      <div style={{ display: "flex", marginTop: 9, gap: 20, flexWrap: "wrap" }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: C.muted }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: it.color, display: "inline-block" }} />
            {it.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Formula({ text, sub }: { text: string; sub?: string }) {
  return (
    <div style={{ background: C.bg2, border: `1px solid ${C.line}`, borderRadius: 8, padding: "13px 18px", textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontSize: 16, color: C.accent2 }}>{text}</div>
      {sub && <div style={{ marginTop: 7, fontSize: 12.5, color: C.muted }}>{sub}</div>}
    </div>
  );
}

export function QA({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
      {items.map((it, i) => (
        <div key={i} style={{ borderLeft: `3px solid ${C.accent2}`, paddingLeft: 14 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.text, marginBottom: 3, lineHeight: 1.3 }}>
            {i + 1}. {it.q}
          </div>
          <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.45 }}>{it.a}</div>
        </div>
      ))}
    </div>
  );
}
