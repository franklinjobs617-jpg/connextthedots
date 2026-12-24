import type { NumberedPick } from "@/lib/numbered-picks";
import { collectionCopy } from "@/lib/printable-collections";

export default function NumberedPickCard({ sheet, locale }: { sheet: NumberedPick; locale: string }) {
    const copy = collectionCopy(locale);
    const language = sheet.language === locale ? "" : ` (${copy.english})`;
    return (
        <article data-numbered-sheet={sheet.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <a href={sheet.detailPage} hrefLang={sheet.language} className="group block flex-1 rounded-t-xl focus-visible:outline-offset-[-3px]">
                {/* Previews are the rendered print pages. Show the full paper, including edges. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sheet.preview} alt="" width={794} height={1123} loading="lazy" className="aspect-square h-auto w-full bg-slate-100 object-contain p-2" />
                <div className="p-4">
                    <h3 className="break-words text-xl font-bold text-slate-900 group-hover:text-brand-blue" lang={sheet.language}>{sheet.title}</h3>
                    <p className="mt-2 text-sm font-semibold text-teal-800">{sheet.count} {copy.dots} · A4{language}</p>
                    <span className="mt-2 block text-sm text-brand-blue underline underline-offset-4">{copy.preview} →</span>
                </div>
            </a>
            <div className="flex flex-wrap gap-2 px-4 pb-4 text-sm font-semibold">
                <a className="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-brand-blue px-3 text-center text-white" download hrefLang={sheet.language} href={sheet.puzzle}>{copy.puzzle} PDF</a>
                <a className="flex min-h-11 flex-1 items-center justify-center rounded-lg border border-brand-blue px-3 text-center text-brand-blue" download hrefLang={sheet.language} href={sheet.answer}>{copy.answer} PDF</a>
            </div>
        </article>
    );
}
