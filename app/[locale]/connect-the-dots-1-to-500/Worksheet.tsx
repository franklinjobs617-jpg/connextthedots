"use client";

import Image from "next/image";
import { useState } from "react";
import { Download, ZoomIn, ZoomOut } from "lucide-react";

const root = "/schwalbenschwanz-500/v1/";
const formats = { a4: "A4", a3: "A3", letter: "US Letter" } as const;
type Paper = keyof typeof formats;
const option = "rounded-lg border border-slate-300 bg-white px-3 min-h-11 text-sm font-semibold text-slate-700 hover:bg-teal-50 aria-pressed:border-teal-800 aria-pressed:bg-teal-50 aria-pressed:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2";

export default function Worksheet() {
  const [paper, setPaper] = useState<Paper>("a4");
  const [answer, setAnswer] = useState(false);
  const [detail, setDetail] = useState(false);
  const prefix = root + "schwalbenschwanz-" + paper + "-";
  const preview = root + (answer ? "loesung" : "raetsel") + (detail ? "-start" : "") + ".webp";
  const alt = (answer ? "Lösung" : "Rätsel") + (detail ? " – Start bei 1 rechts neben der 500" : " – beide Flügel des Schwalbenschwanzes");
  return <section aria-labelledby="motiv" className="mt-4 grid sm:mt-6 overflow-hidden rounded-3xl border border-teal-900/15 bg-white shadow-sm lg:grid-cols-[.82fr_1.18fr]">
    <div className="min-w-0 p-4 sm:p-8">
      <h2 id="motiv" className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">Schwalbenschwanz</h2>
      <fieldset className="mt-3 sm:mt-5">
        <legend className="mb-2 text-sm font-semibold text-slate-700">Papierformat</legend>
        <div className="flex flex-wrap gap-2">{(Object.keys(formats) as Paper[]).map(f =>
          <button key={f} type="button" className={option} onClick={() => setPaper(f)} aria-pressed={paper === f}>{formats[f]}</button>)}</div>
      </fieldset>
      <p aria-live="polite" className="mt-2 min-h-10 text-sm leading-5 text-slate-700 sm:mt-3 sm:min-h-12 sm:text-base sm:leading-6">{paper === "a3" ? "Ein Blatt im Querformat. Drucke die ganze Vorlage bei 100 % aus." : "Zwei Seiten im Hochformat bei 100 % drucken und zusammenkleben."}</p>
      <div className="mt-3 grid gap-2">
        <a download className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-teal-800 px-3 py-2 text-center font-bold text-white hover:bg-teal-900" href={prefix + "raetsel.pdf"}><Download size={18} aria-hidden />Rätsel als PDF · {formats[paper]}</a>
        <a download className="inline-flex min-h-12 items-center justify-center rounded-xl border border-teal-800 px-3 py-2 text-center font-semibold text-teal-900 hover:bg-teal-50" href={prefix + "loesung.pdf"}>Lösung als PDF · {formats[paper]}</a>
      </div>
      <p className="mt-3 text-sm leading-5 text-slate-600">Für zu Hause und im Unterricht.</p>
      <noscript><p>Weitere Formate als PDF</p>{(["a3","letter"] as const).map(f => <p key={f}>{formats[f]} · <a className="underline" href={root+"schwalbenschwanz-"+f+"-raetsel.pdf"}>Rätsel</a> · <a className="underline" href={root+"schwalbenschwanz-"+f+"-loesung.pdf"}>Lösung</a></p>)}</noscript>
    </div>
    <figure className="flex min-w-0 flex-col justify-center bg-[#e4eeea] p-4 sm:p-6">
      <div className="order-2 mt-3 flex flex-wrap items-center justify-center gap-2 sm:order-none sm:mt-0">
        <button type="button" className={option} aria-pressed={!answer} onClick={() => setAnswer(false)}>Rätsel</button>
        <button type="button" className={option} aria-pressed={answer} onClick={() => setAnswer(true)}>Lösung</button>
        <button type="button" className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-teal-900 underline underline-offset-4" aria-pressed={detail} onClick={() => setDetail(!detail)}>
          {detail ? <ZoomOut size={17} aria-hidden /> : <ZoomIn size={17} aria-hidden />}{detail ? "Ganzes Bild" : "Start vergrößern"}
        </button>
      </div>
      <a href={preview} target="_blank" rel="noopener" className="relative sm:mt-4 block aspect-[420/297] w-full overflow-hidden rounded-md bg-white shadow-md" aria-label={alt + " in neuem Tab öffnen"}>
        <Image key={preview} src={preview} alt={alt} fill unoptimized loading="eager" className="object-contain" />
      </a>
      <figcaption aria-live="polite" className="order-3 mt-3 text-center text-sm font-medium text-teal-950">
        {detail ? "Verbinde zuerst 1 mit 2. Die 500 kommt ganz zum Schluss." : paper === "a3" ? "Das ganze Bild auf einem A3-Blatt." : "So sieht das Bild nach dem Zusammenkleben aus."}
      </figcaption>
    </figure>
  </section>;
}
