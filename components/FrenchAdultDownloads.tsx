import Link from "next/link";
import manifest from "@/public/localized-printables/manifest.json";
import { WorksheetCard } from "@/components/LocalizedWorksheetCards";

const sheets = manifest.filter(sheet => sheet.locale === "fr");

export function FrenchAdultQuickDownloads() {
  return <div className="mb-4 flex flex-wrap gap-3">{sheets.map(sheet =>
    <a key={sheet.id} download href={sheet.exports.find(f => f.paper === "A4" && f.kind === "Puzzle")!.pdf}
      className="rounded-full bg-white px-4 py-3 text-sm font-bold text-slate-900 hover:bg-indigo-50">
      {sheet.count === 207 ? "Hibou" : "Observatoire"} · Fiche A4 ↓
    </a>)}</div>;
}

export function FrenchAdultDownloads() {
  return <section id="fiches-adultes" aria-labelledby="choisir-fiche" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8">
    <h2 id="choisir-fiche" className="text-3xl font-bold">Choisissez votre dessin à imprimer</h2>
    <p className="mt-3 max-w-3xl leading-7">Pour dessiner les plumes et les yeux, choisissez le hibou. Pour suivre les courbes du dôme et les lignes du télescope, prenez l’observatoire. Affichez le corrigé pour comparer les tracés ou gardez la surprise jusqu’au dernier point.</p>
    <p className="mt-3"><Link prefetch={false} className="font-semibold text-teal-800 underline underline-offset-4" href="/fr/connect-the-dots-1-to-300/">Relier les points de 1 à 300 sans lever le crayon – la rose des vents et son corrigé</Link></p>
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">{sheets.map(sheet =>
      <WorksheetCard key={sheet.id} sheet={sheet} language="fr"/>)}</div>
  </section>;
}
