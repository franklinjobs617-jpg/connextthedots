"use client";
import { useState } from "react";
import Link from "next/link";
import HundredDotPack from "@/components/HundredDotPack";
import worksheets from "@/public/localized-printables/manifest.json";
import { localizedCopy, localizedLocale } from "@/lib/localized-copy";
import italianOwlTask from "@/public/localized-printables/it/tufted-owl-study-207/v1/task-contract.json";

const frenchParts: Record<string, string> = {
  "body and ear tufts": "Corps et aigrettes", "left facial disc": "Disque facial gauche", "right facial disc": "Disque facial droit", "left eye": "Œil gauche", "right eye": "Œil droit", beak: "Bec", "left flight feathers": "Rémiges gauches", "right flight feathers": "Rémiges droites", "breast chevrons": "Chevrons de la poitrine", "lower plumage": "Plumage inférieur",
  "dome and building": "Dôme et bâtiment", "dome shutter": "Volet du dôme", "left dome ribs": "Nervure gauche du dôme", "right dome ribs": "Nervure droite du dôme", "left window": "Fenêtre gauche", "right window": "Fenêtre droite", "arched door": "Porte cintrée", "telescope tube": "Tube du télescope", "foundation steps": "Marches du soubassement",
};

type Worksheet = Pick<typeof worksheets[number], "id" | "title" | "count" | "segments"> & {
  exports: Array<Pick<typeof worksheets[number]["exports"][number], "paper" | "kind" | "pdf" | "preview">>;
};

export function WorksheetCard({ sheet, language, initialPaper = "A4", separatePreview = false, instructions, segmentLabels }: {
  sheet: Worksheet;
  language: "fr" | "it" | "es";
  initialPaper?: string;
  separatePreview?: boolean;
  instructions?: string;
  segmentLabels?: Readonly<Record<string, string>>;
}) {
  const [paper, setPaper] = useState(initialPaper);
  const [kind, setKind] = useState("Puzzle");
  const copy = localizedCopy[language];
  const italianSegmented = language === "it" && sheet.id === "tufted-owl-study-207" && sheet.segments.length > 0;
  const active = sheet.exports.find(item => item.paper === paper && item.kind === kind)!;
  const puzzle = sheet.exports.find(item => item.paper === paper && item.kind === "Puzzle")!;
  const answer = sheet.exports.find(item => item.paper === paper && item.kind === "Solution")!;
  return <article id={sheet.id} data-localized-sheet={sheet.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <h3 className="text-2xl font-bold">{sheet.title}</h3>
    <p className="mt-2 font-semibold">1–{sheet.count} · {sheet.count} {copy.points}{sheet.segments.length > 0 && <> · {sheet.segments.length} {copy.segments} ({sheet.segments.filter(s => s.closed).length} {copy.closed}, {sheet.segments.filter(s => !s.closed).length} {copy.open})</>}</p>
    <p className="mt-3 text-sm leading-6 text-slate-600">{instructions ?? (italianSegmented ? `${italianOwlTask.copy.range} ${italianOwlTask.copy.close}` : language === "it" && sheet.count === 20 ? "Collega i numeri da 1 a 20, poi unisci 20 a 1. I dettagli interni sono già disegnati." : copy.rule)}</p>
    <div className="mt-5 grid grid-cols-2 gap-3">
      <label className="text-sm font-semibold">{copy.paper}<select value={paper} onChange={e => setPaper(e.target.value)} data-paper className="mt-1 block w-full rounded-lg border p-2"><option>A4</option><option value="Letter">{language === "es" ? "Carta (EE. UU.)" : language === "fr" ? "Lettre US" : "Letter USA"}</option></select></label>
      <label className="text-sm font-semibold">{copy.preview}<select value={kind} onChange={e => setKind(e.target.value)} data-preview className="mt-1 block w-full rounded-lg border p-2"><option value="Puzzle">{copy.puzzle}</option><option value="Solution">{copy.answer}</option></select></label>
    </div>
    <a href={active.preview} target={separatePreview ? "_blank" : undefined} rel={separatePreview ? "noopener" : undefined} className="mt-4 block rounded-lg bg-slate-50 p-2">
      {/* Existing PDF page, rasterized after its translated instructions are final. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={active.preview} alt={`${sheet.title} · ${paper} · ${kind === "Puzzle" ? copy.puzzle : copy.answer}`} width={paper === "A4" ? 893 : 918} height={paper === "A4" ? 1263 : 1188} loading="lazy" className="h-[28rem] w-full object-contain" />
      {separatePreview && <span className="block py-3 text-center text-sm font-semibold text-brand-blue underline">
        {language === "es" ? "Ampliar en otra pestaña" : "Ingrandisci in una nuova scheda"}
      </span>}
    </a>
    <div className="mt-5 flex flex-wrap gap-3">
      <a data-download="Puzzle" href={puzzle.pdf} hrefLang={language} download className="rounded-lg bg-brand-blue px-4 py-3 font-semibold text-white">{copy.download} {copy.puzzle} PDF</a>
      <a data-download="Solution" href={answer.pdf} hrefLang={language} download className="rounded-lg border border-brand-blue px-4 py-3 font-semibold text-brand-blue">{copy.download} {copy.answer} PDF</a>
    </div>
    {sheet.segments.length > 0 && <details className="mt-5"><summary className="cursor-pointer font-semibold">{copy.table}</summary><table className={`mt-3 w-full text-left text-sm${italianSegmented || segmentLabels ? " table-fixed break-words" : ""}`}><thead><tr><th scope="col">{copy.range}</th><th scope="col">{copy.part}</th><th scope="col">{copy.action}</th></tr></thead><tbody>{sheet.segments.map(segment => <tr key={segment.start} className="border-t"><td className="py-2">{segment.start}–{segment.end}</td><td>{segmentLabels?.[segment.name] ?? (italianSegmented ? italianOwlTask.segments.find(part => part.start === segment.start && part.end === segment.end && part.closed === segment.closed)?.itName : frenchParts[segment.name])}</td><td>{segment.closed ? "C" : "O"}</td></tr>)}</tbody></table></details>}
  </article>;
}

const frenchHundredSheets: Worksheet[] = [
  ["elephant", "Éléphant"],
  ["montgolfiere", "Montgolfière"],
  ["hippocampe", "Hippocampe"],
].map(([slug, title]) => ({
  id: `fr-${slug}-100`,
  title,
  count: 100,
  segments: [],
  exports: ["A4", "Letter"].flatMap(paper => ["Puzzle", "Solution"].map(kind => {
    const size = paper === "A4" ? "a4" : "lettre-us";
    const base = `/exact-hundred/v1/fr/${slug}-100-${size}-${kind === "Puzzle" ? "fiche" : "corrige"}`;
    return { paper, kind, pdf: `${base}.pdf`, preview: `${base}.png` };
  })),
}));

function FrenchHundredDownloads() {
  return <div lang="fr" className="mx-auto max-w-6xl px-4 sm:px-6">
    <HundredDotPack language="fr" />
    <p className="mt-5 max-w-3xl leading-7">Pour une seule fiche, choisissez votre dessin et le format du papier ci-dessous. Imprimez à taille réelle (100 %). Le repère doit mesurer 50 mm.</p>
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-3">
      {frenchHundredSheets.map(sheet =>
        <WorksheetCard key={sheet.id} sheet={sheet} language="fr"
          instructions="Reliez les points de 1 à 100 dans l’ordre, puis le point 100 au point 1. Certains traits sont déjà dessinés." />
      )}
    </div>
  </div>;
}

export default function LocalizedWorksheetCards({ locale }: { locale: string }) {
  const language = localizedLocale(locale);
  if (!language) return null;
  const copy = localizedCopy[language];
  const sheets = worksheets.filter(sheet => sheet.locale === language);
  const italianSegmented = (sheet: typeof worksheets[number]) => language === "it" && sheet.id === "tufted-owl-study-207";
  return <>
  {language === "fr" && <FrenchHundredDownloads />}
  <section lang={language} aria-labelledby="localized-worksheets" data-localized-collection className="mx-auto max-w-6xl px-6 py-10">
    <h2 id="localized-worksheets" className="text-3xl font-bold">{copy.collectionHeading}</h2>
    <p className="mt-4 max-w-4xl leading-7 text-slate-700">{copy.collectionIntro}</p>
    {language === "it" && <nav aria-label="Scegli la sequenza" className="mt-5 flex flex-wrap gap-3">
      <Link prefetch={false} href="/it/connect-the-dots-1-to-20/" className="rounded-lg border border-brand-blue px-4 py-3 font-semibold text-brand-blue">Da 1 a 20: due schede</Link>
      <Link prefetch={false} href="/it/connect-the-dots-1-to-100/" className="rounded-lg border border-brand-blue px-4 py-3 font-semibold text-brand-blue">Da 1 a 100: sei schede</Link>
      <Link prefetch={false} href="/it/connect-the-dots-for-adults/" className="rounded-lg border border-brand-blue px-4 py-3 font-semibold text-brand-blue">Per adulti: gufo da 207 punti</Link>
    </nav>}
    {language === "es" && <nav aria-label="Elegir la secuencia" className="mt-5 flex flex-wrap gap-3">
      <Link prefetch={false} href="/es/connect-the-dots-1-to-100/" className="rounded-lg border border-brand-blue px-4 py-3 font-semibold text-brand-blue">Del 1 al 100: seis fichas con solución</Link>
      <Link prefetch={false} href="/es/connect-the-dots-for-adults/" className="rounded-lg border border-brand-blue px-4 py-3 font-semibold text-brand-blue">Para adultos: búho de 207 puntos con solución</Link>
    </nav>}
    <div className="mt-7 grid items-start gap-6 lg:grid-cols-2">{sheets.filter(sheet => !italianSegmented(sheet)).map(sheet => <WorksheetCard key={sheet.id} sheet={sheet} language={language} />)}</div>
    {language === "it" && <section aria-labelledby="italian-segmented" className="mt-10 border-t border-slate-200 pt-8">
      <h3 id="italian-segmented" className="text-2xl font-bold">Gufo in 10 segmenti — 207 punti</h3>
      <p className="mt-3 max-w-4xl leading-7 text-slate-700">Una scheda separata dalle tre figure da 100 punti qui sopra: 207 punti in 10 intervalli, 6 chiusi (C) e 4 aperti (O). Scheda e soluzione corrispondente sono disponibili in A4 e Letter USA. Non collegare 207 a 1 e non unire intervalli.</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">{sheets.filter(italianSegmented).map(sheet => <WorksheetCard key={sheet.id} sheet={sheet} language={language} />)}</div>
    </section>}
    <p className="mt-6 leading-7 text-slate-700">{copy.print}</p>
    <p className="mt-3 text-sm text-slate-600">{copy.license} <a href={`/${language}/terms/`} className="underline">{copy.terms}</a></p>
    <p className="mt-3 text-sm text-slate-600">{copy.limitation}</p>
  </section>
  </>;
}
