"use client";

import { useState } from "react";
import { localizedHundred } from "@/lib/hundred-dot-additions";
import worksheets from "@/public/localized-printables/manifest.json";
import { WorksheetCard } from "@/components/LocalizedWorksheetCards";

export default function SpanishHundredDownloads() {
  const [paper, setPaper] = useState("A4");
  const sheets = [...worksheets.filter(sheet => sheet.locale === "es" && sheet.count === 100), ...localizedHundred("es")];
  return <section aria-labelledby="hundred-downloads" className="mt-8">
    <h2 id="hundred-downloads" className="text-2xl font-bold">Elige un dibujo y descarga la ficha</h2>
    <fieldset className="my-5 rounded-xl border border-slate-200 bg-white p-4">
      <legend className="px-2 font-semibold">Tamaño inicial de todas las fichas</legend>
      <p className="mb-3 text-sm text-slate-600">Esta selección actualiza las seis fichas. Después puedes cambiar el papel o la vista previa de cada dibujo por separado.</p>
      <div className="flex flex-wrap gap-3">{["A4", "Letter"].map(size => <label key={size} className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-3">
        <input type="radio" name="hundred-paper" value={size} checked={paper === size} onChange={() => setPaper(size)} />{size === "A4" ? "A4 · 210 × 297 mm" : "Carta (EE. UU.) · 216 × 279 mm"}
      </label>)}</div>
    </fieldset>
    <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">{sheets.map(sheet => <WorksheetCard key={`${sheet.id}-${paper}`} sheet={sheet} language="es" separatePreview initialPaper={paper} />)}</div>
  </section>;
}
