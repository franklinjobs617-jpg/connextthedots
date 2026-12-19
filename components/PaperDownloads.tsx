"use client";

import { useState } from "react";
import { Download } from "lucide-react";

type Props = { title: string; prefix: string; answer?: "Solution" | "Answer" };

export default function PaperDownloads({ title, prefix, answer = "Solution" }: Props) {
  const [paper, setPaper] = useState<"A4" | "Letter">("A4");
  const format = paper === "Letter" ? "US Letter" : paper;
  return <div data-paper-downloads role="group" aria-label={title + " downloads"} className="mt-3">
    <div className="flex flex-wrap items-center gap-1 text-sm font-semibold text-slate-700">
      <span className="mr-1">Paper</span>
      {(["A4", "Letter"] as const).map(size =>
        <button key={size} type="button" aria-pressed={paper === size} onClick={() => setPaper(size)}
          className="min-h-11 rounded-lg border border-transparent px-3 hover:bg-slate-100 aria-pressed:border-teal-600 aria-pressed:bg-teal-50 aria-pressed:text-teal-900">
          {size === "Letter" ? "US Letter" : size}
        </button>)}
    </div>
    <div className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
      <a href={prefix + paper + "-Puzzle.pdf"} download aria-label={"Puzzle PDF · " + title + " · " + format}
        className="inline-flex min-h-11 grow items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-3 text-white hover:bg-teal-900">
        <Download aria-hidden size={16} />Puzzle PDF
      </a>
      <a href={prefix + paper + "-" + answer + ".pdf"} download aria-label={"Answer PDF · " + title + " · " + format}
        className="inline-flex min-h-11 grow items-center justify-center rounded-xl border border-teal-800 px-3 text-teal-900 hover:bg-teal-50">
        Answer PDF
      </a>
    </div>
  </div>;
}
