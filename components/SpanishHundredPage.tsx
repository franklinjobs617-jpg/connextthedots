import ClassroomHundredPack from "@/components/ClassroomHundredPack";
import Link from "next/link";
import SpanishHundredDownloads from "@/components/SpanishHundredDownloads";
import { localizedHundred } from "@/lib/hundred-dot-additions";
import worksheets from "@/public/localized-printables/manifest.json";

export const spanishHundredCopy = {
  title: "Unir puntos del 1 al 100 para imprimir: PDF gratis",
  description: "Tres fichas para unir puntos del 1 al 100: elefante, globo aerostático y caballito de mar. PDF en español, A4 y Carta, con vistas previas y soluciones.",
  h1: "Unir puntos del 1 al 100 para imprimir",
  path: "/es/connect-the-dots-1-to-100/",
};

export default function SpanishHundredPage() {
  const copy = spanishHundredCopy;
  const sheets = [...worksheets.filter(sheet => sheet.locale === "es" && sheet.count === 100), ...localizedHundred("es")];
  const faqs = [
    { q: "¿Cada ficha tiene exactamente 100 puntos?", a: "Sí. Cada dibujo contiene los números del 1 al 100, una sola vez cada uno. Únelos en orden y termina uniendo el 100 con el 1 para cerrar el contorno. Algunos detalles interiores ya están dibujados." },
    { q: "¿Cómo descargo la ficha sin ver la solución?", a: "Elige el papel y pulsa Descargar Ficha PDF. La solución tiene un botón independiente. Si necesitas comprobarla antes, selecciona Solución en el menú Vista previa." },
    { q: "¿Puedo imprimir en A4 y en tamaño Carta?", a: "Sí. Selecciona A4 o Carta (EE. UU.) antes de descargar. Imprime en vertical, a tamaño real / 100 %, sin ajustar a la página. Los números miden 9 pt a esa escala y la línea de control del PDF debe medir 50 mm." },
    { q: "¿Son gratis y puedo usarlas en clase?", a: "La descarga y la impresión son gratuitas para uso personal y educativo, sin registro. El uso comercial requiere permiso previo por escrito. Puedes descargar la ficha y guardar la solución para revisarla después." },
  ];
  const schema = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: copy.h1, description: "Seis fichas del 1 al 100 en A4 y Carta con soluciones separadas.", url: `https://connectthedotsprintable.online${copy.path}`, inLanguage: "es", mainEntity: { "@type": "ItemList", numberOfItems: sheets.length, itemListElement: sheets.map((sheet, i) => ({ "@type": "ListItem", position: i + 1, name: `${sheet.title} — 100 puntos`, url: `https://connectthedotsprintable.online${copy.path}#${sheet.id}` })) } },
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "es", mainEntity: faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return <main lang="es" className="bg-slate-50 text-slate-900"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <nav aria-label="Ruta de navegación" className="text-sm text-brand-blue"><Link href="/es/">Inicio</Link> / <Link href="/es/printable-connect-the-dots/">Fichas para imprimir</Link> / Del 1 al 100</nav>
    <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-brand-purple">6 dibujos originales · PDF en español</p>
    <h1 className="mt-3 max-w-4xl text-3xl font-extrabold leading-tight md:text-5xl">{copy.h1}</h1>
    <p className="mt-5 max-w-3xl text-lg leading-8">Elige entre seis dibujos, desde una tortuga marina hasta un cohete. Cada ficha tiene exactamente 100 puntos numerados y una solución separada. Descarga el PDF en español, en A4 o Carta, sin crear una cuenta.</p>
    <a href="#hundred-downloads" className="mt-5 inline-flex rounded-lg bg-brand-blue px-5 py-3 font-semibold text-white">Ver dibujos y descargar PDF ↓</a>
    <ClassroomHundredPack language="es" />
    <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
      <Link prefetch={false} href="/es/christmas-printables/#christmas-gingerbread-house" className="font-semibold text-emerald-900 underline">Casa de jengibre de Navidad · une del 1 al 100</Link>
      <span className="ml-2 text-sm text-slate-700">Ficha y solución en español, en A4 y Carta.</span>
    </p>
    <SpanishHundredDownloads />
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="hundred-print">
      <h2 id="hundred-print" className="text-2xl font-bold">Cómo completar e imprimir las fichas</h2>
      <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7"><li>Elige el dibujo y el tamaño del papel. La vista previa muestra el PDF correspondiente; puedes alternar entre ficha y solución.</li><li>Descarga la ficha y abre el PDF. Selecciona el mismo papel en la impresora e imprime a tamaño real / 100 %. Comprueba que la línea de control mide 50 mm.</li><li>Empieza por el 1 y busca el número siguiente, no el punto más cercano. Sigue hasta el 100 y une el 100 con el 1. Los detalles interiores ya dibujados no añaden puntos a la secuencia.</li><li>Compara tu dibujo con la solución del mismo tamaño. Después puedes colorearlo o volver a imprimir la ficha.</li></ol>
      <p className="mt-5 text-sm leading-6 text-slate-600">Impresión física y resolución humana completa independiente: no probadas. Dificultad, edad recomendada y tiempo de resolución: no medidos.</p>
    </section>
    <section className="mt-10" aria-labelledby="hundred-faq"><h2 id="hundred-faq" className="text-2xl font-bold">Preguntas frecuentes</h2><div className="mt-5 space-y-4">{faqs.map(f => <article key={f.q} className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-bold">{f.q}</h3><p className="mt-2 leading-7 text-slate-700">{f.a}</p></article>)}</div></section>
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="hundred-related"><h2 id="hundred-related" className="text-2xl font-bold">Más actividades para imprimir</h2><ul className="mt-4 space-y-3 text-brand-blue underline"><li><Link href="/es/printable-connect-the-dots/">Explorar la colección de fichas en español</Link></li><li><Link href="/es/">Crear una ficha a partir de tu propia imagen</Link></li></ul><p className="mt-5 text-sm leading-6 text-slate-600">© 2026 ConnectTheDotsPrintable.online. Descarga e impresión gratuitas para uso personal y educativo. El uso comercial requiere permiso previo por escrito. <Link href="/es/terms/" className="underline">Términos del servicio</Link>.</p></section>
  </div></main>;
}
