"use client";

import Image from "next/image";
import { useState } from "react";
import { Compass, Download, ZoomIn } from "lucide-react";

const root = "/compass-300/v1/";
const options = "min-h-11 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:border-teal-800 aria-pressed:bg-teal-50 aria-pressed:text-teal-900";

export default function CompassWorksheet({ language }: { language: "fr" | "en" }) {
  const fr = language === "fr";
  const [paper, setPaper] = useState<"A4" | "Letter">("A4");
  const [solved, setSolved] = useState(false);
  const [closeUp, setCloseUp] = useState(false);
  const size = paper === "Letter" ? "US Letter" : "A4";
  const label = fr ? "Fiche" : "Puzzle";
  const keyLabel = fr ? "Corrigé" : "Answer";
  const view = solved ? "answer" : "puzzle";
  const prefix = root + language + "-" + paper + "-";
  const image = (closeUp ? root + "detail-" : prefix) + view + ".png";
  const description = [solved ? keyLabel : label, size, closeUp ? (fr ? "détail du départ" : "start detail") : ""].join(" ").trim();
  return (
    <section id="compass-300" aria-labelledby="compass-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-6 sm:px-6">
      <div className="grid overflow-hidden rounded-3xl border border-teal-900/20 bg-white shadow-sm lg:grid-cols-[1fr_1.06fr]">
        <div className="min-w-0 p-4 sm:p-7 lg:p-9">
          <div className="flex items-center gap-2 text-sm font-bold text-teal-800">
            <Compass size={21} aria-hidden />{fr ? "300 points · Un seul tracé" : "300 dots · One continuous path"}
          </div>
          <h2 id="compass-title" className="mt-3 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">{fr ? "La rose des vents" : "The compass rose"}</h2>
          <p className="mt-3 text-[15px] leading-6 text-slate-700">{fr
            ? "Pars du 1, tout en haut, et suis les numéros dans le sens des aiguilles d’une montre. Relie le 300 au 1 pour fermer la dernière pointe."
            : "Start at 1 at the top and follow the numbers clockwise. Join 300 back to 1. The compass in the middle is already drawn."}</p>
          <div role="group" aria-label={fr ? "Format du papier" : "Paper size"} className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-semibold text-slate-700">{fr ? "Format" : "Paper"}</span>
            {(["A4", "Letter"] as const).map(p => <button type="button" key={p} aria-pressed={p === paper}
              onClick={() => setPaper(p)} className={options}>{p === "A4" ? p : "US Letter"}</button>)}
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <a href={prefix + "puzzle.pdf"} download className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-teal-800 px-3 text-sm font-bold text-white hover:bg-teal-900"><Download size={16} aria-hidden />{label} PDF · {size}</a>
            <a href={prefix + "answer.pdf"} download className="inline-flex min-h-12 items-center justify-center rounded-xl border border-teal-800 px-3 text-sm font-bold text-teal-900 hover:bg-teal-50">{keyLabel} PDF · {size}</a>
          </div>
          <p className="mt-3 text-sm leading-5 text-slate-600">{fr
            ? "Deux PDF gratuits d’une page. Imprime à 100 % et vérifie que le trait en bas mesure 5 cm."
            : "Two free one-page PDFs. Print at actual size and check that the line at the bottom measures 5 cm."}</p>
          <div className="mt-6 border-t border-slate-200 pt-4">
            <h3 className="font-bold text-slate-900">{fr ? "Quatre repères pour te retrouver" : "Four checkpoints to find your place"}</h3>
            <ol className="mt-2 grid grid-cols-4 gap-1 text-center">
              {(fr ? ["Nord", "Est", "Sud", "Ouest"] : ["North", "East", "South", "West"]).map((dir, i) => <li key={dir} className="rounded-lg bg-teal-50 py-2 text-xs text-teal-950"><strong className="block text-lg">{1 + 75 * i}</strong>{dir}</li>)}
            </ol>
            <p className="mt-2 text-sm leading-5 text-slate-600">{fr
              ? "Continue du 75 au 76, puis au 77. Les repères ne sont pas des points de départ."
              : "Keep going from 75 to 76 to 77. These are landmarks on one path, so keep your pencil down."}</p>
          </div>
        </div>
        <div className="flex min-w-0 flex-col bg-[#e5efed] px-3 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" className={options + " bg-white"} aria-pressed={!solved} onClick={() => setSolved(false)}>{label}</button>
            <button type="button" className={options + " bg-white"} aria-pressed={solved} onClick={() => setSolved(true)}>{keyLabel}</button>
            <button type="button" aria-pressed={closeUp} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-teal-900 underline underline-offset-4" onClick={() => setCloseUp(!closeUp)}>
              <ZoomIn size={16} aria-hidden />{closeUp ? (fr ? "Page entière" : "Full sheet") : (fr ? "Zoom sur le départ" : "Zoom in on 1")}
            </button>
          </div>
          <a className="mt-3 flex min-h-64 flex-1 flex-col items-center justify-center gap-3" href={image} target="_blank" rel="noopener">
            <Image key={image} unoptimized src={image} alt={description} width={closeUp ? 616 : paper === "A4" ? 1191 : 1224}
              height={closeUp ? 388 : paper === "A4" ? 1684 : 1584}
              className="h-auto max-h-[450px] w-auto max-w-full bg-white shadow-md" />
            <span className="text-center text-sm font-semibold text-teal-900 underline underline-offset-4">{fr ? "Agrandir dans un nouvel onglet" : "Open larger preview in a new tab"}</span>
          </a>
          <span role="status" className="sr-only">{description}</span>
        </div>
      </div>
    </section>
  );
}
