import Image from "next/image";
import Link from "next/link";
import { originalSheet, sheetAsset } from "@/lib/original-sheets";
import { conversionExamples } from "@/lib/seo-showcase";

const heading = "Ein Punkt-zu-Punkt-Bild aus einem Foto erstellen";
export const germanTitle = "Punkt-zu-Punkt-Bild aus einem Foto erstellen | Anleitung";
export const germanDescription = "So wird aus einem eigenen Foto oder einer Zeichnung ein Punkt-zu-Punkt-Rätsel: Bild hochladen, Punktzahl und Vorschau prüfen und die Vorlage als DIN-A4-PDF ausdrucken.";

const generator = "/de/#hero-upload-btn";
const fox = conversionExamples.outline;
const elephant = originalSheet("elephant-100");

const steps = [
    {
        name: "Ein Motiv mit klarer Kontur wählen",
        text: "Eine Strichzeichnung, eine Silhouette oder ein Foto vor ruhigem Hintergrund eignet sich gut. Schneide das Bild so zu, dass dein Motiv groß zu sehen ist und wenig vom Hintergrund übrig bleibt.",
    },
    {
        name: "Das Foto oder die Zeichnung hochladen",
        text: "Öffne den Generator, wähle „Foto hochladen“ und lade ein JPG oder PNG hoch. Du kannst auch mit einem der Beispielbilder auf der Startseite beginnen.",
    },
    {
        name: "Die Punktzahl einstellen und die Vorschau prüfen",
        text: "Wähle zunächst „Leicht“, „Mittel“ oder „Schwer“. Unter „Benutzerdefinierte Einstellungen“ kannst du die Anzahl der Punkte und die Schriftgröße anpassen. Prüfe, ob aufeinanderfolgende Zahlen gut zu lesen sind und der Umriss erkennbar bleibt.",
    },
    {
        name: "Das Rätsel als DIN-A4-PDF herunterladen",
        text: "Klicke im Editor auf „PDF herunterladen“. Öffne die Datei und kontrolliere in der Druckvorschau, ob alle Punkte und Zahlen vollständig auf dem Blatt liegen. Das PDF kann je nach Bild im Hoch- oder Querformat vorliegen.",
    },
];

const questions = [
    {
        name: "Was hilft, wenn die Punkte auf dem Hintergrund landen?",
        text: "Schneide das Motiv enger zu oder verwende eine kontrastreiche Strichzeichnung. Wenn die Vorschau immer noch unruhig aussieht, reduziere die Punktzahl und prüfe, ob die wichtigen Konturen erhalten bleiben.",
    },
    {
        name: "Welche Punktzahl ist ein guter Einstieg?",
        text: "Probiere bei einem einfachen Motiv 15 bis 30 Punkte aus. Bei einem detailreichen Motiv kannst du die Zahl schrittweise erhöhen. Entscheidend ist, dass sich benachbarte Zahlen in der Druckgröße noch gut unterscheiden lassen.",
    },
    {
        name: "Welche Druckeinstellung ist für das Beispiel richtig?",
        text: "Das Elefanten-Beispiel ist für DIN A4 im Hochformat vorbereitet. Wähle „Tatsächliche Größe“ oder 100 %. Drucke das Lösungsblatt getrennt aus, wenn du das fertige Bild erst am Ende sehen möchtest.",
    },
];

const examples = [
    { label: "Ausgangsbild", src: fox.referenceImageUrl, alt: "Schlichte Strichzeichnung eines Fuchses" },
    { label: "Rätsel", src: fox.imageUrl, alt: "Nummerierte Punkte entlang der Fuchskontur" },
    { label: "Lösung", src: fox.solutionUrl, alt: "Fuchskontur mit verbundenen Punkten" },
];

const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    inLanguage: "de",
    name: heading,
    description: germanDescription,
    step: steps.map((step) => ({ "@type": "HowToStep", ...step })),
};

const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "de",
    mainEntity: questions.map(({ name, text }) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
    })),
};

export default function HowToMakeGerman() {
    return (
        <main className="bg-white px-4 py-10 text-slate-900 sm:px-6 md:py-14">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
            <article className="mx-auto max-w-4xl">
                <h1 className="max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">{heading}</h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-700 sm:text-lg">
                    Lade ein Foto oder eine Zeichnung hoch. Der Generator setzt nummerierte Punkte entlang der Kontur.
                    Du kannst ihre Anzahl ändern, die Vorschau prüfen und dein Rätsel als PDF zum Ausdrucken speichern.
                </p>
                <Link href={generator} prefetch={false} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-brand-blue px-5 py-2 font-semibold text-white hover:bg-indigo-700">
                    Punkt-zu-Punkt-Generator öffnen
                </Link>

                <section className="mt-10" aria-labelledby="bildbeispiel">
                    <h2 id="bildbeispiel" className="text-xl font-bold sm:text-2xl">Vom Fuchsbild zum Rätsel</h2>
                    <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
                        {examples.map(({ label, src, alt }) => (
                            <figure key={label} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2 sm:p-3">
                                <Image src={src} alt={alt} width={320} height={320} sizes="(min-width: 900px) 270px, 30vw" className="aspect-square w-full rounded-md bg-white object-contain" />
                                <figcaption className="mt-2 text-center text-xs font-semibold sm:text-sm">{label}</figcaption>
                            </figure>
                        ))}
                    </div>
                </section>

                <section className="mt-10" aria-labelledby="schritte">
                    <h2 id="schritte" className="text-xl font-bold sm:text-2xl">So erstellst du dein eigenes Punkt-zu-Punkt-Rätsel</h2>
                    <ol className="mt-4 list-decimal space-y-4 pl-6 marker:font-bold marker:text-brand-blue">
                        {steps.map(({ name, text }) => (
                            <li key={name} className="pl-1">
                                <h3 className="font-semibold">{name}</h3>
                                <p className="mt-1 leading-7 text-slate-700">{text}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6" aria-labelledby="druckbeispiel">
                    <h2 id="druckbeispiel" className="text-xl font-bold sm:text-2xl">Druckbeispiel: Elefant mit {elephant.count} Punkten</h2>
                    <p className="mt-2 leading-7 text-slate-700">Lade das fertige Beispiel herunter und prüfe die Lesbarkeit der Zahlen auf DIN A4. Das Lösungsblatt zeigt den vollständigen Umriss. Beide PDFs verwenden kurze englische Beschriftungen.</p>
                    <div className="mt-4 flex flex-wrap gap-3 text-sm">
                        <a href={sheetAsset(elephant, "A4", "Puzzle")} download className="inline-flex min-h-11 items-center rounded-lg bg-brand-blue px-4 py-2 font-semibold text-white hover:bg-indigo-700">Rätsel als PDF (DIN A4)</a>
                        <a href={sheetAsset(elephant, "A4", "Solution")} download className="inline-flex min-h-11 items-center rounded-lg bg-slate-200 px-4 py-2 font-semibold underline underline-offset-4">Lösung als PDF (DIN A4)</a>
                    </div>
                </section>

                <section className="mt-10" aria-labelledby="fragen">
                    <h2 id="fragen" className="text-xl font-bold sm:text-2xl">Häufige Fragen</h2>
                    <div className="mt-3 divide-y divide-slate-200">
                        {questions.map(({ name, text }) => (
                            <details key={name} className="py-2">
                                <summary className="cursor-pointer py-2 font-semibold">{name}</summary>
                                <p className="pb-2 leading-7 text-slate-700">{text}</p>
                            </details>
                        ))}
                    </div>
                </section>
            </article>
        </main>
    );
}
