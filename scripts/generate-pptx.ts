/**
 * Génère le PPTX à partir du contenu partagé (src/components/deck/content.ts).
 * Usage : bun scripts/generate-pptx.ts
 */
import PptxGenJS from "pptxgenjs";
import { NOTES, PROJECT, SLIDES, type Accent, type Block } from "../src/components/deck/content";

const P = new PptxGenJS();
P.layout = "LAYOUT_16x9";
P.author = "Projet Chatbot Intelligent";
P.title = PROJECT.title;

const C = {
  bg: "FFFFFF",
  bg2: "F3F6FB",
  accent: "2563EB",
  accent2: "0E8FA8",
  text: "0F172A",
  muted: "5A6880",
  line: "DCE3EE",
  card: "F7F9FC",
  warn: "B45309",
  green: "15803D",
};
const ACC: Record<Accent, string> = {
  accent: C.accent,
  accent2: C.accent2,
  warn: C.warn,
  green: C.green,
  muted: C.muted,
};

const PX = 96; // px par pouce
const CW = 1108; // largeur utile en px
const M = 86;
const TOP = 196;
const BOTTOM = 650;

const IN = (px: number) => px / PX;
const FONT = "Arial";
const MONO = "Consolas";

const est = (text: string, widthPx: number, fontPx: number) => {
  const per = Math.max(10, Math.floor(widthPx / (fontPx * 0.5)));
  return Math.max(1, Math.ceil(text.length / per));
};

type Draw = (slide: any, x: number, y: number, w: number, fs: number) => void;

function blockPlan(b: Block, fs: number): { h: number; draw: Draw } {
  const F = fs;
  switch (b.t) {
    case "p": {
      const lines = est(b.text, CW, F);
      return {
        h: lines * F * 1.5 + 10,
        draw: (s, x, y, w) =>
          s.addText(b.text, { x: IN(x), y: IN(y), w: IN(w), h: IN(lines * F * 1.5), fontSize: F * 0.75, color: b.muted ? C.muted : C.text, fontFace: FONT, valign: "top" }),
      };
    }
    case "ul": {
      const items = [...(b.sub ?? []), ...b.items];
      const h = items.reduce((s, t) => s + est(t, CW - 24, F) * F * 1.35 + 8, 0);
      return {
        h,
        draw: (s, x, y, w) =>
          s.addText(
            items.map((t) => ({ text: t, options: { bullet: { code: "25AA" }, color: C.text, fontSize: F * 0.75, paraSpaceAfter: 6 } })),
            { x: IN(x), y: IN(y), w: IN(w), h: IN(h), fontFace: FONT, valign: "top" }
          ),
      };
    }
    case "h":
      return {
        h: 26,
        draw: (s, x, y, w) =>
          s.addText(b.text.toUpperCase(), { x: IN(x), y: IN(y), w: IN(w), h: IN(20), fontSize: F * 0.66, bold: true, color: ACC[b.color ?? "accent2"], charSpacing: 2, fontFace: FONT }),
      };
    case "cards": {
      const cols = b.cols;
      const cw = (CW - 14 * (cols - 1)) / cols;
      let maxH = 0;
      b.items.forEach((it) => {
        const h = 30 + est(it.title, cw - 40, F * 0.95) * F * 0.95 * 1.3 + est(it.body, cw - 40, F * 0.85) * F * 0.85 * 1.45;
        maxH = Math.max(maxH, h);
      });
      return {
        h: maxH,
        draw: (s, x, y) => {
          b.items.forEach((it, i) => {
            const cx = x + (i % cols) * (cw + 14);
            const cy = y + Math.floor(i / cols) * (maxH + 14);
            s.addShape(P.ShapeType.roundRect, { x: IN(cx), y: IN(cy), w: IN(cw), h: IN(maxH), rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 } });
            s.addShape(P.ShapeType.rect, { x: IN(cx), y: IN(cy), w: IN(5 / PX), h: IN(maxH), fill: { color: ACC[it.accent ?? "accent"] } });
            s.addText(it.title, { x: IN(cx + 18), y: IN(cy + 12), w: IN(cw - 30), h: IN(22), fontSize: F * 0.86, bold: true, color: ACC[it.accent ?? "accent"], fontFace: FONT });
            s.addText(it.body, { x: IN(cx + 18), y: IN(cy + 34), w: IN(cw - 30), h: IN(maxH - 44), fontSize: F * 0.72, color: C.text, fontFace: FONT, valign: "top", lineSpacingMultiple: 1.2 });
          });
        },
      };
    }
    case "numbered": {
      const cols = b.cols ?? 2;
      const cw = (CW - 12 * (cols - 1)) / cols;
      let maxH = 0;
      b.items.forEach((it) => {
        const h = 26 + est(it.title, cw - 50, F * 0.9) * F * 0.9 * 1.3 + est(it.body, cw - 50, F * 0.82) * F * 0.82 * 1.4;
        maxH = Math.max(maxH, h);
      });
      const rows = Math.ceil(b.items.length / cols);
      return {
        h: rows * (maxH + 12),
        draw: (s, x, y) => {
          b.items.forEach((it, i) => {
            const cx = x + (i % cols) * (cw + 12);
            const cy = y + Math.floor(i / cols) * (maxH + 12);
            s.addShape(P.ShapeType.roundRect, { x: IN(cx), y: IN(cy), w: IN(cw), h: IN(maxH), rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 } });
            s.addShape(P.ShapeType.ellipse, { x: IN(cx + 14), y: IN(cy + 12), w: IN(30 / PX), h: IN(30 / PX), fill: { color: C.accent } });
            s.addText(String(i + 1), { x: IN(cx + 14), y: IN(cy + 12), w: IN(30 / PX), h: IN(30 / PX), fontSize: F * 0.7, bold: true, color: "FFFFFF", align: "center", valign: "middle", fontFace: FONT });
            s.addText(it.title, { x: IN(cx + 52), y: IN(cy + 13), w: IN(cw - 64), h: IN(22), fontSize: F * 0.8, bold: true, color: C.text, fontFace: FONT });
            s.addText(it.body, { x: IN(cx + 52), y: IN(cy + 34), w: IN(cw - 64), h: IN(maxH - 42), fontSize: F * 0.7, color: C.muted, fontFace: FONT, valign: "top", lineSpacingMultiple: 1.2 });
          });
        },
      };
    }
    case "table": {
      const rowH = 30;
      const h = 40 + b.rows.length * rowH;
      return {
        h,
        draw: (s, x, y, w) => {
          const widths = b.w ?? b.head.map(() => 100 / b.head.length);
          s.addShape(P.ShapeType.rect, { x: IN(x), y: IN(y), w: IN(w), h: IN(40), fill: { color: C.accent } });
          let cx = x;
          b.head.forEach((hcell, i) => {
            s.addText(hcell, { x: IN(cx + 12), y: IN(y), w: IN((w * widths[i]) / 100 - 20), h: IN(40), fontSize: F * 0.74, bold: true, color: "FFFFFF", valign: "middle", fontFace: FONT });
            cx += (w * widths[i]) / 100;
          });
          b.rows.forEach((r, ri) => {
            const ry = y + 40 + ri * rowH;
            s.addShape(P.ShapeType.rect, { x: IN(x), y: IN(ry), w: IN(w), h: IN(rowH), fill: { color: ri % 2 ? C.card : C.bg2 }, line: { color: C.line, width: 0.5 } });
            let rx = x;
            r.forEach((cell, ci) => {
              s.addText(cell, { x: IN(rx + 12), y: IN(ry), w: IN((w * widths[ci]) / 100 - 20), h: IN(rowH), fontSize: F * 0.72, bold: ci === 0, color: ci === 0 ? C.accent2 : C.text, valign: "middle", fontFace: FONT });
              rx += (w * widths[ci]) / 100;
            });
          });
        },
      };
    }
    case "code": {
      const lines = b.code.split("\n").length;
      const h = (b.caption ? 30 : 0) + lines * 19 + 24;
      return {
        h,
        draw: (s, x, y, w) => {
          s.addShape(P.ShapeType.roundRect, { x: IN(x), y: IN(y), w: IN(w), h: IN(h), rectRadius: 0.05, fill: { color: "0B1220" }, line: { color: C.line, width: 1 } });
          let cy = y;
          if (b.caption) {
            s.addShape(P.ShapeType.rect, { x: IN(x), y: IN(y), w: IN(w), h: IN(28), fill: { color: C.card } });
            s.addText(b.caption, { x: IN(x + 12), y: IN(y), w: IN(w - 24), h: IN(28), fontSize: F * 0.7, bold: true, color: C.accent2, valign: "middle", fontFace: FONT });
            cy = y + 28;
          }
          s.addText(b.code, { x: IN(x + 14), y: IN(cy + 10), w: IN(w - 28), h: IN(lines * 19 + 10), fontSize: F * 0.66, color: "DCE6F5", fontFace: MONO, valign: "top", lineSpacingMultiple: 1.25 });
        },
      };
    }
    case "kv": {
      const rowH = 32;
      const h = b.items.length * rowH;
      return {
        h,
        draw: (s, x, y, w) => {
          b.items.forEach(([k, v], i) => {
            const ry = y + i * rowH;
            s.addText(k.toUpperCase(), { x: IN(x), y: IN(ry), w: IN(200), h: IN(rowH), fontSize: F * 0.68, bold: true, color: C.accent2, charSpacing: 1.2, valign: "middle", fontFace: FONT });
            s.addText(v, { x: IN(x + 200), y: IN(ry), w: IN(w - 200), h: IN(rowH), fontSize: F * 0.72, color: C.text, valign: "middle", fontFace: MONO });
            s.addShape(P.ShapeType.rect, { x: IN(x), y: IN(ry + rowH - 1), w: IN(w), h: IN(0.5 / PX), fill: { color: C.line } });
          });
        },
      };
    }
    case "note": {
      const lines = est(b.text, CW - 40, F * 0.82);
      const h = (b.title ? 24 : 0) + lines * F * 0.82 * 1.45 + 26;
      return {
        h,
        draw: (s, x, y, w) => {
          s.addShape(P.ShapeType.roundRect, { x: IN(x), y: IN(y), w: IN(w), h: IN(h), rectRadius: 0.05, fill: { color: C.bg2 }, line: { color: C.line, width: 1 } });
          s.addShape(P.ShapeType.rect, { x: IN(x), y: IN(y), w: IN(5 / PX), h: IN(h), fill: { color: ACC[b.accent ?? "accent2"] } });
          let cy = y + 12;
          if (b.title) {
            s.addText(b.title.toUpperCase(), { x: IN(x + 16), y: IN(cy), w: IN(w - 32), h: IN(16), fontSize: F * 0.64, bold: true, color: ACC[b.accent ?? "accent2"], charSpacing: 1.2, fontFace: FONT });
            cy += 22;
          }
          s.addText(b.text, { x: IN(x + 16), y: IN(cy), w: IN(w - 32), h: IN(h - 20), fontSize: F * 0.76, color: C.text, fontFace: FONT, valign: "top", lineSpacingMultiple: 1.25 });
        },
      };
    }
    case "flow": {
      const perRow = 7;
      const rows = Math.ceil(b.items.length / perRow);
      const h = rows * 40;
      return {
        h,
        draw: (s, x, y) => {
          b.items.forEach((it, i) => {
            const r = Math.floor(i / perRow);
            const c = i % perRow;
            const cx = x + c * 145;
            const cy = y + r * 40;
            s.addShape(P.ShapeType.roundRect, { x: IN(cx), y: IN(cy), w: IN(130), h: IN(32), rectRadius: 0.05, fill: { color: C.card }, line: { color: C.line, width: 1 } });
            s.addText(it, { x: IN(cx), y: IN(cy), w: IN(130), h: IN(32), fontSize: F * 0.66, color: C.text, align: "center", valign: "middle", fontFace: FONT });
            if (c < perRow - 1 && i < b.items.length - 1) {
              s.addText("›", { x: IN(cx + 130), y: IN(cy), w: IN(16), h: IN(32), fontSize: F * 0.7, color: C.accent, valign: "middle", fontFace: FONT });
            }
          });
        },
      };
    }
    case "two": {
      const cw = (CW - 14) / 2;
      const h1 = 30 + est(b.left.body, cw - 40, F * 0.82) * F * 0.82 * 1.45;
      const h2 = 30 + est(b.right.body, cw - 40, F * 0.82) * F * 0.82 * 1.45;
      const h = Math.max(h1, h2);
      return {
        h,
        draw: (s, x, y) => {
          [
            [b.left, C.accent2],
            [b.right, C.accent],
          ].forEach(([side, color], i) => {
            const cx = x + i * (cw + 14);
            s.addShape(P.ShapeType.roundRect, { x: IN(cx), y: IN(y), w: IN(cw), h: IN(h), rectRadius: 0.06, fill: { color: C.card }, line: { color: C.line, width: 1 } });
            s.addShape(P.ShapeType.rect, { x: IN(cx), y: IN(y), w: IN(5 / PX), h: IN(h), fill: { color: color as string } });
            s.addText((side as any).title, { x: IN(cx + 18), y: IN(y + 12), w: IN(cw - 30), h: IN(22), fontSize: F * 0.84, bold: true, color: color as string, fontFace: FONT });
            s.addText((side as any).body, { x: IN(cx + 18), y: IN(y + 34), w: IN(cw - 30), h: IN(h - 44), fontSize: F * 0.72, color: C.text, fontFace: FONT, valign: "top", lineSpacingMultiple: 1.25 });
          });
        },
      };
    }
    case "bar": {
      const h = 46 + 30;
      return {
        h,
        draw: (s, x, y, w) => {
          let cx = x;
          b.items.forEach((it) => {
            const iw = (w * it.pct) / 100;
            s.addShape(P.ShapeType.rect, { x: IN(cx), y: IN(y), w: IN(iw), h: IN(46), fill: { color: ACC[it.color] } });
            s.addText(`${it.pct}%`, { x: IN(cx), y: IN(y), w: IN(iw), h: IN(46), fontSize: F * 0.72, bold: true, color: "FFFFFF", align: "center", valign: "middle", fontFace: FONT });
            s.addText(it.label, { x: IN(cx), y: IN(y + 54), w: IN(iw), h: IN(18), fontSize: F * 0.66, color: C.muted, fontFace: FONT });
            cx += iw;
          });
        },
      };
    }
    case "formula": {
      const h = 46 + (b.sub ? 18 : 0) + 14;
      return {
        h,
        draw: (s, x, y, w) => {
          s.addShape(P.ShapeType.roundRect, { x: IN(x), y: IN(y), w: IN(w), h: IN(h), rectRadius: 0.05, fill: { color: C.bg2 }, line: { color: C.line, width: 1 } });
          s.addText(b.text, { x: IN(x + 16), y: IN(y + 10), w: IN(w - 32), h: IN(24), fontSize: F * 0.82, color: C.accent2, align: "center", fontFace: MONO });
          if (b.sub) s.addText(b.sub, { x: IN(x + 16), y: IN(y + 36), w: IN(w - 32), h: IN(18), fontSize: F * 0.66, color: C.muted, align: "center", fontFace: FONT });
        },
      };
    }
    case "qa": {
      const h = b.items.reduce((s, it) => s + est(it.q, CW - 30, F * 0.86) * F * 0.86 * 1.35 + est(it.a, CW - 30, F * 0.78) * F * 0.78 * 1.4 + 12, 0);
      return {
        h,
        draw: (s, x, y) => {
          let cy = y;
          b.items.forEach((it, i) => {
            const qh = est(it.q, CW - 30, F * 0.86) * F * 0.86 * 1.35;
            const ah = est(it.a, CW - 30, F * 0.78) * F * 0.78 * 1.4;
            s.addShape(P.ShapeType.rect, { x: IN(x), y: IN(cy), w: IN(3 / PX), h: IN(qh + ah + 8), fill: { color: C.accent2 } });
            s.addText(`${i + 1}. ${it.q}`, { x: IN(x + 14), y: IN(cy), w: IN(CW - 30), h: IN(qh), fontSize: F * 0.8, bold: true, color: C.text, fontFace: FONT, valign: "top" });
            s.addText(it.a, { x: IN(x + 14), y: IN(cy + qh), w: IN(CW - 30), h: IN(ah), fontSize: F * 0.74, color: C.muted, fontFace: FONT, valign: "top", lineSpacingMultiple: 1.2 });
            cy += qh + ah + 12;
          });
        },
      };
    }
    case "spacer":
      return { h: b.h, draw: () => {} };
    default:
      return { h: 0, draw: () => {} };
  }
}

function baseSlide(title: string, kicker: string, index: number, total: number) {
  const s = P.addSlide();
  s.background = { color: C.bg };
  s.addShape(P.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.09, fill: { color: C.accent } });
  s.addShape(P.ShapeType.rect, { x: 0, y: 0, w: 3.1, h: 0.09, fill: { color: C.accent2 } });
  s.addText(kicker.toUpperCase(), { x: IN(M), y: IN(48), w: IN(CW), h: IN(18), fontSize: 9, bold: true, color: C.accent2, charSpacing: 1.4, fontFace: FONT });
  s.addText(title, { x: IN(M), y: IN(74), w: IN(CW), h: IN(74), fontSize: 24, bold: true, color: C.text, fontFace: FONT, valign: "top" });
  s.addShape(P.ShapeType.rect, { x: IN(M), y: IN(156), w: IN(144), h: IN(5), fill: { color: C.accent } });
  s.addShape(P.ShapeType.rect, { x: IN(M), y: IN(662), w: IN(CW), h: IN(1 / PX), fill: { color: C.line } });
  s.addText("Chatbot Intelligent — Réseaux de Neurones | Fondamentaux de l'IA", { x: IN(M), y: IN(670), w: IN(700), h: IN(16), fontSize: 9, color: C.muted, fontFace: FONT });
  s.addText(`${index} / ${total}`, { x: IN(M + CW - 120), y: IN(670), w: IN(120), h: IN(16), fontSize: 9, color: C.muted, align: "right", fontFace: FONT });
  return s;
}

const TOTAL = SLIDES.length;

// Couverture
{
  const s = P.addSlide();
  s.background = { color: C.bg };
  s.addShape(P.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.09, fill: { color: C.accent } });
  s.addShape(P.ShapeType.rect, { x: 0, y: 0, w: 3.1, h: 0.09, fill: { color: C.accent2 } });
  s.addShape(P.ShapeType.roundRect, { x: 9.9, y: 1.5, w: 2.6, h: 2.6, rectRadius: 0.12, fill: { color: C.card }, line: { color: C.accent, width: 1 } });
  s.addShape(P.ShapeType.ellipse, { x: 10.55, y: 2.05, w: 0.62, h: 0.62, fill: { color: C.accent2 } });
  s.addShape(P.ShapeType.ellipse, { x: 11.45, y: 2.05, w: 0.62, h: 0.62, fill: { color: C.accent } });
  s.addShape(P.ShapeType.ellipse, { x: 11.0, y: 2.75, w: 0.62, h: 0.62, fill: { color: C.accent } });
  s.addText("PROJET ACADÉMIQUE — 2026 / 2027", { x: IN(M), y: IN(120), w: IN(CW), h: IN(20), fontSize: 10, bold: true, color: C.accent2, charSpacing: 3, fontFace: FONT });
  s.addText(PROJECT.title, { x: IN(M), y: IN(160), w: IN(830), h: IN(160), fontSize: 30, bold: true, color: C.text, fontFace: FONT, valign: "top", lineSpacingMultiple: 1.1 });
  s.addShape(P.ShapeType.rect, { x: IN(M), y: IN(336), w: IN(211), h: IN(5), fill: { color: C.accent } });
  s.addText(PROJECT.subtitle, { x: IN(M), y: IN(356), w: IN(800), h: IN(40), fontSize: 13, italic: true, color: C.muted, fontFace: FONT });
  [
    ["Réalisé par", PROJECT.authors],
    ["Encadré par", PROJECT.supervisor],
    ["Module", PROJECT.module],
    ["Projet", "Next Word Prediction using Deep Learning"],
    ["Technologies", "Python · PyTorch · Deep Learning · NLP"],
    ["Année universitaire", PROJECT.year],
  ].forEach(([k, v], i) => {
    const y = 430 + i * 34;
    s.addText(k.toUpperCase(), { x: IN(M), y: IN(y), w: IN(176), h: IN(20), fontSize: 9, bold: true, color: C.accent2, charSpacing: 1.4, fontFace: FONT });
    s.addText(v, { x: IN(M + 190), y: IN(y), w: IN(700), h: IN(20), fontSize: 12, color: C.text, fontFace: FONT });
  });
  s.addText(`1 / ${TOTAL}`, { x: IN(M + CW - 120), y: IN(670), w: IN(120), h: IN(16), fontSize: 9, color: C.muted, align: "right", fontFace: FONT });
}

// Slides de contenu
SLIDES.slice(1).forEach((slide, i) => {
  const index = i + 2;
  const s = baseSlide(slide.title, slide.kicker, index, TOTAL);

  const subH = slide.subtitle ? 34 : 0;
  if (slide.subtitle) {
    s.addText(slide.subtitle, { x: IN(M), y: IN(TOP), w: IN(CW), h: IN(24), fontSize: 13, italic: true, color: C.muted, fontFace: FONT });
  }

  let fs = 16;
  let plans = slide.blocks.map((b) => blockPlan(b, fs));
  let totalH = plans.reduce((s, p) => s + p.h, 0) + (slide.blocks.length - 1) * 14;
  let guard = 0;
  while (totalH > BOTTOM - TOP - subH && guard < 6) {
    fs *= 0.93;
    plans = slide.blocks.map((b) => blockPlan(b, fs));
    totalH = plans.reduce((s, p) => s + p.h, 0) + (slide.blocks.length - 1) * 14;
    guard++;
  }

  let y = TOP + subH;
  slide.blocks.forEach((b, bi) => {
    const plan = plans[bi];
    plan.draw(s, M, y, CW, fs);
    y += plan.h + 14;
  });
});

P.writeFile({ fileName: `/home/user/project/public/${PROJECT.file}` }).then(() => {
  console.log(`PPTX généré : ${TOTAL} slides`);
});
