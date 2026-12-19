import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import CompassWorksheet from "@/components/CompassWorksheet";
import { siteConfig } from "@/lib/metadata";

const title = "Points à relier de 1 à 300 à imprimer – PDF avec corrigé";
const description = "Dessine une rose des vents en reliant 300 points d’un seul trait. Télécharge la fiche gratuite en A4 ou US Letter et son corrigé séparé.";
const url = siteConfig.baseUrl + "/fr/connect-the-dots-1-to-300/";
const image = siteConfig.baseUrl + "/compass-300/v1/fr-A4-puzzle.png";
type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() { return [{ locale: "fr" }]; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if ((await params).locale !== "fr") notFound();
  return {
    title, description, alternates: { canonical: url, languages: {} }, robots: { index: true, follow: true },
    openGraph: { title, description, url, images: [image], locale: "fr_FR", type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function Page({ params }: Props) {
  if ((await params).locale !== "fr") notFound();
  const schema = {
    "@context": "https://schema.org", "@type": "LearningResource", name: title, description,
    url, image, inLanguage: "fr", isAccessibleForFree: true, learningResourceType: "Fiche à imprimer",
  };
  return <main className="bg-[#f8faf9] pb-12 text-slate-900">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <header className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
      <nav aria-label="Fil d’Ariane" className="flex flex-wrap gap-2 text-sm text-teal-800">
        <Link href="/fr/" className="underline">Accueil</Link> / <Link href="/fr/printable-connect-the-dots/" className="underline">Fiches à imprimer</Link> / 300 points
      </nav>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Points à relier de 1 à 300 à imprimer</h1>
      <p className="mt-2 max-w-3xl leading-7 text-slate-700">Télécharge la fiche sans inscription. Le corrigé est dans un autre PDF, pour garder la surprise jusqu’au dernier point.</p>
    </header>
    <CompassWorksheet language="fr" />
    <section className="mx-auto max-w-6xl px-4 sm:px-6">
      <h2 className="text-2xl font-bold">Comment réussir les 16 pointes de la rose des vents ?</h2>
      <div className="mt-4 grid gap-5 leading-7 text-slate-700 md:grid-cols-3">
        <div><h3 className="font-bold text-slate-900">Deux points sont très proches. Lequel choisir ?</h3><p>Au sommet, le 300 se trouve à côté du 2. Commence par relier le 1 au 2, sur la droite. Tu reviendras par la gauche à la fin du dessin.</p></div>
        <div><h3 className="font-bold text-slate-900">Faut-il relier les lettres au centre ?</h3><p>Non. La petite boussole est déjà dessinée. Les lettres N, E, S et O indiquent les quatre directions. Relie seulement les points numérotés du contour.</p></div>
        <div><h3 className="font-bold text-slate-900">Les chiffres sont trop petits à l’impression ?</h3><p>Choisis le PDF adapté au papier et imprime une page par feuille, sans réduction. Pour agrandir les chiffres de 9 points, imprime la fiche A4 sur une feuille A3 à 141 %.</p></div>
      </div>
      <p className="mt-7 rounded-2xl bg-white p-5 leading-7">Tu préfères dessiner par étapes ? <Link className="font-semibold text-teal-800 underline" href="/fr/connect-the-dots-for-adults/#fiches-adultes">Essaie le hibou de 207 points ou l’observatoire de 202 points</Link>. Ces deux fiches indiquent où lever le crayon.</p>
    </section>
  </main>;
}
