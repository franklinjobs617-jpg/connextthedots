import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import SleighFlight from "@/components/advent/SleighFlight";
import CalendarExtras from "@/components/advent/CalendarExtras";
import "@/components/advent/winter.css";
import Calendar from "@/components/advent/Calendar";
import ChristmasRelay from "@/components/advent/ChristmasRelay";
import RelayLink from "@/components/advent/RelayLink";
import Download from "@/components/advent/Download";
import { calendarUrl, type AdventLocale } from "@/lib/advent/calendar";
import { siteConfig } from "@/lib/metadata";
import "./advent.css";

type Props={params:Promise<{locale:string}>};
function language(locale:string):AdventLocale {if(locale==="en"||locale==="es") return locale;notFound();}
const copy={
  en:{
    title:"Christmas Dot-to-Dot Advent Calendar",desc:"Connect a mystery ornament each day from December 1–24. Play on your phone or print the whole Advent tree with matching A4 and US Letter answer sheets.",
    intro:"Connect a mystery ornament each day. By Christmas Eve, you’ll have a whole tree to color.",
    print:"Print the Advent tree",jump:"Get the printable ↓", detail:"Page 1 is your tree poster. Pages 2–5 give you the same 24 ornaments in larger print, six per page. Print just page 1 to save paper, or choose a page for your class.",
    caption:"Puzzle preview · full tree",free:"Free for personal and classroom use. Print at 100% on matching paper.",
    collection:"Christmas printables", faq:"Playing and printing",
    questions:[["Can I start after December 1?","Yes. Choose today or any earlier December day. In December a new ornament opens at midnight on your device through Christmas Eve. Outside December, all 24 are available for practice."],["How do I finish a paper ornament?","Find the boxed day on the tree. Start at dot 1, follow the numbers in that ornament, then join its last dot back to 1. Lift your pencil before the next day. The answer sheets use the same points."],["What will a friend see?","A challenge link opens the same day’s puzzle on their device, with their own progress. Your finished picture and progress stay in your browser."]]},
  es:{
    title:"Calendario de Adviento de unir puntos",desc:"Descubre un adorno de Navidad cada día del 1 al 24 de diciembre. Juega en el móvil o imprime el árbol con sus soluciones en A4 o tamaño carta.",
    intro:"Une los puntos para descubrir un adorno cada día. En Nochebuena tendrás un árbol entero para colorear.",
    print:"Imprime el árbol de Adviento",jump:"Descargar el calendario ↓",detail:"La primera página es el árbol completo. Las páginas 2–5 traen los mismos 24 adornos en grande, seis por página. Puedes imprimir solo el árbol o elegir una página para tu clase.",
    caption:"Vista previa de la actividad · árbol completo",free:"Gratis para uso personal y escolar. Imprime al 100 % en el tamaño de papel elegido.",
    collection:"Dibujos de Navidad para imprimir",faq:"Cómo jugar e imprimir",
    questions:[["¿Puedo empezar si ya ha pasado el 1 de diciembre?","Sí. Elige el día de hoy o recupera uno anterior. Del 1 al 24 se abre un adorno cada medianoche según la hora de tu dispositivo. Fuera de diciembre puedes practicar con los 24."],["¿Cómo termino un adorno en papel?","Busca el día en el recuadro. Empieza en el punto 1 de ese adorno, sigue los números y vuelve al 1 para cerrarlo. Levanta el lápiz antes del siguiente. La solución tiene los mismos puntos."],["¿Qué verá la persona que reciba mi enlace?","Podrá abrir el reto del mismo día en su dispositivo y avanzar a su ritmo. El dibujo que has terminado y tu progreso se quedan en tu navegador."]]}
};
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const lang=language((await params).locale),c=copy[lang], base=siteConfig.baseUrl;
  const url=base+calendarUrl(lang), languages={en:base+calendarUrl("en"),es:base+calendarUrl("es"),"x-default":base+calendarUrl("en")};
  return {title:c.title+" | ConnectTheDotsPrintable",description:c.desc,alternates:{canonical:url,languages},openGraph:{title:c.title,description:c.desc,url,images:[base+`/advent-printables/tree-${lang}-A4-puzzle.png`]}};
}
export default async function Page({params}:Props){
  const lang=language((await params).locale),c=copy[lang];
  const faq={"@context":"https://schema.org","@type":"FAQPage",mainEntity:c.questions.map(([name,text])=>({"@type":"Question",name,acceptedAnswer:{"@type":"Answer",text}}))};
  return <main className="advent-page"><div className="advent-wrap">
    <div className="advent-top"><a href={lang==="es"?"/es/christmas-printables/":"/christmas-printables/"}>‹ {c.collection}</a><a href={calendarUrl(lang==="es"?"en":"es")} hrefLang={lang==="es"?"en":"es"}>{lang==="es"?"English":"Español"}</a></div>
    <header className="advent-intro winter-scene"><div><small className="winter-date">{lang==="es"?"1–24 DE DICIEMBRE":"DECEMBER 1–24"}</small><h1>{c.title}</h1><p>{c.intro}</p><nav><a className="winter-primary" href="#play">{lang==="es"?"Abrir el reto del día":"Open the daily puzzle"} →</a><RelayLink lang={lang} source="advent"/><a href="#print">{c.jump}</a></nav></div><SleighFlight lang={lang}/></header>
    <nav className="winter-index" aria-label={lang==="es"?"En esta página":"On this page"}>
      <a href="#doors">{lang==="es"?"Las 24 puertas":"The 24 doors"}</a><a href="#pairs">{lang==="es"?"Juego de parejas":"Ornament pairs"}</a><a href="#print">{lang==="es"?"Árbol para imprimir":"Printable tree"}</a></nav>
    <ChristmasRelay lang={lang}/>
    <Calendar lang={lang}/>
    <section id="print" className="advent-print"><div><h2>{c.print}</h2><p>{c.detail}</p>
      <div className="advent-pdfs">{(["A4","Letter"] as const).map(paper=><div key={paper}><Download lang={lang} paper={paper}/><Download lang={lang} paper={paper} answer/></div>)}</div><small>{c.free}</small></div>
      <figure><a aria-label={c.caption} href={`/advent-printables/tree-${lang}-A4-puzzle.png`}><Image alt={c.caption} src={`/advent-printables/tree-${lang}-A4-puzzle.png`} width={774} height={1095} unoptimized/></a><figcaption>{c.caption}</figcaption></figure></section>
    <CalendarExtras lang={lang}/>
    <section className="advent-faq"><h2>{c.faq}</h2>{c.questions.map(([q,a])=><div key={q}><h3>{q}</h3><p>{a}</p></div>)}</section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faq)}}/>
  </div></main>;
}
