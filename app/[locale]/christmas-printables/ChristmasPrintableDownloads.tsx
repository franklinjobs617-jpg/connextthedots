import ChristmasKeepsakes from "@/components/advent/ChristmasKeepsakes";
import ChristmasWorkbook, { christmasWorkbookAnchor } from "@/components/advent/ChristmasWorkbook";
import ChristmasSleighSheet from "@/components/ChristmasSleighSheet";
import "@/components/advent/winter.css";
import Download from "@/components/advent/Download";
import { calendarUrl } from "@/lib/advent/calendar";
import RelayLink from "@/components/advent/RelayLink";
import Image from "next/image";
import Link from "next/link";
import ChristmasSegmentedEntry, { getChristmasSegmentedSheet } from "./ChristmasSegmentedEntry";

const copy = {
  "en": {
    "h1": "Free Christmas Connect the Dots Printables",
    "intro": "Original Christmas dot-to-dot puzzles with matching answers. Choose a design and the PDF that matches your paper.",
    "download": "Download",
    "puzzle": "Puzzle",
    "answer": "Solution",
    "count": "Numbered dots",
    "paper": "Paper",
    "print": "Print at Actual size / 100%. Check the 50 mm line with a ruler. Connect the numbers in order, then join the last number back to 1.",
    "note": "The ornament’s central decoration is already drawn; connect only its numbered outline. Each answer uses the same point and number positions as its puzzle. PDFs are in English and include a website credit.",
    "qa": "What is included?",
    "qb": "How difficult are these puzzles?",
    "ab": "The tree and presents puzzle has 40 numbered dots at 11 pt. The ornament has 150 numbered dots at 9.2 pt and is intended for adults who prefer a denser outline. Difficulty and completion time have not been independently rated.",
    "qc": "Are these free downloads?",
    "ac": "Yes. Download without an account for personal and classroom use. Each file includes a website credit.",
    "title": "Free Christmas Connect-the-Dots Printables",
    "label": "Christmas printable PDFs",
    "library": "Browse all printables",
    "adults": "Dot-to-dot printables for adults",
    "legacy": "Download tree A4 pack — puzzle + answer",
    "openPreview": "Open full-size puzzle preview"
  },
  "es": {
    "h1": "Dibujos de Unir Puntos de Navidad para Imprimir",
    "intro": "Puzzles navideños originales con sus soluciones correspondientes. Elige un diseño y el PDF del tamaño de tu papel.",
    "download": "Descargar",
    "puzzle": "Puzzle",
    "answer": "Solución",
    "count": "Puntos numerados",
    "paper": "Papel",
    "print": "Imprime a tamaño real / 100 %. Comprueba la línea de 50 mm con una regla. Une los números en orden y el último con el 1.",
    "note": "La decoración central del adorno ya está dibujada; une solo su contorno numerado. Cada solución usa las mismas posiciones de puntos y números que su puzzle. El árbol de 40 puntos se descarga en español y el adorno de 150 puntos en inglés.",
    "qa": "¿Qué se incluye?",
    "qb": "¿Qué dificultad tienen estos puzzles?",
    "ab": "El árbol y los regalos tienen 40 puntos numerados a 11 pt. El adorno tiene 150 puntos a 9,2 pt y está pensado para adultos que prefieren un contorno más denso. La dificultad y el tiempo no se han evaluado de forma independiente.",
    "qc": "¿Las descargas son gratuitas?",
    "ac": "Sí. Puedes descargar sin cuenta para uso personal y escolar. Cada archivo incluye el crédito del sitio.",
    "title": "Dibujos de Unir Puntos de Navidad Gratis para Imprimir",
    "label": "PDF navideños para imprimir",
    "library": "Ver todos los imprimibles",
    "adults": "Puzzles para adultos",
    "legacy": "Descargar paquete A4 del árbol — puzzle y solución",
    "openPreview": "Abrir la vista previa del puzzle a tamaño completo"
  },
  "it": {
    "h1": "Unisci i Puntini di Natale da Stampare Gratis",
    "intro": "Puzzle natalizi originali con le rispettive soluzioni. Scegli un disegno e il PDF adatto alla tua carta.",
    "download": "Scarica",
    "puzzle": "Puzzle",
    "answer": "Soluzione",
    "count": "Puntini numerati",
    "paper": "Carta",
    "print": "Stampa a dimensioni reali / 100%. Controlla la linea di 50 mm con un righello. Unisci i numeri in ordine e poi l’ultimo al numero 1.",
    "note": "La decorazione centrale è già disegnata; unisci solo il suo contorno numerato. Ogni soluzione usa le stesse posizioni di puntini e numeri del puzzle. I PDF sono in inglese e includono il credito del sito.",
    "qa": "Cosa è incluso?",
    "qb": "Quanto sono difficili questi puzzle?",
    "ab": "L’albero e i regali hanno 40 puntini numerati a 11 pt. La decorazione ha 150 puntini a 9,2 pt ed è pensata per adulti che preferiscono un contorno più denso. Difficoltà e durata non sono state valutate indipendentemente.",
    "qc": "I download sono gratuiti?",
    "ac": "Sì. Scarica senza account per uso personale e scolastico. Ogni file include il credito del sito.",
    "title": "Unisci i Puntini di Natale da Stampare Gratis",
    "label": "PDF natalizi da stampare",
    "library": "Tutti i disegni da stampare",
    "adults": "Puzzle per adulti",
    "legacy": "Scarica il pacchetto A4 dell’albero — puzzle e soluzione",
    "openPreview": "Apri l’anteprima del puzzle a dimensioni complete"
  }
};
const items = [
  {
    "slug": "christmas-tree-40",
    "count": 40,
    "font": "11 pt",
    "name": {
      "en": "Christmas Tree & Presents",
      "es": "Árbol de Navidad y regalos",
      "it": "Albero di Natale e regali"
    }
  },
  {
    "slug": "christmas-ornament-150",
    "count": 150,
    "font": "9.2 pt",
    "name": {
      "en": "Fluted Christmas Ornament",
      "es": "Adorno navideño estriado",
      "it": "Decorazione natalizia scanalata"
    }
  }
];

type FaqItem = { q: string; a: string };
const approvedFaqs = {
  "en": [
    {
      "q": "What is included in this Christmas PDF collection?",
      "a": "This page offers separate PDF downloads for two original designs: a 40-point Christmas tree and presents puzzle and a 150-point ornament. Each has matching Puzzle and Solution PDFs in native A4 and US Letter sizes."
    },
    {
      "q": "How do I download the puzzle and answer?",
      "a": "Choose a labeled Puzzle or Solution link for A4 or US Letter, then open the PDF and inspect the print preview. The legacy /ChristmasDottoDot.pdf contains only the two-page A4 P1 tree puzzle (40 points) and its matching answer."
    },
    {
      "q": "Are the downloads free, and do they include a website credit?",
      "a": "The static PDFs are free to download without an account for personal and classroom use. They include a website credit in the footer."
    },
    {
      "q": "What ages and difficulty levels are these puzzles suitable for?",
      "a": "Digital checks confirm 40 and 150 numbered dots. Age suitability, difficulty and completion time have not been independently rated. Physical printing and independent full playtesting have not been performed."
    }
  ],
  "es": [
    {
      "q": "¿Qué incluye esta colección de PDF navideños?",
      "a": "Esta página ofrece descargas PDF independientes de dos diseños originales: un árbol de Navidad y regalos de 40 puntos y un adorno de 150 puntos. Cada diseño tiene PDF de actividad y solución correspondientes en tamaños nativos A4 y carta (US Letter)."
    },
    {
      "q": "¿Cómo descargo el puzzle y su solución?",
      "a": "Elige un enlace de Puzzle o Solución para A4 o US Letter, abre el PDF y revisa la vista previa de impresión. El paquete A4 en español reúne el árbol de 40 puntos y su solución en dos páginas."
    },
    {
      "q": "¿Las descargas son gratuitas e incluyen el crédito del sitio?",
      "a": "Los PDF estáticos se descargan gratis y sin cuenta para uso personal y escolar. Incluyen el crédito del sitio en el pie de página."
    },
    {
      "q": "¿Para qué edades y niveles de dificultad son estos puzzles?",
      "a": "Las comprobaciones digitales confirman 40 y 150 puntos numerados. No se han evaluado de forma independiente la edad recomendada, la dificultad ni el tiempo de realización. No se han realizado pruebas de impresión física ni una resolución completa por una persona independiente."
    }
  ],
  "it": [
    {
      "q": "Cosa include questa raccolta di PDF natalizi?",
      "a": "Questa pagina offre PDF separati per due disegni originali: un albero di Natale con regali da 40 punti e una decorazione da 150 punti. Ogni disegno ha PDF puzzle e soluzione corrispondenti nei formati nativi A4 e US Letter."
    },
    {
      "q": "Come scarico il puzzle e la soluzione?",
      "a": "Scegli un collegamento Puzzle o Soluzione per A4 o US Letter, apri il PDF e controlla l’anteprima di stampa. Il file precedente /ChristmasDottoDot.pdf contiene soltanto due pagine A4 del P1: l’albero da 40 punti e la soluzione corrispondente."
    },
    {
      "q": "I download sono gratuiti e includono il credito del sito?",
      "a": "I PDF statici si scaricano gratuitamente senza account per uso personale e scolastico. Includono il credito del sito nel piè di pagina."
    },
    {
      "q": "A quali età e livelli di difficoltà sono adatti questi puzzle?",
      "a": "I controlli digitali confermano 40 e 150 punti numerati. Età consigliata, difficoltà e tempo di completamento non sono stati valutati indipendentemente. Non sono state effettuate prove di stampa fisica né una risoluzione completa da parte di una persona indipendente."
    }
  ]
};

// B approval applies only to the three named locales. Preserve A's existing
// English-copy fallback FAQ for all other locale routes.
export function getChristmasFaqs(locale: string): FaqItem[] {
    const segmented = locale === "en" ? getChristmasSegmentedSheet() : undefined;
    if (locale === "es") return approvedFaqs.es.map((faq, index) => index === 0
        ? { ...faq, a: "El cuaderno reúne el reno, el muñeco de nieve, la casa de jengibre con 100 puntos y el cascanueces por tramos. Está en español, en A4 y Carta, con cuatro dibujos y sus cuatro soluciones. También puedes descargar cada ficha por separado." }
        : faq);
    if (segmented?.task?.type === "segmented") return approvedFaqs.en.map((faq, index) => {
        if (index === 0) return { ...faq, a: "The Christmas workbook contains a reindeer, snowman, exact 100-dot gingerbread house and segmented Nutcracker. The first four pages are puzzles and the final four are matching answers. Download the workbook or an individual puzzle in A4 or US Letter." };
        if (index === 3) return { ...faq, a: `The original tree and ornament have 40 and 150 dots. ${segmented.title} has ${segmented.count} dots in separate numbered ranges: close only C ranges, stop at the end of O ranges, and lift your pen between ranges. Age suitability, difficulty and completion time are not independently rated; physical printing and independent full solving remain NOT TESTED.` };
        return faq;
    });
    if (locale === "en" || locale === "es" || locale === "it") return approvedFaqs[locale];
    const c = copy.en;
    const included = items.map(i => `${i.name.en} (${i.count})`).join("; ");
    return [{ q: c.qa, a: `${included}. A4 / US Letter. ${c.note}` }, { q: c.qb, a: c.ab }, { q: c.qc, a: c.ac }];
}

export default function ChristmasPrintableDownloads({ locale }: { locale: string }) {
    const lang = locale === "es" || locale === "it" ? locale : "en";
    const c = copy[lang];
    const prefix = locale === "en" ? "" : `/${locale}`;
    const workshop = locale === "en" || locale === "es";
    const faqs = getChristmasFaqs(locale);
    const segmented = locale === "en" ? getChristmasSegmentedSheet() : undefined;
    return <main className="bg-slate-50 py-10 text-slate-800">
        <div className="mx-auto max-w-6xl space-y-8 px-5">
            <section className={workshop ? "overflow-hidden rounded-3xl bg-[#123b37] text-[#fff9e6] shadow-sm" : "rounded-3xl bg-white shadow-sm"}>
              <div className={workshop ? "christmas-shelf-hero grid gap-5 px-5 pb-6 sm:px-8 sm:pb-8 md:grid-cols-[1fr_165px]" : "p-7"}>
                <div>
                <p className={workshop ? "mb-3 text-sm font-bold text-amber-200" : "mb-3 text-sm font-bold text-brand-blue"}>{c.label}</p>
                <h1 className="text-3xl font-extrabold md:text-5xl">{c.h1}</h1>
                <p className="mt-5 text-lg leading-8">{c.intro}</p>
                {workshop && <div className="mt-5 flex flex-wrap gap-3">
                    <a href={`#${christmasWorkbookAnchor}`} className="winter-primary">{locale === "es" ? "Ver el cuaderno PDF" : "Get the Christmas PDF pack"} ↓</a>
                    <RelayLink lang={locale} source="collection" className="inline-flex min-h-11 items-center rounded-md border border-amber-200 px-3 font-bold text-amber-100 underline underline-offset-4 hover:bg-[#215649]"/>
                    <a href="#advent-postcard" className="inline-flex min-h-11 items-center px-2 font-bold underline underline-offset-4">{locale === "es" ? "Hacer una postal" : "Make a postcard"} →</a>
                </div>}
                </div>
                {workshop && <a className="hidden self-center rounded-lg bg-white p-2 shadow-xl md:block" href={`/advent-printables/tree-${locale}-A4-puzzle.png`} aria-label={locale === "es" ? "Abrir vista previa" : "Open full Advent print preview"}>
                    <Image src={`/advent-printables/tree-${locale}-A4-puzzle.png`} alt={locale === "es" ? "Vista del árbol de Adviento para imprimir" : "Printable Advent tree with twenty-four small dot-to-dot ornaments"} width={774} height={1095} unoptimized/>
                </a>}
              </div>
              <nav aria-label={c.label} className={workshop ? "christmas-shelf-samples" : "flex flex-wrap gap-4 px-7 pb-7"}>
                  {items.map(item => <a className="font-semibold underline underline-offset-4" key={item.slug} href={`#${item.slug}`}>{item.name[lang]} · {item.count}</a>)}
                  {locale === "en" && <a className="font-semibold underline underline-offset-4" href="#christmas-sleigh-100">Gift sleigh · 1–100</a>}
                  {segmented && <a className="font-semibold underline underline-offset-4" href={`#${segmented.id}`}>{segmented.title} · {segmented.count}</a>}
                  {locale === "en" && <Link prefetch={false} className="font-semibold underline underline-offset-4" href="/connect-the-dots-for-adults/#alpine-clock-tower">Alpine Clock Tower · 248</Link>}
                  {workshop && <a className="font-semibold underline underline-offset-4" href="#decorate-tree">{locale === "es" ? "Pasar el árbol" : "Pass the tree"}</a>}
                  {!workshop && <a href="/ChristmasDottoDot.pdf" download className="text-sm font-semibold text-brand-blue underline">{c.legacy}</a>}
              </nav>
            </section>
            {workshop && <ChristmasWorkbook lang={locale === "es" ? "es" : "en"}/>}
            {(locale === "en" || locale === "es") && <section className="winter-collection">
                <div className="winter-collection-top winter-scene"><div>
                    <small className="winter-date">{locale === "es" ? "1–24 DE DICIEMBRE" : "DECEMBER 1–24"}</small>
                    <h2>{locale === "es" ? "Calendario de Adviento de unir puntos" : "Christmas Dot-to-Dot Advent Calendar"}</h2>
                    <p>{locale === "es" ? "Abre una puerta, une sus puntos y cuelga el adorno en tu árbol." : "Open a door, join its dots and hang the ornament on your tree."}</p>
                    <a className="winter-primary" href={calendarUrl(locale) + "?from=collection"}>{locale === "es" ? "Jugar al reto del día" : "Play the daily puzzle"} →</a>
                </div></div>
                <div className="winter-paper-shelf"><figure><a href={`/advent-printables/tree-${locale}-A4-puzzle.png`}><Image src={`/advent-printables/tree-${locale}-A4-puzzle.png`} alt={locale === "es" ? "Vista del árbol con 24 grupos de puntos" : "Full-page tree with 24 numbered ornament puzzles"} width={774} height={1095} unoptimized/></a></figure><div>
                    <h3>{locale === "es" ? "Una hoja para el árbol, cuatro para compartir" : "One tree poster, four pages to share"}</h3>
                    <p>{locale === "es" ? "Imprime la primera página para la pared. Las cuatro siguientes tienen seis adornos ampliados cada una. El solucionario sigue el mismo orden." : "Print page 1 for the wall. The next four sheets each have six larger ornaments to pass around. The answer pack follows the same order."}</p>
                    <div className="winter-pack-links">{(["A4","Letter"] as const).map(paper=><div key={paper}><Download lang={locale} paper={paper} source="collection"/><Download lang={locale} paper={paper} source="collection" answer/></div>)}</div>
                    {locale === "en" && <Link prefetch={false} className="underline" href="/printables/snowflake-60/">Try the 60-dot snowflake →</Link>}
                </div></div>
            </section>}
            {workshop && <ChristmasKeepsakes lang={locale === "es" ? "es" : "en"}/>}
            {locale === "en" && <ChristmasSleighSheet />}
            {items.map(item => {
                const base = locale === "es" && item.slug === "christmas-tree-40" ? "/advent-printables/christmas-tree-40-es" : `/printables/${item.slug}/v1/${item.slug}`;
                return <article id={item.slug} key={item.slug} className="grid scroll-mt-16 gap-7 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2">
                    <div>
                        <h2 className="text-2xl font-bold">{item.name[lang]}</h2>
                        <a href={`${base}-A4-Puzzle.png`} target="_blank" rel="noreferrer" aria-label={`${c.openPreview}: ${item.name[lang]}`}>
                            <Image src={`${base}-A4-Puzzle.png`} alt={`${item.name[lang]} — ${item.count} numbered dots`} width={893} height={1263} unoptimized className="mt-4 h-auto w-full border border-slate-200" />
                        </a>
                    </div>
                    <div className="space-y-5">
                        <p className="font-semibold">{c.count}: 1–{item.count} · {item.font}</p>
                        <p className="leading-7">{c.print}</p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {["A4", "Letter"].map(paper => <div key={paper} className="rounded-xl border border-slate-200 p-4">
                                <h3 className="font-bold">{paper === "Letter" ? "US Letter · 8.5 × 11 in" : "A4 · 210 × 297 mm"}</h3>
                                <a className="mt-4 block rounded-lg bg-brand-blue p-3 text-center font-semibold text-white" download href={`${base}-${paper}-Puzzle.pdf`}>{c.download} {c.puzzle} PDF</a>
                                <a className="mt-3 block rounded-lg border border-brand-blue p-3 text-center font-semibold text-brand-blue" download href={`${base}-${paper}-Solution.pdf`}>{c.download} {c.answer} PDF</a>
                            </div>)}
                        </div>
                        <details className="rounded-xl border border-slate-200 p-4">
                            <summary className="cursor-pointer font-semibold">{c.answer}</summary>
                            <Image src={`${base}-A4-Solution.png`} alt={`${item.name[lang]} — matching solution`} width={893} height={1263} unoptimized className="mt-4 h-auto w-full" />
                        </details>
                    </div>
                </article>;
            })}
            {locale === "en" && <ChristmasSegmentedEntry />}
            {locale === "en" && <aside aria-labelledby="friend-countdown-title" className="flex flex-col items-start gap-4 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 id="friend-countdown-title" className="text-xl font-bold text-emerald-950">Make a holiday countdown with friends</h2>
                    <p className="mt-1 max-w-2xl text-sm leading-6 text-emerald-900">Share a free digital calendar and let friends tuck a note behind each door. Choose 7 days for a small group or 24 for Christmas.</p>
                </div>
                <a href="https://onedooraday.com/?utm_source=connectthedotsprintable&amp;utm_medium=referral&amp;utm_campaign=advent_2026&amp;utm_content=christmas_printables#create" className="shrink-0 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Make a friends calendar</a>
            </aside>}
            <section className="rounded-3xl bg-white p-7">
                <p className="leading-7">{c.note}</p>
                {workshop && <a href={locale === "es" ? "/advent-printables/christmas-tree-40-es-A4-pack.pdf" : "/ChristmasDottoDot.pdf"} download className="mt-3 inline-block text-sm font-semibold text-brand-blue underline">{c.legacy}</a>}
                <div className="mt-6 space-y-5">{faqs.map(f => <div key={f.q}><h2 className="text-lg font-bold">{f.q}</h2><p className="mt-2 leading-7">{f.a}</p></div>)}</div>
                <nav className="mt-7 flex flex-wrap gap-5 font-semibold text-brand-blue">
                    <Link className="underline" href={`${prefix}/printable-connect-the-dots/`}>{c.library}</Link>
                    <Link className="underline" href={`${prefix}/connect-the-dots-for-adults/`}>{c.adults}</Link>
                </nav>
            </section>
        </div>
    </main>;
}
