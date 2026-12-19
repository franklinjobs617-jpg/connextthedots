const packs = {
  en: {
    title: "Original three-picture set with answers",
    guide: "Print pages 1–3 for the elephant, hot-air balloon and seahorse. Keep pages 4–6 for the matching answers, in the same order.",
    a4: "Download A4 PDF",
    letter: "Download US Letter PDF",
    files: ["en/dot-to-dot-1-100-A4.pdf", "en/dot-to-dot-1-100-Letter.pdf"],
  },
  fr: {
    title: "Points à relier de 1 à 100 à imprimer",
    guide: "Imprimez les pages 1 à 3 du cahier pour obtenir l’éléphant, la montgolfière et l’hippocampe. Gardez les pages 4 à 6 pour les corrigés, dans le même ordre.",
    a4: "Télécharger le PDF A4",
    letter: "Télécharger le PDF Lettre US",
    files: ["fr/points-a-relier-1-100-a4.pdf", "fr/points-a-relier-1-100-lettre-us.pdf"],
  },
} as const;

export default function HundredDotPack({ language }: { language: keyof typeof packs }) {
  const copy = packs[language];
  return <section id="exact-hundred-pack" data-exact-hundred-pack={language} aria-labelledby="hundred-pack-title"
    className="mt-5 scroll-mt-24 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 sm:p-6">
    <h2 id="hundred-pack-title" className="text-xl font-bold text-slate-900 sm:text-2xl">{copy.title}</h2>
    <p className="mt-2 max-w-3xl leading-relaxed text-slate-700">{copy.guide}</p>
    <div className="mt-4 flex flex-wrap gap-3">
      {copy.files.map((name, index) =>
        <a key={name} href={`/exact-hundred/v1/${name}`} hrefLang={language} download
          className="rounded-xl bg-indigo-700 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-800">
          {index === 0 ? copy.a4 : copy.letter}
        </a>
      )}
    </div>
  </section>;
}
