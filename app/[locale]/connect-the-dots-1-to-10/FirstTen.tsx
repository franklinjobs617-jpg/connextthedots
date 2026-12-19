import Image from "next/image";
import { useState } from "react";
import { Download, Maximize2 } from "lucide-react";

const sheets = [
    { id: "fish", en: "Fish", it: "Pesce" },
    { id: "crown", en: "Crown", it: "Corona" },
    { id: "boat", en: "Sailboat", it: "Barca a vela" },
    { id: "star", en: "Star", it: "Stella" },
    { id: "house", en: "House", it: "Casa" },
    { id: "heart", en: "Heart", it: "Cuore" },
] as const;

const texts = {
    en: {
        title: "Six pictures, ten dots each", paper: "Paper size", letter: "US Letter",
        help: "Point to 1 together. Say each number as you draw the next line. Finish by joining 10 back to 1.",
        print: "Print at actual size (100%). Each pack has six pages in the order shown below.",
        set: "All six worksheets", keys: "All six answers", puzzle: "Worksheet", answer: "Answer",
        preview: "Enlarge", reveal: "Preview answer", single: "Pick one picture",
    },
    it: {
        title: "Sei disegni da dieci puntini", paper: "Formato carta", letter: "Letter USA",
        help: "Cercate insieme il numero 1. Dite i numeri ad alta voce mentre unite i puntini. Per finire, collegate il 10 al punto 1.",
        print: "Stampa a dimensioni effettive (100%). Ogni raccolta contiene sei pagine nello stesso ordine dei disegni qui sotto.",
        set: "Tutte le schede", keys: "Tutte le soluzioni", puzzle: "Scheda", answer: "Soluzione",
        preview: "Ingrandisci", reveal: "Mostra la soluzione", single: "Scegli un disegno",
    },
};

export default function FirstTen({ language }: { language: keyof typeof texts }) {
    const [paper, setPaper] = useState("A4");
    const t = texts[language];
    const dir = "/first-ten/v1/" + language + "/";
    const label = paper === "A4" ? paper : t.letter;
    const solid = "flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-center font-semibold text-white hover:bg-blue-800";
    const outline = "flex min-h-12 items-center justify-center rounded-xl border border-blue-300 bg-white px-4 py-3 text-center font-semibold text-blue-800 hover:bg-blue-50";
    return (
        <section className="mb-14" aria-labelledby="first-ten">
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="max-w-xl">
                        <h2 id="first-ten" className="text-2xl font-bold text-slate-900">{t.title}</h2>
                        <p className="mt-2 leading-relaxed text-slate-700">{t.help}</p>
                    </div>
                    <fieldset>
                        <legend className="mb-1 text-sm font-semibold text-slate-700">{t.paper}</legend>
                        <div className="flex flex-wrap gap-2">
                            {["A4", "Letter"].map(size => (
                                <label key={size} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border bg-white px-3 ${paper === size ? "border-blue-600 text-blue-900" : "border-slate-300"}`}>
                                    <input type="radio" name="ten-paper" value={size} checked={paper === size} onChange={() => setPaper(size)} />
                                    {size === "A4" ? size : t.letter}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <a className={solid} href={dir + "pack-" + paper + "-Puzzle.pdf"} download><Download size={18} aria-hidden />{t.set} · {label} PDF</a>
                    <a className={outline} href={dir + "pack-" + paper + "-Solution.pdf"} download>{t.keys} · {label} PDF</a>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-700">{t.print}</p>
                <noscript><a className="underline" download href={dir + "pack-Letter-Puzzle.pdf"}>{t.set} · {t.letter}</a> · <a className="underline" download href={dir + "pack-Letter-Solution.pdf"}>{t.keys} · {t.letter}</a></noscript>
            </div>
            <h3 className="mb-4 mt-7 text-xl font-bold text-slate-900">{t.single}</h3>
            <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {sheets.map((sheet, i) => {
                    const name = sheet[language];
                    const base = dir + sheet.id + "-" + paper;
                    const preview = (solution: boolean) => {
                        const url = base + (solution ? "-Solution.png" : "-Puzzle.png");
                        const alt = [name, solution ? t.answer : t.puzzle, "1–10", label].join(" · ");
                        return <a href={url} target="_blank" rel="noopener" aria-label={t.preview + " · " + alt}
                            className="group mt-3 block rounded-xl border border-slate-200 bg-white text-blue-800 hover:border-blue-400">
                            <Image src={url} alt={alt} unoptimized width={paper === "A4" ? 893 : 918} height={paper === "A4" ? 1263 : 1188}
                                loading={!solution && i === 0 ? "eager" : "lazy"} className="mx-auto h-72 w-full object-contain" />
                            <span className="flex min-h-11 items-center justify-center gap-2 rounded-b-xl bg-slate-50 text-sm font-semibold group-hover:underline">
                                <Maximize2 size={15} aria-hidden />{t.preview} · {label}
                            </span>
                        </a>;
                    };
                    return <article key={sheet.id} data-ten={sheet.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <h4 className="text-xl font-bold text-slate-900">{name}</h4>
                        {preview(false)}
                        <div className="mt-4 grid gap-2">
                            <a href={base + "-Puzzle.pdf"} download aria-label={[t.puzzle, name, label, "PDF"].join(" · ")} className={solid}>{t.puzzle} · {label} PDF</a>
                            <a href={base + "-Solution.pdf"} download aria-label={[t.answer, name, label, "PDF"].join(" · ")} className={outline}>{t.answer} · {label} PDF</a>
                        </div>
                        <details className="mt-2"><summary className="cursor-pointer py-3 font-semibold text-slate-700">{t.reveal}</summary>{preview(true)}</details>
                    </article>;
                })}
            </div>
        </section>
    );
}
