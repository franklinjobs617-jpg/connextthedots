import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ItalianSequencePage, { italianSequenceCopy } from "@/components/ItalianSequencePage";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if ((await params).locale !== "it") notFound();
  const copy = italianSequenceCopy[20];
  const url = `https://connectthedotsprintable.online${copy.path}`;
  const image = "https://connectthedotsprintable.online/localized-printables/it/rocket-20/v1/rocket-20-it-A4-Puzzle.png";
  return { title: copy.title, description: copy.description, alternates: { canonical: url, languages: {} }, robots: { index: true, follow: true }, openGraph: { title: copy.title, description: copy.description, url, type: "website", images: [image] }, twitter: { card: "summary_large_image", title: copy.title, description: copy.description, images: [image] } };
}
export default async function Page({ params }: Props) {
  if ((await params).locale !== "it") notFound();
  return <ItalianSequencePage count={20} />;
}
