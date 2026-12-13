import { Metadata } from "next";
import ConnectDotsAdultsClient from "./ConnectDotsAdultsClient";
import { FrenchAdultDownloads, FrenchAdultQuickDownloads } from "@/components/FrenchAdultDownloads";
import ItalianAdultWorksheets from "@/components/ItalianAdultWorksheets";
import SpanishAdultWorksheets from "@/components/SpanishAdultWorksheets";
import { getAllPrintables } from "@/lib/printables-data";
import { getAlternates, getUrl } from "@/lib/metadata";

type Props = {
    params: Promise<{ locale: string }>;
};

export async function generateStaticParams() {
    return [{ locale: "en" }, { locale: "fr" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const isFr = locale === "fr";

    const sharedTitle = isFr
        ? "Points à Relier pour Adultes — Puzzles Gratuits et Personnalisés"
        : "Connect the Dots for Adults — Free & Custom Extreme Puzzles";
    const sharedDescription = isFr
        ? "Points à relier pour adultes, 100 à 300+ points. Téléchargez des PDF extrêmes gratuits ou créez votre propre puzzle personnalisé en quelques secondes."
        : "Free connect the dots for adults, 100-300+ dots. Download extreme printable PDFs or turn any photo into your own custom puzzle in seconds.";
    const path = "/connect-the-dots-for-adults/";
    // Only the two single-worksheet pages have distinct search copy.
    const search = locale === "es"
        ? {
            title: "Unir puntos para adultos – Búho de 207 puntos en PDF",
            description: "Descarga gratis la ficha del búho de 207 puntos y su solución en dos PDF. Une los puntos en 10 tramos. Imprime en A4 o Carta sin registrarte.",
        }
        : locale === "it"
            ? {
                title: "Unisci i puntini per adulti – Gufo da 207 punti in PDF",
                description: "Scarica gratis la scheda del gufo da 207 punti e la soluzione in due PDF separati. Segui i 10 segmenti e stampa in A4 o Letter USA senza registrarti.",
            }
            : { title: sharedTitle, description: sharedDescription };

    return {
        ...search,
        alternates: getAlternates(locale, path),
        openGraph: {
            title: sharedTitle,
            description: sharedDescription,
            url: getUrl(locale, path),
            type: "website",
        },
    };
}

export default async function Page({ params }: Props) {
    const { locale } = await params;
    const allItems = getAllPrintables();
    const featuredItems = allItems.filter(
        (item) => item.difficulty === "Hard" || item.difficulty === "Extreme"
    );
    if (locale === "it") return <ItalianAdultWorksheets featuredItems={featuredItems} />;
    if (locale === "es") return <SpanishAdultWorksheets featuredItems={featuredItems} />;
    if (locale === "fr") return <ConnectDotsAdultsClient locale={locale} featuredItems={featuredItems}
        quickDownloads={<FrenchAdultQuickDownloads />} worksheets={<FrenchAdultDownloads />} />;
    return <ConnectDotsAdultsClient locale={locale} featuredItems={featuredItems} />;
}
