import type { PrintableItem } from "./printables-data";

// These filenames are established public URLs. Neither drawing has numbered
// points or an answer image. The separate mountain-landscape-120 is a puzzle.
const slugs = {
    mountain: "6-Advanced-Mountain-Landscape-Connect-the-Dots-Design-for-Adults-Over-100-dots",
    mandala: "7-Extreme-Difficulty-Mandala-Connect-the-Dots-Design-for-Adults-Over-200-dots",
};
type Artwork = keyof typeof slugs;
export function artworkKind(id: string): Artwork | undefined {
    if (id === slugs.mountain) return "mountain";
    if (id === slugs.mandala) return "mandala";
}

const copy = {
    en: {
        mountain: "Mountain Landscape", mandala: "Extreme Mandala", label: "Line art",
        description: "Print this unnumbered outline for coloring or tracing. The drawing is complete and needs no answer key.",
        download: "Download line art", open: "Open the drawing", failed: "Couldn’t create the PDF. Open the drawing to print it.",
        numbered: "Looking for numbered dots?", mountains: "Mountain landscape · 120 dots", adults: "Dot-to-dot puzzles for adults",
    },
    es: {
        mountain: "Paisaje de Montaña", mandala: "Mandala Extremo", label: "Dibujo para colorear",
        description: "Imprime el dibujo sin puntos numerados para colorearlo o calcarlo. El contorno ya está completo y no requiere solución.",
        download: "Descargar dibujo", open: "Abrir el dibujo", failed: "No se pudo crear el PDF. Abre el dibujo para imprimirlo.",
        numbered: "¿Prefieres unir puntos?", mountains: "Paisaje de montaña · 120 puntos", adults: "Unir puntos para adultos",
    },
    fr: {
        mountain: "Paysage de montagne", mandala: "Mandala", label: "Dessin à colorier",
        description: "Imprimez ce dessin sans points numérotés pour le colorier ou le décalquer. Le contour est complet et ne nécessite pas de corrigé.",
        download: "Télécharger le dessin", open: "Ouvrir le dessin", failed: "Création du PDF impossible. Ouvrez le dessin pour l’imprimer.",
        numbered: "Vous cherchez des points à relier ?", mountains: "Paysage de montagne · 120 points", adults: "Points à relier pour adultes",
    },
    it: {
        mountain: "Paesaggio montano", mandala: "Mandala", label: "Disegno da colorare",
        description: "Stampa il disegno senza punti numerati per colorarlo o ricalcarlo. Il contorno è completo e non richiede una soluzione.",
        download: "Scarica il disegno", open: "Apri il disegno", failed: "Impossibile creare il PDF. Apri il disegno per stamparlo.",
        numbered: "Cerchi i puntini da unire?", mountains: "Paesaggio montano · 120 puntini", adults: "Unisci i puntini per adulti",
    },
    de: {
        mountain: "Berglandschaft", mandala: "Mandala", label: "Ausmalbild",
        description: "Drucke diese Vorlage ohne nummerierte Punkte zum Ausmalen oder Abpausen aus. Die Linien sind vollständig. Ein Lösungsblatt ist nicht nötig.",
        download: "Ausmalbild herunterladen", open: "Bild öffnen", failed: "Das PDF konnte nicht erstellt werden. Öffne das Bild zum Drucken.",
        numbered: "Du möchtest Punkte verbinden?", mountains: "Berglandschaft · 120 Punkte", adults: "Punkte verbinden für Erwachsene",
    },
    nl: {
        mountain: "Berglandschap", mandala: "Mandala", label: "Kleurplaat",
        description: "Print deze tekening zonder genummerde stippen om in te kleuren of over te trekken. De lijnen zijn al compleet, dus je hebt geen oplossing nodig.",
        download: "Kleurplaat downloaden", open: "Tekening openen", failed: "De pdf kon niet worden gemaakt. Open de tekening om af te drukken.",
        numbered: "Wil je stippen verbinden?", mountains: "Berglandschap · 120 stippen", adults: "Stippen verbinden voor volwassenen",
    },
    pt: {
        mountain: "Paisagem de montanha", mandala: "Mandala", label: "Desenho para colorir",
        description: "Imprima o desenho sem pontos numerados para colorir ou decalcar. O contorno já está completo e não precisa de gabarito.",
        download: "Baixar desenho", open: "Abrir desenho", failed: "Não foi possível criar o PDF. Abra o desenho para imprimir.",
        numbered: "Quer ligar os pontos?", mountains: "Paisagem de montanha · 120 pontos", adults: "Ligar os pontos para adultos",
    },
};

export function artworkCopy(locale: string) {
    return copy[locale as keyof typeof copy] ?? copy.en;
}

export function referenceItem(kind: Artwork, locale: string): PrintableItem {
    const id = slugs[kind];
    const text = artworkCopy(locale);
    const imageUrl = `https://pub-476193f3c5084ebaabd517e2c8788715.r2.dev/printable/${id}.avif`;
    return {
        id, title: text[kind], description: text.description,
        detailPage: `${locale === "en" ? "" : "/" + locale}/printables/${id}/`,
        imageUrl, imageSrcset: `${imageUrl} 600w`, altText: `${text[kind]} · ${text.label}`,
        difficulty: text.label, tagColor: "bg-teal-800", category: [],
        // Empty legacy fields are never drawn as a solution or difficulty.
        dotRange: "", solutionUrl: "", solutionAltText: "", ageRecommendation: "", popularity: 0,
    };
}
