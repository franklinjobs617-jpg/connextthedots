import { collectionCopy, collectionHref, collectionLanguage, printableCollections } from "@/lib/printable-collections";

export default function PrintableCollections({ locale }: { locale: string }) {
  const copy = collectionCopy(locale);
  return <section className="mx-auto max-w-6xl px-6 py-10" aria-label={copy.heading} data-verified-collections>
    <h2 className="text-2xl font-bold text-slate-900">{copy.heading}</h2>
    <ul className="mt-5 grid gap-3 sm:grid-cols-3">
      {printableCollections.map(item => <li key={item.id}>
        <a href={collectionHref(item, locale)} hrefLang={collectionLanguage(item, locale)}
          className="block rounded-xl border border-slate-200 bg-white px-5 py-4 font-semibold text-brand-blue hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-4">
          {copy[item.id]}{collectionLanguage(item, locale) === "en" && item.englishOnly && <span className="ml-2 text-sm font-normal">({copy.english})</span>}
        </a>
      </li>)}
      {locale === "de" && <li>
        <a href="/de/connect-the-dots-1-to-500/" className="block rounded-xl border border-teal-800 bg-teal-50 px-5 py-4 font-semibold text-teal-900 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-offset-4">
          500 Punkte zum Ausdrucken · mit Lösung
        </a>
      </li>}
    </ul>
  </section>;
}
