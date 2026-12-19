"use client";

import FirstTen from "./FirstTen";
import { useState } from "react";
import Link from "next/link";
import { getAllPrintables, PrintableItem } from "@/lib/printables-data";
import PrintableCard from "@/components/PrintableCard";
import { Printer, Star, ChevronDown, BookOpen, GraduationCap, ArrowRight, ExternalLink } from "lucide-react";

type Props = {
    locale: string;
};

// 筛选适合初学者的最简单 printables（优先选点数最少的 Easy 图）
// 注：图库中没有点数上限严格 <=10 的图，最简单的是 1-20。
function getEasyPrintables(): PrintableItem[] {
    const all = getAllPrintables();
    return all
        .filter((item) => {
            const range = item.dotRange;
            return Array.isArray(range) && range[1] <= 25 && item.difficulty === "Easy";
        })
        .sort((a, b) => {
            const aMax = Array.isArray(a.dotRange) ? a.dotRange[1] : 999;
            const bMax = Array.isArray(b.dotRange) ? b.dotRange[1] : 999;
            return aMax - bMax;
        })
        .slice(0, 12);
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="w-full p-4 text-left">
                <span className="font-semibold text-gray-800">{question}</span>
            </div>
            <div className="px-4 pb-4 text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                {answer}
            </div>
        </div>
    );
}

interface FaqItem { q: string; a: string; }
interface RelatedLink { href: string; title: string; desc: string; }

interface LocaleCopy {
    breadcrumbHome: string;
    breadcrumbCurrent: string;
    h1Prefix: string;
    h1Highlight: string;
    h1Suffix: string;
    heroBody: string;
    badgeEasiest: string;
    badgeInstant: string;
    badgeAge: string;
    paperNote: string;
    gridTitle: string;
    gridSub: string;
    loadMore: (n: number) => string;
    showLess: string;
    whyTitle: string;
    whyPara1: string;
    whyPara2: string;
    sourceLabel: string;
    sourceText: string;
    skillsTitle: string;
    skills: string[];
    howToTitle: string;
    howToSteps: { title: string; body: string }[];
    nextTitle: string;
    nextBody: string;
    nextLinks: RelatedLink[];
    generatorLink: string;
    faqTitle: string;
    faqItems: FaqItem[];
    ctaTitle: string;
    ctaBody: string;
    ctaButton: string;
    metaDescription: string;
}

const copy: Record<string, LocaleCopy> = {
    en: {
        breadcrumbHome: "Home",
        breadcrumbCurrent: "Connect the Dots 1 to 10",
        h1Prefix: "Free",
        h1Highlight: "Connect the Dots 1 to 10",
        h1Suffix: "Printables",
        heroBody: "Start with six free pictures numbered 1 to 10. Choose a single page or print the set, with separate answers and large, easy-to-read numbers.",
        badgeEasiest: "Easiest Worksheets",
        badgeInstant: "Instant PDF Download",
        badgeAge: "Ages 2-5",
        paperNote: "A4 · US Letter · 21 pt numbers on all six starter sheets",
        gridTitle: "Ready for more? Try 15–25 dots",
        gridSub: "These extra pictures go past 10. Check the number on each card before choosing the next challenge.",
        loadMore: (n) => `Load More (${n} more)`,
        showLess: "Show Less",
        whyTitle: "Why 1 to 10 Is Perfect for Beginners",
        whyPara1: "Our easiest connect the dots worksheets are the ideal starting point for young learners. The small number range keeps activities short and achievable, which is crucial for maintaining a toddler's attention span. Each completed worksheet gives children a sense of accomplishment that builds confidence.",
        whyPara2: "These worksheets help develop number recognition, fine motor skills, and hand-eye coordination — three foundational skills that prepare children for writing and math in kindergarten.",
        sourceLabel: "Source:",
        sourceText: "American Journal of Occupational Therapy — fine motor skills in preschoolers",
        skillsTitle: "Skills Your Child Will Develop:",
        skills: [
            "Number Recognition: Identifying and sequencing numbers in order",
            "Fine Motor Control: Practicing pencil grip and line drawing",
            "Focus & Patience: Completing a task from start to finish",
            "Shape Awareness: Recognizing outlines of animals, objects, and patterns",
        ],
        howToTitle: "How to Use These Worksheets",
        howToSteps: [
            { title: "Choose a Worksheet", body: "Browse the collection above and pick a design your child will love — animals, shapes, or fun characters." },
            { title: "Download the PDF", body: "Choose the paper size and save the worksheet PDF. Use the separate answer only after you finish." },
            { title: "Print & Connect!", body: "Print on standard paper. Give your child a crayon or pencil and let them connect the dots in order." },
        ],
        nextTitle: "What Comes After 1 to 10?",
        nextBody: "Once your child is comfortable with these easiest worksheets, gradually increase the challenge. These next-level worksheets help build counting skills step by step.",
        nextLinks: [
            { href: "/printable-connect-the-dots/", title: "All Printable Connect the Dots", desc: "Browse our full collection — easy, medium, and hard worksheets for all ages." },
            { href: "/free-animal-dot-to-dot-printables-pdf/", title: "Animal Dot to Dot Printables", desc: "Animal-themed worksheets that kids love — dogs, cats, dinosaurs, and more." },
            { href: "/how-to-make/", title: "How to Make Dot to Dot", desc: "Learn how to create your own custom connect the dots puzzles." },
            { href: "/connect-the-dots-coloring-pages/", title: "Connect the Dots Coloring Pages", desc: "Two-in-one activity pages: connect dots then color the revealed picture." },
        ],
        generatorLink: "Or create your own with our generator",
        faqTitle: "Frequently Asked Questions",
        faqItems: [
            { q: "What age are connect the dots 1 to 10 worksheets for?", a: "Connect the dots 1 to 10 worksheets are designed for children ages 2-5. Toddlers (ages 2-3) can start with the simplest shapes, while preschoolers (ages 4-5) can use them to reinforce number recognition and fine motor skills." },
            { q: "How do I print these dot to dot worksheets?", a: "Choose A4 or US Letter and open the worksheet PDF. Print at 100% on matching paper. The short line at the bottom should measure 50 mm. Keep the answers separate." },
            { q: "Are these connect the dots 1 to 10 printables really free?", a: "Yes! All our connect the dots 1 to 10 printables are completely free to download and print. No sign-up, no payment, no watermarks. They are for personal and educational use." },
            { q: "What comes after connect the dots 1 to 10?", a: "Once your child is comfortable with these easiest worksheets, try our medium-difficulty printables for the next challenge. This gradual progression helps build confidence while developing counting skills." },
            { q: "Can teachers use these worksheets in the classroom?", a: "Absolutely! These worksheets are perfect for classroom use. Teachers can print them for math centers, morning work, or as a quiet activity. They align with early childhood education standards for number recognition and fine motor development." },
        ],
        ctaTitle: "Want More Custom Worksheets?",
        ctaBody: "Use our free AI-powered generator to create custom connect the dots puzzles from any image. Perfect for personalized learning activities!",
        ctaButton: "Try the Free Generator",
        metaDescription: "Six free worksheets with ten large numbered dots each. Print the puzzles and answers separately on A4 or US Letter paper.",
    },
    fr: {
        breadcrumbHome: "Accueil",
        breadcrumbCurrent: "Points à Relier Maternelle",
        h1Prefix: "Fiches Gratuites",
        h1Highlight: "Points à Relier",
        h1Suffix: "pour la Maternelle",
        heroBody: "Téléchargez nos fiches de points à relier les plus simples, conçues pour la maternelle et les tout-petits qui commencent à compter. Gros points, formes simples et téléchargement PDF instantané — parfait pour les petites mains qui apprennent leurs chiffres.",
        badgeEasiest: "Fiches les Plus Faciles",
        badgeInstant: "Téléchargement PDF Instantané",
        badgeAge: "3 à 6 ans",
        paperNote: "Dernière mise à jour : 15 juillet 2026",
        gridTitle: "Nos Fiches de Points à Relier les Plus Faciles",
        gridSub: "Cliquez sur une fiche pour la prévisualiser et télécharger le PDF. Toutes les fiches sont gratuites, sans filigrane.",
        loadMore: (n) => `Voir plus (${n} de plus)`,
        showLess: "Voir moins",
        whyTitle: "Pourquoi ces Fiches Conviennent à la Maternelle",
        whyPara1: "Nos fiches de points à relier les plus simples sont le point de départ idéal pour les jeunes enfants de maternelle. Le petit nombre de points garde les activités courtes et réalisables, ce qui est essentiel pour maintenir l'attention d'un tout-petit. Chaque fiche terminée donne à l'enfant un sentiment d'accomplissement qui renforce sa confiance.",
        whyPara2: "Ces fiches aident à développer la reconnaissance des nombres, la motricité fine et la coordination œil-main — trois compétences essentielles qui préparent les enfants à l'écriture et aux mathématiques en maternelle et au CP.",
        sourceLabel: "Source :",
        sourceText: "American Journal of Occupational Therapy — motricité fine chez les enfants de maternelle (en anglais)",
        skillsTitle: "Compétences Développées par votre Enfant :",
        skills: [
            "Reconnaissance des Nombres : identifier et suivre les chiffres dans l'ordre",
            "Motricité Fine : s'entraîner à tenir un crayon et à tracer des lignes",
            "Concentration et Patience : mener une tâche du début à la fin",
            "Reconnaissance des Formes : identifier les contours d'animaux, d'objets et de motifs",
        ],
        howToTitle: "Comment Utiliser ces Fiches",
        howToSteps: [
            { title: "Choisir une Fiche", body: "Parcourez la collection ci-dessus et choisissez un motif que votre enfant adorera — animaux, formes ou personnages amusants." },
            { title: "Télécharger le PDF", body: "Cliquez sur le bouton de téléchargement. Le fichier s'ouvrira dans un nouvel onglet — enregistrez-le sur votre appareil." },
            { title: "Imprimer et Relier !", body: "Imprimez sur papier standard. Donnez à votre enfant un crayon de couleur et laissez-le relier les points dans l'ordre." },
        ],
        nextTitle: "Après les Points à Relier pour la Maternelle ?",
        nextBody: "Une fois que votre enfant maîtrise ces fiches les plus simples, augmentez progressivement la difficulté. Ces fiches de niveau supérieur aident à renforcer les compétences de comptage étape par étape.",
        nextLinks: [
            { href: "/fr/printable-connect-the-dots/", title: "Toutes nos Fiches à Imprimer", desc: "Parcourez notre collection complète — fiches faciles, moyennes et difficiles pour tous les âges." },
            { href: "/fr/connect-the-dots-for-adults/", title: "Points à Relier pour Adultes", desc: "Puzzles extrêmes de 100 à 300+ points pour un défi plus détaillé." },
        ],
        generatorLink: "Ou créez la vôtre avec notre générateur",
        faqTitle: "Questions Fréquentes",
        faqItems: [
            { q: "Pour quel âge sont ces fiches de points à relier maternelle ?", a: "Ces fiches sont conçues pour les enfants de 3 à 6 ans, soit l'âge de la maternelle en France. Les plus jeunes (petite section) peuvent commencer par les formes les plus simples, tandis que les enfants de grande section peuvent les utiliser pour renforcer la reconnaissance des nombres et la motricité fine." },
            { q: "Comment imprimer ces fiches de points à relier ?", a: "Cliquez sur le bouton de téléchargement PDF de n'importe quelle fiche. Ouvrez le fichier PDF et sélectionnez Imprimer. Choisissez 'Ajuster à la page' dans les paramètres de votre imprimante pour un meilleur résultat. Nous recommandons du papier A4 ou Letter standard." },
            { q: "Ces fiches de points à relier maternelle sont-elles vraiment gratuites ?", a: "Oui ! Toutes nos fiches de points à relier pour la maternelle sont entièrement gratuites à télécharger et à imprimer. Aucune inscription, aucun paiement, aucun filigrane. Elles sont destinées à un usage personnel et éducatif." },
            { q: "Que faire après ces fiches de maternelle ?", a: "Une fois que votre enfant est à l'aise avec ces fiches les plus simples, essayez nos fiches de difficulté moyenne pour le défi suivant. Cette progression graduelle aide à construire la confiance tout en développant les compétences de comptage." },
            { q: "Les enseignants peuvent-ils utiliser ces fiches en classe ?", a: "Absolument ! Ces fiches sont parfaites pour un usage en classe de maternelle. Les enseignants peuvent les imprimer pour des ateliers de mathématiques, le travail du matin ou comme activité calme. Elles s'alignent avec les objectifs pédagogiques de la maternelle pour la reconnaissance des nombres et le développement moteur fin." },
        ],
        ctaTitle: "Envie de Fiches Personnalisées ?",
        ctaBody: "Utilisez notre générateur gratuit pour créer des puzzles de points à relier personnalisés à partir de n'importe quelle image. Parfait pour des activités d'apprentissage sur mesure !",
        ctaButton: "Essayer le Générateur Gratuit",
        metaDescription: "Fiches de points à relier gratuites pour la maternelle, conçues pour les tout-petits qui commencent à compter. PDF à imprimer, gros points, formes simples.",
    },
    it: {
        breadcrumbHome: "Home",
        breadcrumbCurrent: "Unisci i Puntini per Bambini",
        h1Prefix: "Schede Gratuite",
        h1Highlight: "Unisci i Puntini",
        h1Suffix: "per Bambini",
        heroBody: "Inizia con sei disegni numerati da 1 a 10, con numeri grandi e ben distanziati. Scarica gratis una scheda o la raccolta completa e tieni le soluzioni a parte.",
        badgeEasiest: "Schede più Facili",
        badgeInstant: "Download PDF Istantaneo",
        badgeAge: "3-6 anni",
        paperNote: "A4 · Letter USA · Numeri da 21 pt sulle sei schede da 1 a 10",
        gridTitle: "Il passo successivo · Da 15 a 25 puntini",
        gridSub: "Questi disegni superano i dieci puntini. Controlla il numero sulla scheda prima di scegliere il prossimo esercizio.",
        loadMore: (n) => `Vedi altro (${n} in più)`,
        showLess: "Vedi meno",
        whyTitle: "Perché Queste Schede sono Adatte ai Bambini",
        whyPara1: "Le nostre schede unisci i puntini più semplici sono il punto di partenza ideale per i bambini piccoli. Il numero ridotto di puntini mantiene le attività brevi e realizzabili, il che è essenziale per mantenere l'attenzione di un bambino piccolo. Ogni scheda completata dà al bambino un senso di realizzazione che rafforza la sua sicurezza.",
        whyPara2: "Queste schede aiutano a sviluppare il riconoscimento dei numeri, la motricità fine e la coordinazione occhio-mano — tre competenze fondamentali che preparano i bambini alla scrittura e alla matematica.",
        sourceLabel: "Fonte:",
        sourceText: "American Journal of Occupational Therapy — motricità fine nei bambini in età prescolare (in inglese)",
        skillsTitle: "Competenze che Svilupperà tuo Figlio:",
        skills: [
            "Riconoscimento dei Numeri: identificare e seguire i numeri in ordine",
            "Motricità Fine: esercitarsi nell'impugnatura della matita e nel tracciare linee",
            "Concentrazione e Pazienza: portare a termine un compito dall'inizio alla fine",
            "Riconoscimento delle Forme: identificare i contorni di animali, oggetti e motivi",
        ],
        howToTitle: "Come Usare Queste Schede",
        howToSteps: [
            { title: "Scegli una Scheda", body: "Sfoglia la raccolta qui sopra e scegli un disegno che tuo figlio adorerà — animali, forme o personaggi divertenti." },
            { title: "Scarica il PDF", body: "Scegli il formato e scarica il PDF della scheda. Usa la soluzione per controllare il disegno alla fine." },
            { title: "Stampa e Unisci!", body: "Stampa su carta standard. Dai a tuo figlio una matita colorata e lascia che unisca i puntini in ordine." },
        ],
        nextTitle: "Cosa Viene Dopo Queste Schede per Bambini?",
        nextBody: "Una volta che tuo figlio si trova a suo agio con queste schede più semplici, aumenta gradualmente la difficoltà. Queste schede di livello successivo aiutano a rafforzare le competenze di conteggio passo dopo passo.",
        nextLinks: [
            { href: "/it/printable-connect-the-dots/", title: "Tutte le Nostre Schede da Stampare", desc: "Sfoglia la collezione completa — schede facili, medie e difficili per tutte le età." },
            { href: "/it/connect-the-dots-for-adults/", title: "Unisci i Puntini Difficili", desc: "Puzzle estremi da 100 a 300+ puntini per una sfida più dettagliata." },
        ],
        generatorLink: "Oppure crea la tua con il nostro generatore",
        faqTitle: "Domande Frequenti",
        faqItems: [
            { q: "Per quale età sono adatte queste schede unisci i puntini per bambini?", a: "Queste schede sono pensate per bambini dai 3 ai 6 anni. I più piccoli possono iniziare con le forme più semplici, mentre i bambini più grandi possono usarle per rafforzare il riconoscimento dei numeri e la motricità fine." },
            { q: "Come stampo queste schede unisci i puntini?", a: "Scegli A4 o Letter USA e apri il PDF. Stampa al 100% su carta dello stesso formato. La linea in basso deve misurare 50 mm. Le soluzioni sono in un file separato." },
            { q: "Queste schede per bambini sono davvero gratuite?", a: "Sì! Tutte le nostre schede unisci i puntini per bambini sono completamente gratuite da scaricare e stampare. Nessuna registrazione, nessun pagamento, nessuna filigrana. Sono destinate a uso personale ed educativo." },
            { q: "Cosa fare dopo queste schede per bambini?", a: "Una volta che tuo figlio è a suo agio con queste schede più semplici, prova le nostre schede di difficoltà media per la sfida successiva. Questa progressione graduale aiuta a costruire fiducia sviluppando le competenze di conteggio." },
            { q: "Gli insegnanti possono usare queste schede in classe?", a: "Assolutamente! Queste schede sono perfette per l'uso in classe. Gli insegnanti possono stamparle per i centri di matematica, il lavoro del mattino o come attività tranquilla." },
        ],
        ctaTitle: "Vuoi Schede Personalizzate?",
        ctaBody: "Usa il nostro generatore gratuito per creare puzzle unisci i puntini personalizzati da qualsiasi immagine. Perfetto per attività di apprendimento su misura!",
        ctaButton: "Prova il Generatore Gratuito",
        metaDescription: "Schede gratuite di unisci i puntini per bambini, facili e divertenti. Scarica in PDF o crea il tuo disegno personalizzato da una foto.",
    },
};

function getCopy(locale: string): LocaleCopy {
    return copy[locale] ?? copy.en;
}

function buildJsonLd(locale: string, c: LocaleCopy) {
    const base = "https://connectthedotsprintable.online";
    const path = locale === "en" ? "/connect-the-dots-1-to-10/" : `/${locale}/connect-the-dots-1-to-10/`;

    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${base}${path}`,
                name: `${c.h1Prefix} ${c.h1Highlight} ${c.h1Suffix}`,
                url: `${base}${path}`,
                description: c.metaDescription,
                inLanguage: locale,
                dateModified: locale === "it" || locale === "en" ? "2026-12-19" : "2026-07-15",
            },
            {
                "@type": "FAQPage",
                mainEntity: c.faqItems.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: c.breadcrumbHome, item: `${base}${locale === "en" ? "/" : `/${locale}/`}` },
                    { "@type": "ListItem", position: 2, name: c.breadcrumbCurrent, item: `${base}${path}` },
                ],
            },
        ],
    };
}

export default function ConnectDots1to10Content({ locale }: Props) {
    const c = getCopy(locale);
    const exact = locale === "it" || locale === "en";
    const printables = getEasyPrintables();
    const [showAll, setShowAll] = useState(false);
    const displayedPrintables = showAll ? printables : printables.slice(0, 8);
    const homeHref = locale === "en" ? "/" : `/${locale}/`;
    const jsonLd = buildJsonLd(locale, c);

    return (
        <main className="bg-slate-50 min-h-screen">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Breadcrumb */}
            <nav className="container mx-auto max-w-6xl px-4 pt-6 pb-2" aria-label="Breadcrumb">
                <ol className="flex items-center gap-2 text-sm text-gray-500">
                    <li><Link href={homeHref} className="hover:text-blue-600 transition-colors">{c.breadcrumbHome}</Link></li>
                    <li className="text-gray-300">/</li>
                    <li className="text-gray-800 font-medium">{c.breadcrumbCurrent}</li>
                </ol>
            </nav>

            <div className="container mx-auto max-w-6xl px-4 py-8">
                {/* Hero Section */}
                <header className="text-center mb-7">
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
                        {c.h1Prefix} <span className="text-blue-600">{c.h1Highlight}</span> {c.h1Suffix}
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                        {c.heroBody}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Star size={16} className="text-yellow-500" /> {c.badgeEasiest}</span>
                        <span className="flex items-center gap-1"><Printer size={16} /> {c.badgeInstant}</span>
                        <span className="flex items-center gap-1"><BookOpen size={16} /> {c.badgeAge}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-4">{c.paperNote}</p>
                </header>

                {exact && <FirstTen language={locale} />}

                {/* Keep the original gallery and destinations as an optional next step. */}
                <section className="mb-16">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{c.gridTitle}</h2>
                    <p className="text-gray-600 mb-6">{c.gridSub}</p>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {displayedPrintables.map((item, idx) => (
                            <PrintableCard key={item.id} item={item} priority={!exact && idx < 4} />
                        ))}
                    </div>

                    {printables.length > 8 && (
                        <div className="text-center mt-8">
                            <button
                                onClick={() => setShowAll(!showAll)}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-blue-600 text-blue-600 font-semibold rounded-full hover:bg-blue-50 transition-colors"
                            >
                                {showAll ? c.showLess : c.loadMore(printables.length - 8)}
                                <ChevronDown size={18} className={`transition-transform ${showAll ? "rotate-180" : ""}`} />
                            </button>
                        </div>
                    )}
                </section>

                {/* 教育价值 */}
                <section className="mb-16 bg-white rounded-2xl p-8 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <GraduationCap size={28} className="text-blue-600" />
                        <h2 className="text-2xl font-bold text-gray-900">{c.whyTitle}</h2>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                        <div>
                            <p className="text-gray-600 leading-relaxed mb-4">{c.whyPara1}</p>
                            <p className="text-gray-600 leading-relaxed">{c.whyPara2}</p>
                            <p className="text-xs text-gray-400 mt-4">
                                {c.sourceLabel}{" "}
                                <a
                                    href="https://research.aota.org/ajot/article/78/3/7803205080/25181/Quantifying-Coloring-Skills-Among-Preschoolers"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline inline-flex items-center gap-1"
                                >
                                    {c.sourceText}
                                    <ExternalLink size={11} />
                                </a>
                            </p>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-6">
                            <h3 className="font-semibold text-gray-800 mb-3">{c.skillsTitle}</h3>
                            <ul className="space-y-3">
                                {c.skills.map((skill, i) => {
                                    const [label, ...rest] = skill.split(":");
                                    return (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                                            <span className="text-gray-700"><strong>{label}:</strong>{rest.join(":")}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* 使用指南 */}
                <section className="mb-16">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">{c.howToTitle}</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {c.howToSteps.map((step, i) => (
                            <div key={i} className="bg-white rounded-xl p-6 text-center shadow-sm">
                                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">{i + 1}</div>
                                <h3 className="font-semibold text-gray-800 mb-2">{step.title}</h3>
                                <p className="text-sm text-gray-600">{step.body}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 内链区 */}
                <section className="mb-16 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">{c.nextTitle}</h2>
                    <p className="text-gray-600 mb-6">{c.nextBody}</p>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {c.nextLinks.map((link) => (
                            <Link key={link.href} href={link.href} className="bg-white rounded-xl p-4 hover:shadow-md transition-shadow group">
                                <h3 className="font-semibold text-blue-600 group-hover:underline">{link.title}</h3>
                                <p className="text-sm text-gray-600 mt-1">{link.desc}</p>
                            </Link>
                        ))}
                    </div>
                    <div className="mt-6 text-center">
                        <Link href={homeHref} className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:underline">
                            {c.generatorLink} <ArrowRight size={16} />
                        </Link>
                    </div>
                </section>

                {/* FAQ */}
                <section className="mb-16">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">{c.faqTitle}</h2>
                    <div className="space-y-3 max-w-3xl">
                        {c.faqItems.map((item, index) => (
                            <FAQItem key={index} question={item.q} answer={item.a} />
                        ))}
                    </div>
                </section>

                {/* Bottom CTA */}
                <section className="text-center bg-blue-600 text-white rounded-2xl p-8 md:p-12 mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold mb-3">{c.ctaTitle}</h2>
                    <p className="text-blue-100 mb-6 max-w-xl mx-auto">{c.ctaBody}</p>
                    <Link
                        href={homeHref}
                        className="inline-block px-8 py-4 bg-white text-blue-600 font-bold rounded-full hover:bg-yellow-400 hover:text-gray-900 transition transform hover:scale-105 shadow-lg"
                    >
                        {c.ctaButton}
                    </Link>
                </section>
            </div>
        </main>
    );
}
