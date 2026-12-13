import Image from "next/image";

const base = "/adult-alphabet/woodland-fox/woodland-fox";
const sizes = [
    { key: "A4", label: "A4", dimensions: "210 × 297 mm" },
    { key: "Letter", label: "US Letter", dimensions: "8.5 × 11 in" },
];

export default function WoodlandFoxPrintable() {
    return (
        <section id="woodland-fox" aria-labelledby="fox-title" className="mt-8 scroll-mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 sm:p-8">
            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
                <div className="md:col-start-2">
                    <p className="text-sm font-bold uppercase tracking-wide text-teal-800">Bonus sheet · Uppercase only</p>
                    <h2 id="fox-title" className="mt-2 text-2xl font-bold sm:text-3xl">Woodland fox · Alphabet dot-to-dot for adults</h2>
                    <p className="mt-3 leading-relaxed">Find A just above the fox’s forehead. Connect the 26 dots in order, then join Z back to A. The ears and cheeks have sharp turns. At F, go back toward the eye to find G before heading out to H.</p>
                    <p className="mt-3 leading-relaxed">The leaf patterns are already drawn. Color them any way you like after you finish the outline.</p>
                    <p className="mt-4 font-semibold">Free one-page PDFs · Print in portrait at 100%</p>
                    <div className="mt-3 grid gap-4">
                        {sizes.map(({ key, label, dimensions }) => (
                            <div key={key}>
                                <p><strong>{label}</strong> <span className="text-sm text-slate-700">· {dimensions}</span></p>
                                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                    <a href={`${base}-${key}-Puzzle.pdf`} download aria-label={`Download puzzle PDF for Woodland fox on ${label}`} className="rounded-lg bg-teal-800 px-3 py-3 text-center font-semibold text-white hover:bg-teal-950 focus-visible:outline-2 focus-visible:outline-offset-4">Download puzzle PDF</a>
                                    <a href={`${base}-${key}-Answer.pdf`} download aria-label={`Download answer PDF for Woodland fox on ${label}`} className="rounded-lg border border-teal-700 bg-white px-3 py-3 text-center font-semibold text-teal-900 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-4">Download answer PDF</a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <a href={`${base}-A4-Puzzle.png`} className="mx-auto block max-w-xs text-center text-sm font-semibold text-teal-900 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 md:col-start-1 md:row-start-1">
                    <Image unoptimized src={`${base}-A4-Puzzle.png`} alt="A–Z dots around a fox with leaves on its brow and cheeks" width={1191} height={1684} className="mb-3 h-auto w-full rounded-lg border border-slate-200 shadow-sm" />
                    Open full A4 puzzle preview
                </a>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 text-teal-900">
                <a className="py-3 underline underline-offset-4" href={`${base}-Letter-Puzzle.png`}>Preview US Letter puzzle</a>
                <details className="grow">
                    <summary className="cursor-pointer py-3 font-semibold">Show fox answer preview links</summary>
                    <div className="flex flex-wrap gap-x-6">
                        {sizes.map(({ key, label }) => (
                            <a key={key} href={`${base}-${key}-Answer.png`} className="py-3 underline underline-offset-4">View {label} answer</a>
                        ))}
                    </div>
                </details>
            </div>
        </section>
    );
}
