"use client";

import { useState } from "react";
import Image from "next/image";
import PaperDownloads from "./PaperDownloads";

const samples = [
  { id: "dragonfly", title: "Dragonfly", dots: 177, ranges: 12, prefix: "/printables/dragonfly-water-lily/v1/dragonfly-water-lily-", hint: "Start at 1. Follow the right edge down to 2, then come back up the left side to 22." },
  { id: "clock", title: "Clock Tower", dots: 248, ranges: 12, prefix: "/printables/alpine-clock-tower/", hint: "Follow the roof ridge from 73 to 74. The clock face below belongs to a different range." },
  { id: "moth", title: "Moon Moth", dots: 300, ranges: 19, prefix: "/original-challenges/moon-moth-300/moon-moth-300-", hint: "Trace the wing one range at a time. The rings mark new starts. Leave the gaps between ranges blank." },
];

export default function CompareLineWork() {
  const [sample, choose] = useState(samples[0]);
  const [solved, reveal] = useState(false);
  return <section data-line-sample aria-label="Compare puzzle details" className="mb-5 rounded-2xl bg-white p-4 text-slate-900 shadow-lg sm:p-5">
    <h2 className="text-lg font-extrabold">Compare the number spacing</h2>
    <div className="mt-3 grid grid-cols-3 gap-1.5">
      {samples.map(s => <button key={s.id} type="button" onClick={() => { choose(s); reveal(false); }}
        aria-pressed={s === sample} className="rounded-xl border border-slate-200 px-1 py-2 text-xs font-medium hover:bg-slate-50 aria-pressed:border-teal-800 aria-pressed:bg-teal-50 aria-pressed:text-teal-900">
        <strong className="block text-sm">{s.dots} dots</strong>{s.title}
      </button>)}
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 text-sm">
      <p className="font-semibold" aria-live="polite">{sample.ranges} ranges · {sample.ranges - 1} pen lifts</p>
      <button type="button" onClick={() => reveal(!solved)} className="min-h-11 font-bold text-teal-800 underline underline-offset-4">{solved ? "Show puzzle" : "Show answer"}</button>
    </div>
    <a className="relative block overflow-hidden rounded-xl border border-slate-200" href={`/line-samples/${sample.id}-${solved ? "answer" : "puzzle"}.png`} target="_blank" rel="noopener" aria-label="Enlarge A4 detail in a new tab">
      <Image unoptimized width={648} height={324} className="h-auto w-full"
        src={`/line-samples/${sample.id}-${solved ? "answer" : "puzzle"}.png`} alt={sample.title + (solved ? " answer" : " puzzle") + ", enlarged A4 detail"} />
    </a>
    <p className="mt-2 text-xs leading-5 text-slate-600"><strong>A4 close-up.</strong> {sample.hint}</p>
    <PaperDownloads prefix={sample.prefix} title={sample.title} answer={sample.id === "moth" ? "Answer" : "Solution"} />
  </section>;
}
