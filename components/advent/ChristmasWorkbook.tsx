"use client";

import Image from "next/image";
import { sendGAEvent } from "@next/third-parties/google";
import { Printer } from "lucide-react";
import sheets from "@/public/seasonal-printables/christmas-workbook/workbook.json";
import type { AdventLocale } from "@/lib/advent/calendar";

const papers = ["A4", "Letter"] as const;
const printNames = { A4: "A4", Letter: "US Letter" };
const copy = {
  en: {
    heading: "Christmas dot-to-dot printable pack",
    intro: "Print four Christmas puzzles and their matching answers in one PDF. Start with a reindeer, work up to 100 dots, or choose the detailed Nutcracker for adults and confident puzzlers.",
    order: "Print pages 1–4 for the puzzles and keep pages 5–8 for checking. Choose Actual size (100%).",
    individual: "Each individual PDF has the puzzle on page 1 and the answer on page 2.",
    print: "Download pack",
    preview: "View full-size puzzle",
    answer: "Show the finished picture",
    close: "Follow the numbers in order and join the last dot to 1.",
    segmented: "Follow the printed ranges. Close C ranges, stop at the end of O ranges, and lift your pencil between ranges.",
    descriptions: {
      reindeer: "Trace the antlers, ears and muzzle, then color in the nose.",
      snowman: "Connect the top hat and the snowy outline, then decorate the scarf.",
      "gingerbread-house": "Connect exactly 1–100 around the icing roof, chimney and snowbank.",
      nutcracker: "Join separate numbered ranges to reveal the hat, mustache, belt and boots.",
    },
  },
  es: {
    heading: "Cuaderno PDF para unir puntos de Navidad",
    intro: "Imprime cuatro dibujos navideños con sus soluciones. Empieza con el reno, sigue hasta el 100 con la casa de jengibre o elige el cascanueces por tramos si buscas un reto más detallado.",
    order: "Imprime las páginas 1–4 para jugar y reserva las páginas 5–8 para comprobar los dibujos. Elige tamaño real (100 %).",
    individual: "Cada PDF individual trae el dibujo en la primera página y la solución en la segunda.",
    print: "Descargar cuaderno",
    preview: "Ver la ficha a tamaño completo",
    answer: "Ver el dibujo terminado",
    close: "Une los números en orden y vuelve al 1 para cerrar la figura.",
    segmented: "Sigue los tramos impresos. Cierra los marcados con C, detente al final de los marcados con O y levanta el lápiz entre tramos.",
    descriptions: {
      reindeer: "Dibuja las astas, las orejas y el hocico. Después colorea la nariz.",
      snowman: "Completa el sombrero y la silueta. Luego decora la bufanda.",
      "gingerbread-house": "Une exactamente del 1 al 100 para descubrir el tejado, la chimenea y la nieve.",
      nutcracker: "Une los puntos por tramos para dibujar el sombrero, el bigote, el cinturón y las botas.",
    },
  },
};

export const christmasWorkbookAnchor = "christmas-pdf-pack";

export default function ChristmasWorkbook({lang}: {lang: AdventLocale}) {
  const c = copy[lang];
  const base = "/seasonal-printables/christmas-workbook/" + lang;
  const paperName = (paper: "A4" | "Letter") => lang === "es" && paper === "Letter" ? "Carta (EE. UU.)" : printNames[paper];

  function track(worksheet: string, paper: string) {
    sendGAEvent("event", "christmas_worksheet_download", { language: lang, worksheet, paper_size: paper });
  }

  return <section id={christmasWorkbookAnchor} className="scroll-mt-20 overflow-hidden rounded-3xl border border-amber-200 bg-[#fff9eb] text-emerald-950" aria-labelledby="christmas-workbook-title">
    <div className="grid gap-5 border-b border-amber-200 bg-[#123b37] px-5 py-6 text-[#fff8e7] md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-8">
      <div>
        <h2 id="christmas-workbook-title" className="font-serif text-3xl font-bold md:text-4xl">{c.heading}</h2>
        <p className="mt-3 max-w-[64ch] leading-6 text-[#fff8e7]">{c.intro}</p>
        <p className="mt-2 max-w-[65ch] text-sm leading-6 text-amber-100">{c.order}</p>
      </div>
      <div className="flex flex-wrap gap-2 md:flex-col">
        {papers.map(paper => <a key={paper} className="winter-primary gap-2" data-holiday-pack href={base+`/workbook-${paper}.pdf`} download onClick={()=>track("workbook",paper)}>
          <Printer size={17} aria-hidden="true"/>{c.print} · {paperName(paper)}
        </a>)}
      </div>
    </div>
    <div className="p-4 sm:p-6">
      <p className="mb-4 text-sm leading-6">{c.individual}</p>
      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sheets.map(sheet => {
          const source = base + "/" + sheet.id;
          const name = sheet.name[lang];
          const description = c.descriptions[sheet.id as keyof typeof c.descriptions];
          return <article id={"christmas-"+sheet.id} key={sheet.id} data-holiday-sheet={sheet.id} className="scroll-mt-20 overflow-hidden rounded-xl border border-amber-200 bg-white">
            <a className="block border-b border-amber-100 bg-[#f7efd9] p-3" href={source+"-puzzle.webp"}>
              <Image className="mx-auto max-h-52 w-auto bg-white shadow-sm" src={source+"-puzzle.webp"} width={685} height={969} unoptimized alt={`${c.preview} · ${name}`}/>
            </a>
            <div className="p-4">
              <h3 className="font-serif text-xl font-bold leading-tight">{name}</h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-[#78513e]">{sheet.count} {lang==="es"?"puntos":"dots"}{sheet.segments>1?` · ${sheet.segments} ${lang==="es"?"tramos":"ranges"}`:""}</p>
              <p className="my-3 text-sm leading-5">{description}</p>
              <div className="flex flex-wrap gap-2">
                {papers.map(paper => <a key={paper} href={source+`-${paper}.pdf`} download onClick={()=>track(sheet.id,paper)}
                  aria-label={`${name} PDF · ${paperName(paper)}`}
                  className="inline-flex min-h-11 items-center rounded-md border border-emerald-800/25 px-3 py-2 text-sm font-bold underline hover:bg-emerald-50">{paperName(paper)} PDF</a>)}
              </div>
              <details className="mt-3 border-t border-amber-100 pt-2">
                <summary className="cursor-pointer py-2 text-sm font-semibold underline">{c.answer}</summary>
                <Image className="mt-2 h-auto w-full border border-amber-100" src={source+"-answer.webp"} width={685} height={969} unoptimized alt={`${c.answer} · ${name}`}/>
                <p className="mt-2 text-xs leading-5">{sheet.segments>1?c.segmented:c.close}</p>
              </details>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
