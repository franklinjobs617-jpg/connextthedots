const copy = {
    en: {
        title: "Print all six pictures",
        text: "Print the student file at 100% on matching paper. For one activity per table, print a different page for each group. Keep the six answer pages separate, in the same order.",
        pages: "1 Elephant · 2 Hot-air balloon · 3 Seahorse · 4 Sea turtle · 5 Rocket · 6 Lighthouse",
        puzzle: "Student worksheets", solution: "Teacher answers", paper: "US Letter",
    },
    es: {
        title: "Seis fichas para el aula",
        text: "Imprime solo el cuaderno del alumnado al 100 %, en el formato elegido. Si trabajas por grupos, asigna una página distinta a cada mesa. Guarda las seis soluciones aparte, en el mismo orden.",
        pages: "1 Elefante · 2 Globo aerostático · 3 Caballito de mar · 4 Tortuga marina · 5 Cohete · 6 Faro",
        puzzle: "Fichas para el alumnado", solution: "Soluciones para docentes", paper: "Carta",
    },
    it: {
        title: "Sei schede per la classe",
        text: "Stampa solo le schede per gli alunni al 100% nel formato scelto. Per lavorare in gruppo, assegna una pagina diversa a ogni tavolo. Tieni da parte le sei soluzioni, nello stesso ordine.",
        pages: "1 Elefante · 2 Mongolfiera · 3 Cavalluccio marino · 4 Tartaruga marina · 5 Razzo · 6 Faro",
        puzzle: "Schede per gli alunni", solution: "Soluzioni per chi insegna", paper: "Letter USA",
    },
};

export default function ClassroomHundredPack({ language }: { language: keyof typeof copy }) {
    const t = copy[language];
    return <section data-class-pack={language} aria-labelledby="class-pack-title" className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 sm:p-6">
        <h2 id="class-pack-title" className="text-2xl font-bold text-slate-900">{t.title}</h2>
        <p className="mt-2 max-w-4xl leading-7 text-slate-800">{t.text}</p>
        <p className="mt-2 text-sm leading-6 text-slate-700">{t.pages}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
            {(["Puzzle", "Solution"] as const).map(kind => {
                const label = kind === "Puzzle" ? t.puzzle : t.solution;
                return <div key={kind} className="rounded-xl bg-white p-4">
                    <h3 className="mb-3 text-lg font-bold">{label}</h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                        {["A4", "Letter"].map(paper => {
                            const size = paper === "A4" ? paper : t.paper;
                            return <a key={paper} hrefLang={language} download
                                href={`/exact-hundred/v2/${language}/pack-${paper}-${kind}.pdf`}
                                aria-label={`${label} · ${size} PDF`}
                                className={`rounded-lg border border-indigo-700 px-2 py-3 text-center font-semibold ${kind === "Puzzle" ? "bg-indigo-700 text-white hover:bg-indigo-800" : "text-indigo-800 hover:bg-indigo-50"}`}>
                                {size} PDF
                            </a>;
                        })}
                    </div>
                </div>;
            })}
        </div>
    </section>;
}
