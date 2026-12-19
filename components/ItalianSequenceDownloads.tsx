"use client";

import { useState } from "react";
import { localizedHundred } from "@/lib/hundred-dot-additions";
import hundred from "@/public/localized-printables/manifest.json";
import twenty from "@/public/localized-printables/it/sequence-20-manifest.json";
import { WorksheetCard } from "@/components/LocalizedWorksheetCards";

export default function ItalianSequenceDownloads({ count }: { count: 20 | 100 }) {
  const [paper, setPaper] = useState("A4");
  const sheets = count === 20 ? twenty : [...hundred.filter(sheet => sheet.locale === "it" && sheet.count === 100), ...localizedHundred("it")];
  return <section aria-labelledby="sequence-downloads" className="mt-8">
    <h2 id="sequence-downloads" className="text-2xl font-bold">Scegli il disegno e scarica il PDF</h2>
    <fieldset className="my-5 rounded-xl border border-slate-200 bg-white p-4">
      <legend className="px-2 font-semibold">Formato iniziale di tutte le schede</legend>
      <p className="mb-3 text-sm text-slate-600">La scelta aggiorna tutte le schede. Puoi poi cambiare formato o anteprima su ciascuna.</p>
      <div className="flex flex-wrap gap-3">{["A4", "Letter"].map(size => <label key={size} className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-3">
        <input type="radio" name="sequence-paper" value={size} checked={paper === size} onChange={() => setPaper(size)} />{size === "A4" ? "A4 · 210 × 297 mm" : "Letter USA · 216 × 279 mm"}
      </label>)}</div>
    </fieldset>
    <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">{sheets.map(sheet => <WorksheetCard key={`${sheet.id}-${paper}`} sheet={sheet} language="it" separatePreview={count === 100} initialPaper={paper} />)}</div>
  </section>;
}
