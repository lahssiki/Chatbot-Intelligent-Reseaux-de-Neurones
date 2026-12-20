"use client";

import { useMemo, useState } from "react";
import { highlightPython } from "@/lib/py-highlight";

export function CodeViewer({
  code,
  filename,
  maxHeight = 620,
  plain = false,
}: {
  code: string;
  filename: string;
  maxHeight?: number;
  plain?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => (plain ? code.split("\n").map((l) => [{ t: l, c: "#0F172A" }]) : highlightPython(code)), [code, plain]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#DCE3EE] bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-[#DCE3EE] bg-[#F3F6FB] px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E11D48]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
        </div>
        <div className="font-mono text-[12.5px] font-semibold text-[#334155]">{filename}</div>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={copy}
            className="rounded-md border border-[#DCE3EE] px-2.5 py-1 text-[11.5px] font-medium text-[#5A6880] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            {copied ? "✓ Copié" : "Copier"}
          </button>
          <a
            href={`/code/${filename}`}
            download
            className="rounded-md border border-[#0E8FA8]/40 bg-[#0E8FA8]/10 px-2.5 py-1 text-[11.5px] font-medium text-[#0E8FA8] transition-colors hover:bg-[#0E8FA8]/20"
          >
            ⬇ Télécharger
          </a>
        </div>
      </div>
      <div className="overflow-auto" style={{ maxHeight }}>
        <pre className="min-w-full py-3 text-[12.5px] leading-[1.65]">
          {lines.map((tokens, i) => (
            <div key={i} className="flex hover:bg-[#F7F9FC]">
              <span className="sticky left-0 w-12 shrink-0 select-none bg-white px-3 text-right text-[#B6C1D2]">
                {i + 1}
              </span>
              <span className="whitespace-pre pr-5">
                {tokens.map((tk, j) => (
                  <span key={j} style={{ color: tk.c }}>
                    {tk.t}
                  </span>
                ))}
                {tokens.length === 0 ? " " : ""}
              </span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
