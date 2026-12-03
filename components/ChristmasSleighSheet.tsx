import Image from "next/image";

const assets = "/seasonal-printables/christmas-sleigh-100";

export default function ChristmasSleighSheet() {
  return <article id="christmas-sleigh-100" className="scroll-mt-24 rounded-3xl border border-emerald-200 bg-white p-5 sm:p-7">
    <div className="grid items-start gap-6 md:grid-cols-2">
      <div>
        <h2 className="text-3xl font-bold text-emerald-950">Christmas Gift Sleigh · 100 dots</h2>
        <p className="mt-3 leading-7">Follow the numbers around two wrapped presents, the curled prow and the runner of a Christmas sleigh. Connect 1 through 100 in order, then join 100 back to 1. The ribbons and the rails inside the outline are already drawn.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {["A4","Letter"].map(paper => <section key={paper} aria-label={paper + " sleigh downloads"} className="rounded-xl bg-emerald-50 p-4">
            <h3 className="font-bold">{paper === "A4" ? "A4" : "US Letter"}</h3>
            <a download className="mt-3 block rounded-lg bg-emerald-900 px-3 py-2 text-center font-semibold text-white" href={assets + "/" + paper + "-Puzzle.pdf"}>Puzzle PDF</a>
            <a download className="mt-2 block py-1 text-center font-semibold text-emerald-900 underline" href={assets + "/" + paper + "-Solution.pdf"}>Answer PDF</a>
          </section>)}
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600">Print at 100% on matching paper. The check line measures 50 mm at actual size. Free for personal and classroom use.</p>
      </div>
      <div>
        <a href={assets + "/A4-Puzzle.png"} aria-label="Open full-size 100-dot sleigh puzzle"><Image src={assets + "/A4-Puzzle.png"} alt="Christmas sleigh puzzle preview with all 100 numbers" width={893} height={1263} unoptimized className="mx-auto max-h-96 w-auto border border-slate-200"/></a>
        <details className="mt-3"><summary className="cursor-pointer py-2 font-semibold text-emerald-900">See the completed sleigh</summary>
          <Image src={assets + "/A4-Solution.png"} alt="Solved outline of the sleigh carrying two wrapped gifts" width={893} height={1263} unoptimized className="mx-auto max-h-96 w-auto"/></details>
      </div>
    </div>
  </article>;
}
