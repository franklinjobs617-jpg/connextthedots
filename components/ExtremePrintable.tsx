import { useEffect, useSyncExternalStore } from "react";
import ResourceShare from "@/components/ResourceShare";
import Image from "next/image";

const stem = "/original-challenges/moon-moth-300/moon-moth-300";

export default function ExtremePrintable() {
  return (
    <section id="moon-moth-300" aria-labelledby="moon-moth-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-6 max-md:target:[&_img]:max-w-32">
      <div className="grid overflow-hidden rounded-3xl border border-teal-900/15 bg-white md:grid-cols-[2fr_3fr]">
        <a
          href={`${stem}-A4-preview.webp`}
          className="group flex flex-col items-center justify-center gap-4 bg-teal-50 p-6 text-sm font-semibold text-teal-900 underline underline-offset-4 focus-visible:outline-2 focus-visible:-outline-offset-4"
        >
          <Image
            src={`${stem}-A4-preview.webp`}
            width={1072}
            height={1516}
            alt="Moon Moth puzzle with 300 numbered dots and a range guide at the foot of the sheet"
            unoptimized
            className="h-auto w-full max-w-60 rounded-sm shadow-md transition-shadow group-hover:shadow-lg"
          />
          Enlarge the A4 puzzle preview
        </a>
        <div className="self-center p-5 sm:p-8 lg:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-800">Nature series · Adult challenge</p>
          <h2 id="moon-moth-title" className="scroll-mt-24 mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Moon Moth · 300 dots
          </h2>
          <p className="mt-3 max-w-prose text-base leading-7 text-slate-700">
            Trace two pairs of patterned wings and long, curved tails in 19 separate ranges. Each ring marks a starting dot.
            Use the guide at the bottom of the sheet to see when to lift your pencil.
          </p>
          <p className="mt-3 max-w-prose text-sm leading-6 text-slate-700">
            <strong>C means close.</strong> Join 18 back to 1. <strong>O means leave open.</strong> Draw from 19 to 25,
            then lift your pencil before starting at 26. Never join two ranges.
          </p>
          <Downloads />
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Free, one page per PDF. Choose your paper size and print at 100% in portrait orientation for 9-point numbers.
          </p>
        </div>
      </div>
    </section>
  );
}

type Copy = { detail: string; puzzle: string; answer: string };

const translations: Record<string, Copy> = {
  es: { detail: "300 puntos en 19 tramos. Los PDF están en inglés.", puzzle: "Ficha PDF", answer: "Solución PDF" },
  de: { detail: "300 Punkte in 19 Abschnitten. Die PDFs sind auf Englisch.", puzzle: "Aufgabe (PDF)", answer: "Lösung (PDF)" },
  it: { detail: "300 punti in 19 tratti. I PDF sono in inglese.", puzzle: "Scheda PDF", answer: "Soluzione PDF" },
  fr: { detail: "300 points en 19 séries. Les PDF sont en anglais.", puzzle: "Fiche PDF", answer: "Corrigé PDF" },
  pt: { detail: "300 pontos em 19 trechos. Os PDFs estão em inglês.", puzzle: "Atividade PDF", answer: "Solução PDF" },
  nl: { detail: "300 punten in 19 delen. De pdf’s zijn in het Engels.", puzzle: "Werkblad (pdf)", answer: "Oplossing (pdf)" },
};

function Downloads({ copy }: { copy?: Copy }) {
  const puzzle = copy?.puzzle ?? "Puzzle PDF";
  const answer = copy?.answer ?? "Answer PDF";
  return (
    <ul className="mt-5 space-y-3" aria-label={copy ? undefined : "Free Moon Moth downloads"}>
      {(["A4", "Letter"] as const).map((paper) => {
        const label = paper === "A4" ? paper : "US Letter";
        return (
          <li key={paper} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="w-full font-bold text-slate-900 sm:w-20">{label}</span>
            <a
              href={`${stem}-${paper}-Puzzle.pdf`}
              download
              aria-label={copy ? `Moon Moth · ${label} · ${puzzle}` : `Puzzle PDF for Moon Moth, ${label}`}
              className="inline-flex min-h-11 items-center rounded-lg bg-teal-800 px-3 font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {puzzle}
            </a>
            <a
              href={`${stem}-${paper}-Answer.pdf`}
              download
              aria-label={copy ? `Moon Moth · ${label} · ${answer}` : `Answer PDF for Moon Moth, ${label}`}
              className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 font-semibold text-slate-800 underline underline-offset-2 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {answer}
            </a>
            {!copy && <ResourceShare surface="moth" paper={paper} />}
          </li>
        );
      })}
    </ul>
  );
}

// Fragments survive the locale redirect but are invisible to middleware.
function readAnchor() {
  const hash = window.location.hash;
  return hash === "#moon-moth-title" || hash === "#moon-moth-300" ? hash : "";
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function LocalizedMoonMoth({ locale }: { locale: string }) {
  const anchor = useSyncExternalStore(subscribe, readAnchor, () => "");
  const copy = translations[locale];

  useEffect(() => {
    if (!anchor || !copy) return;
    const frame = requestAnimationFrame(() => {
      if (readAnchor() !== anchor) return;
      const title = document.getElementById("moon-moth-title");
      title?.focus({ preventScroll: true });
      title?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [anchor, copy]);

  if (!anchor || !copy) return null;
  return (
    <section id="moon-moth-300" aria-labelledby="moon-moth-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-8 sm:px-6">
      <div className="rounded-3xl border border-teal-900/15 bg-white p-4 sm:p-8">
        <h2 id="moon-moth-title" tabIndex={-1} lang="en" className="w-fit scroll-mt-24 rounded-sm outline-offset-4 focus-visible:outline-teal-700 text-2xl font-extrabold text-slate-900">
          Moon Moth
        </h2>
        <p className="mt-2 text-slate-700">{copy.detail}</p>
        <Downloads copy={copy} />
      </div>
    </section>
  );
}
