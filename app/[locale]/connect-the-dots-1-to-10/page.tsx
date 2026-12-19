import type { Metadata } from "next";
import ConnectDots1to10Content from "./ConnectDots1to10Content";
import { getAlternates, getUrl } from "@/lib/metadata";

type Props = {
    params: Promise<{ locale: string }>;
};

export async function generateStaticParams() {
    return [{ locale: "en" }, { locale: "fr" }, { locale: "it" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const isFr = locale === "fr";
    const isIt = locale === "it";
    const path = "/connect-the-dots-1-to-10/";

    const title = isFr
        ? "Points à Relier Maternelle | Fiches Faciles à Imprimer"
        : isIt
        ? "Unisci i Puntini per Bambini | Schede Facili da Stampare"
        : "Free Connect the Dots 1 to 10 Printables | Easy Worksheets for Toddlers";
    const description = isFr
        ? "Fiches de points à relier gratuites pour la maternelle, conçues pour les tout-petits qui commencent à compter. PDF à imprimer, gros points, formes simples."
        : isIt
        ? "Schede gratuite di unisci i puntini per bambini, facili e divertenti. Scarica in PDF o crea il tuo disegno personalizzato da una foto."
        : "Print six free connect the dots 1 to 10 worksheets with large numbers. Choose A4 or US Letter and download the answer keys separately.";

    return {
        title,
        description,
        alternates: getAlternates(locale, path),
        openGraph: {
            siteName: "ConnectTheDotsPrintable.online",
            url: getUrl(locale, path),
            title,
            description,
            type: "website",
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
        },
    };
}

export default async function ConnectDots1to10Page({ params }: Props) {
    const { locale } = await params;
    return <ConnectDots1to10Content locale={locale} />;
}
