import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { siteConfig } from "@/lib/metadata";
import Worksheet from "./Worksheet";

type Props = { params: Promise<{ locale: string }> };
const title = "Von Punkt zu Punkt bis 500 – kostenloses PDF mit Lösung";
const description = "Verbinde 500 Punkte zu einem Schwalbenschwanz. Drucke das Rätsel auf zwei A4-Blättern oder einem A3-Bogen aus. Die Lösung gibt es als eigenes PDF.";
const url = siteConfig.baseUrl + "/de/connect-the-dots-1-to-500/";
const image = siteConfig.baseUrl + "/schwalbenschwanz-500/v1/raetsel.webp";

export function generateStaticParams() { return [{ locale: "de" }]; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if ((await params).locale !== "de") notFound();
  return {
    title, description, alternates: { canonical: url, languages: {} }, robots: { index: true, follow: true },
    openGraph: { title, description, url, images: [image], locale: "de_DE", type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function Page({ params }: Props) {
  if ((await params).locale !== "de") notFound();
  const schema = {
    "@context": "https://schema.org", "@type": "LearningResource", name: title, description, url,
    image, inLanguage: "de", learningResourceType: "Arbeitsblatt", isAccessibleForFree: true,
  };
  return <main className="bg-[#f6f8f5] text-slate-900">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <div className="mx-auto max-w-6xl px-4 pb-14 pt-5 sm:px-7 sm:pt-9">
      <nav aria-label="Brotkrumennavigation" className="flex flex-wrap gap-2 text-sm text-teal-900">
        <Link className="underline underline-offset-4" href="/de/">Startseite</Link> /
        <Link className="underline underline-offset-4" href="/de/printable-connect-the-dots/">Druckvorlagen</Link> / 500 Punkte
      </nav>
      <h1 className="mt-4 text-balance text-[1.65rem] font-extrabold leading-tight tracking-tight sm:text-5xl">Von Punkt zu Punkt bis 500</h1>
      <p className="mt-2 max-w-3xl text-[15px] leading-6 sm:text-base text-slate-700">Verbinde 500 Punkte zu einem Schmetterling. Kostenlos zum Ausdrucken, ohne Anmeldung.</p>
      <Worksheet />
      <section aria-labelledby="hilfe" className="mt-9">
        <h2 id="hilfe" className="text-2xl font-bold tracking-tight">So passen beide Flügel zusammen</h2>
        <div className="mt-5 grid gap-6 leading-7 text-slate-700 md:grid-cols-3">
          <div><h3 className="font-bold text-slate-900">Warum beginnt das linke Blatt bei 251?</h3>
            <p>Die Seiten liegen wie im fertigen Bild. Starte rechts oben am Körper bei 1. Folge dem rechten Flügel bis 250. Wechsle unten zur 251 auf dem linken Blatt und verbinde am Ende 500 mit 1.</p></div>
          <div><h3 className="font-bold text-slate-900">Wie setze ich die Seiten zusammen?</h3>
            <p>Drucke beide Seiten einseitig. Schneide die inneren Ränder an den gestrichelten Linien ab. Lege die kurzen Querstriche aneinander und klebe die Blätter auf der Rückseite zusammen.</p></div>
          <div><h3 className="font-bold text-slate-900">Die Zahlen sind zu klein. Was hilft?</h3>
            <p>Wähle „Tatsächliche Größe“ oder 100 % und eine Seite pro Blatt. Miss die Linie unten nach. Ist sie kürzer als 5 cm, hat der Drucker die Vorlage verkleinert. Prüfe auch das Papierformat.</p></div>
        </div>
        <p className="mt-7 rounded-2xl border border-teal-900/10 bg-white p-5 leading-7">Die grauen Linien und Kreise auf den Flügeln sind schon fertig. Verbinde nur die nummerierten Punkte. Wenn du lieber mit einem eigenen Bild arbeitest, <Link className="font-semibold text-teal-800 underline underline-offset-4" href="/de/">erstelle im Generator ein Rätsel mit bis zu 200 Punkten</Link>.</p>
      </section>
    </div>
  </main>;
}
