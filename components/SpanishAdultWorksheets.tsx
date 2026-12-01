import Link from "next/link";
import { WorksheetCard } from "@/components/LocalizedWorksheetCards";
import type { PrintableItem } from "@/lib/printables-data";
import owl from "@/public/localized-printables/es/tufted-owl-study-207/v1/manifest-fragment.json";

const owlParts = {
  "body and ear tufts": "Cuerpo y penachos",
  "left facial disc": "Disco facial izquierdo",
  "right facial disc": "Disco facial derecho",
  "left eye": "Ojo izquierdo",
  "right eye": "Ojo derecho",
  beak: "Pico",
  "left flight feathers": "Plumas del ala izquierda",
  "right flight feathers": "Plumas del ala derecha",
  "breast chevrons": "Dibujos en V del pecho",
  "lower plumage": "Plumaje inferior",
};

const faq = [
  {
    question: "¿Dónde consigo un PDF de unir puntos para adultos?",
    answer: "Puedes descargar aquí el búho de 207 puntos en español. La ficha y su solución son PDF separados, disponibles en A4 y en Carta (EE. UU.). La descarga es gratuita para uso personal y educativo, sin cuenta.",
  },
  {
    question: "¿Hay que unir el punto 207 con el 1?",
    answer: "No. Levanta el lápiz al terminar cada tramo. Si aparece C, cierra ese tramo uniendo su último punto con el primero. Si aparece O, detente en el último punto. La ficha tiene seis tramos cerrados y cuatro abiertos.",
  },
  {
    question: "¿Cómo imprimo para que se lean bien los números?",
    answer: "Elige el PDF del mismo tamaño que tu papel. Imprime en vertical a tamaño real (100 %). La línea de control debe medir 50 mm y los números del búho están impresos a 9 puntos tipográficos.",
  },
  {
    question: "¿Qué ficha puedo elegir si prefiero una secuencia continua?",
    answer: "Las fichas en español del 1 al 100 tienen una sola secuencia. Puedes elegir un elefante, un globo aerostático o un caballito de mar, con soluciones en los dos formatos de papel.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: "es",
  mainEntity: faq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function SpanishAdultWorksheets({ featuredItems }: { featuredItems: PrintableItem[] }) {
  const defaultPdf = owl.exports.find(file => file.paper === "A4" && file.kind === "Puzzle")!.pdf;

  return (
    <main lang="es" className="bg-slate-50 text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 md:py-10">
        <nav aria-label="Ruta de navegación" className="flex flex-wrap gap-2 text-sm text-slate-700">
          <Link className="underline underline-offset-2" href="/es/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <Link className="underline underline-offset-2" href="/es/printable-connect-the-dots/">Fichas para imprimir</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Adultos</span>
        </nav>
        <div className="mt-6 grid items-start gap-7 lg:grid-cols-2 lg:gap-12">
          <header className="pb-1 lg:pt-6">
            <h1 lang="en" className="text-base font-semibold text-slate-700">Connect the Dots for Adults</h1>
            <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Unir puntos para adultos</h2>
            <p className="mt-4 max-w-lg text-lg leading-8 text-slate-700">Descubre un búho al unir 207 puntos en 10 tramos. Descarga la ficha en español, imprímela y guarda el PDF de la solución para comprobar cada detalle al terminar.</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a href={defaultPdf} download className="rounded-lg bg-brand-blue px-4 py-3 font-semibold text-white">Descargar ficha A4 en PDF</a>
              <a href="#tufted-owl-study-207" className="rounded-lg border border-brand-blue px-4 py-3 font-semibold text-brand-blue">Ver ficha y solución</a>
            </div>
            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600">Gratis y sin registro. Puedes imprimir para uso personal o educativo. <Link className="underline underline-offset-2" href="/es/terms/">Términos del servicio</Link></p>
          </header>
          <WorksheetCard
            sheet={owl}
            language="es"
            prioritizePreview
            segmentLabels={owlParts}
            instructions="Elige A4 o Carta. Cambia entre ficha y solución para comparar ambas vistas. Toca la imagen para verla a tamaño completo."
          />
        </div>
        <section aria-labelledby="owl-print-instructions" className="mt-9 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 id="owl-print-instructions" className="text-2xl font-bold">Cómo imprimir y resolver el búho</h2>
          <ol className="mt-4 max-w-4xl list-decimal space-y-3 pl-5 leading-7 text-slate-700">
            <li>Elige el PDF que coincida con tu papel e imprime en vertical, a tamaño real (100 %). Mide la línea de control de 50 mm.</li>
            <li>Une los números en orden dentro de un tramo. Por ejemplo, une del 1 al 76 para dibujar el contorno del cuerpo y los penachos.</li>
            <li>Si el tramo está marcado con C, une su último punto con el primero. Si está marcado con O, detente al llegar al último punto.</li>
            <li>Levanta el lápiz antes de empezar el tramo siguiente. Al terminar, abre la solución del mismo formato y compara las líneas.</li>
          </ol>
        </section>
        <section aria-labelledby="spanish-adult-faq" className="mt-9">
          <h2 id="spanish-adult-faq" className="text-2xl font-bold">Preguntas frecuentes</h2>
          <dl className="mt-4 grid gap-4 md:grid-cols-2">
            {faq.map(({ question, answer }) => (
              <div key={question} className="rounded-xl border border-slate-200 bg-white p-5">
                <dt className="font-bold">{question}</dt>
                <dd className="mt-2 leading-7 text-slate-700">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="spanish-adult-related" className="mt-9 border-t border-slate-200 pt-6">
          <h2 id="spanish-adult-related" className="text-xl font-bold">Más dibujos para unir puntos</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 [&_a]:text-brand-blue [&_a]:underline [&_a]:underline-offset-2">
            <li><Link href="/es/connect-the-dots-1-to-100/">Tres fichas del 1 al 100 con solución</Link></li>
            <li><Link href="/es/printable-connect-the-dots/">Todas las fichas para imprimir</Link></li>
            <li><Link href="/es/">Crear una ficha con una imagen</Link></li>
            {featuredItems.map(item => (
              <li key={item.id}><Link href={item.detailPage} hrefLang="en"><span lang="en">{item.title}</span> (referencia en inglés)</Link></li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
