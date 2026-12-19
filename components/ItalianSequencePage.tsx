import ClassroomHundredPack from "@/components/ClassroomHundredPack";
import Link from "next/link";
import ItalianSequenceDownloads from "@/components/ItalianSequenceDownloads";
import { localizedHundred } from "@/lib/hundred-dot-additions";
import hundred from "@/public/localized-printables/manifest.json";
import twenty from "@/public/localized-printables/it/sequence-20-manifest.json";

export const italianSequenceCopy = {
  20: { title: "Unisci i puntini da 1 a 20 da stampare: PDF gratis", description: "Due schede con esattamente 20 puntini: razzo e pesce. Anteprima della scheda e della soluzione, PDF gratuiti in A4 e Letter USA, senza registrazione.", h1: "Unisci i puntini da 1 a 20 da stampare", intro: "Scegli il razzo o il pesce: ogni disegno ha esattamente 20 punti numerati, dall’1 al 20. Scarica la scheda e tieni la soluzione separata. Non serve un account.", count: 2, label: "14 pt", path: "/it/connect-the-dots-1-to-20/" },
  100: { title: "Unisci i puntini da 1 a 100 da stampare: PDF gratis", description: "Tre schede con esattamente 100 puntini: elefante, mongolfiera e cavalluccio marino. PDF in italiano, A4 e Letter USA, con anteprime e soluzioni separate.", h1: "Unisci i puntini da 1 a 100 da stampare", intro: "Scegli tra sei disegni, dalla tartaruga marina al razzo. Ogni scheda contiene tutti i numeri dall’1 al 100, una volta ciascuno. Scarica il PDF in italiano e la soluzione corrispondente, senza registrazione.", count: 6, label: "9 pt", path: "/it/connect-the-dots-1-to-100/" },
} as const;

export default function ItalianSequencePage({ count }: { count: 20 | 100 }) {
  const copy = italianSequenceCopy[count];
  const other = count === 20 ? 100 : 20;
  const faqs = [
    { q: `Ogni scheda ha davvero ${count} puntini?`, a: `Sì. I numeri da 1 a ${count} compaiono una sola volta. Collega i numeri in ordine, poi unisci ${count} a 1 per chiudere il contorno. I dettagli interni sono già disegnati.` },
    { q: "Come scarico la scheda senza vedere la soluzione?", a: "Scegli il formato e usa il pulsante Scarica Scheda PDF. La soluzione ha un pulsante separato; puoi controllarla anche dal menu Anteprima senza scaricarla." },
    { q: "Posso stampare su A4 o Letter?", a: `Sì. Scegli il formato prima di scaricare e seleziona dimensioni effettive / 100% nella finestra di stampa. I numeri sono di ${copy.label}. La linea di controllo deve misurare 50 mm. Non adattare automaticamente la pagina.` },
    { q: "Posso usare queste schede a scuola?", a: "Il download e la stampa sono gratuiti per uso personale e didattico. Per l’uso commerciale occorre un’autorizzazione scritta. Non è richiesta la registrazione." },
  ];
  const sheets = count === 20 ? twenty : [...hundred.filter(sheet => sheet.locale === "it" && sheet.count === 100), ...localizedHundred("it")];
  const schema = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: copy.h1, description: count === 100 ? copy.intro : copy.description, url: `https://connectthedotsprintable.online${copy.path}`, inLanguage: "it", mainEntity: { "@type": "ItemList", numberOfItems: copy.count, itemListElement: sheets.map((sheet, i) => ({ "@type": "ListItem", position: i + 1, name: `${sheet.title} — ${count} punti`, url: `https://connectthedotsprintable.online${copy.path}#${sheet.id}` })) } },
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "it", mainEntity: faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return <main lang="it" className="bg-slate-50 text-slate-900"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <nav aria-label="Percorso" className="text-sm text-brand-blue"><Link href="/it/">Home</Link> / <Link href="/it/printable-connect-the-dots/">Schede da stampare</Link> / Da 1 a {count}</nav>
    <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-brand-purple">{copy.count} disegni originali · PDF in italiano</p>
    <h1 className="mt-3 max-w-4xl text-3xl font-extrabold leading-tight md:text-5xl">{copy.h1}</h1>
    <p className="mt-5 max-w-3xl text-lg leading-8">{copy.intro}</p>
    <a href="#sequence-downloads" className="mt-5 inline-flex rounded-lg bg-brand-blue px-5 py-3 font-semibold text-white">Scegli e scarica le schede ↓</a>
    {count === 100 && <ClassroomHundredPack language="it" />}
    <ItalianSequenceDownloads count={count} />
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="sequence-print">
      <h2 id="sequence-print" className="text-2xl font-bold">Come completare e stampare la scheda</h2>
      <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7"><li>Scegli il disegno e il formato della carta. Controlla l’anteprima prima del download.</li><li>Apri il PDF e stampa al 100%, sul formato selezionato. Conserva la soluzione per il confronto finale.</li><li>Parti da 1 e cerca il numero successivo, non il punto più vicino. Dopo {count}, torna al punto 1.</li><li>Controlla il risultato con la soluzione della stessa figura e dello stesso formato. Puoi colorare il disegno finito.</li></ol>
      <p className="mt-5 text-sm leading-6 text-slate-600">Stampa fisica e risoluzione umana completa indipendente: non testate. Età consigliata, difficoltà e tempo di completamento non sono misurati.</p>
    </section>
    <section className="mt-10" aria-labelledby="sequence-faq"><h2 id="sequence-faq" className="text-2xl font-bold">Domande frequenti</h2><div className="mt-5 space-y-4">{faqs.map(f => <article key={f.q} className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-bold">{f.q}</h3><p className="mt-2 leading-7 text-slate-700">{f.a}</p></article>)}</div></section>
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="sequence-related"><h2 id="sequence-related" className="text-2xl font-bold">Scegli un’altra attività</h2><ul className="mt-4 space-y-3 text-brand-blue underline"><li><Link href={`/it/connect-the-dots-1-to-${other}/`}>Unisci i puntini da 1 a {other}</Link></li><li><Link href="/it/printable-connect-the-dots/">Tutte le schede: scegli per disegno e sequenza</Link></li><li><Link href="/it/connect-the-dots-for-adults/">Per adulti: gufo con 207 punti in 10 segmenti</Link></li><li><Link href="/it/">Crea una scheda da una tua immagine</Link></li></ul></section>
  </div></main>;
}
