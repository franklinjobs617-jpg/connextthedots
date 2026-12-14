import ResourceShare from "@/components/ResourceShare";
import Image from "next/image";

const stem = "/original-challenges/moon-moth-300/moon-moth-300";

export default function ExtremePrintable() {
  return (
    <section id="moon-moth-300" aria-labelledby="moon-moth-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-6">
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
          <h2 id="moon-moth-title" className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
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
          <ul className="mt-5 space-y-3" aria-label="Free Moon Moth downloads">
            {(["A4", "Letter"] as const).map((paper) => {
              const label = paper === "A4" ? paper : "US Letter";
              return (
                <li key={paper} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="w-full font-bold text-slate-900 sm:w-20">{label}</span>
                  <a
                    href={`${stem}-${paper}-Puzzle.pdf`}
                    download
                    aria-label={`Puzzle PDF for Moon Moth, ${label}`}
                    className="inline-flex min-h-11 items-center rounded-lg bg-teal-800 px-3 font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    Puzzle PDF
                  </a>
                  <a
                    href={`${stem}-${paper}-Answer.pdf`}
                    download
                    aria-label={`Answer PDF for Moon Moth, ${label}`}
                    className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-3 font-semibold text-slate-800 underline underline-offset-2 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    Answer PDF
                  </a>
                  <ResourceShare surface="moth" paper={paper} />
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Free, one page per PDF. Choose your paper size and print at 100% in portrait orientation for 9-point numbers.
          </p>
        </div>
      </div>
    </section>
  );
}
