import Link from "next/link";
import Image from "next/image";
import tower from "@/public/printables/alpine-clock-tower/task.json";

const base = "/printables/alpine-clock-tower/";

export default function ClockTowerWorksheet() {
  return <article id="alpine-clock-tower" className="my-6 grid scroll-mt-24 gap-6 rounded-2xl border border-emerald-200 bg-[#f5f7ec] p-5 text-emerald-950 md:grid-cols-[minmax(0,1fr)_260px] md:p-7">
    <div>
      <h3 className="font-serif text-3xl font-bold">Alpine Clock Tower · {tower.count} dots</h3>
      <p className="mt-2 max-w-[62ch] leading-6">Draw a snowy roof, a clock with hands, stone windows and two pines in {tower.segments.length} numbered ranges. Follow each range in order, lifting your pencil before starting the next.</p>
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        {(["Letter","A4"] as const).map(paper => <div key={paper} className="rounded-xl border border-emerald-900/20 bg-white p-3">
          <h4 className="mb-2 text-sm font-bold">{paper === "Letter" ? "US Letter" : paper}</h4>
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            <a href={base+paper+"-Puzzle.pdf"} download className="inline-flex min-h-11 items-center rounded-lg bg-emerald-900 px-3 text-white hover:bg-emerald-800">Puzzle PDF</a>
            <a href={base+paper+"-Solution.pdf"} download className="inline-flex min-h-11 items-center px-2 underline">Answer PDF</a>
          </div>
        </div>)}
      </div>
      <p className="text-sm leading-6">Print at 100%. Close the ranges marked C. Stop at the last point of each range marked O.</p>
      <Link prefetch={false} href="/christmas-printables/#christmas-nutcracker" className="mt-3 inline-block font-semibold underline">Try the Christmas Nutcracker puzzle →</Link>
      <details className="mt-3"><summary className="cursor-pointer py-2 font-semibold underline">Preview the solved clock tower</summary>
        <Image src={base+"A4-Solution.png"} alt="Completed Alpine Clock Tower: twelve ranges show the snowy roof, clock face, windows and pines" width={804} height={1137} unoptimized className="mt-2 max-h-[440px] w-auto border border-emerald-900/20"/>
      </details>
    </div>
    <a href={base+"A4-Puzzle.png"} className="block self-start rounded-lg bg-white p-2 text-center text-sm font-semibold underline ring-1 ring-emerald-900/10">
      <Image src={base+"A4-Puzzle.png"} alt="Print preview of the 248 numbered dots and the range list" width={804} height={1137} unoptimized className="mx-auto max-h-72 w-auto object-contain" />
      Open full-size puzzle preview
    </a>
  </article>;
}
