import type { AdventLocale } from "@/lib/advent/calendar";
import OrnamentPairs from "./OrnamentPairs";

export default function CalendarExtras({lang}:{lang:AdventLocale}) {
  const es=lang==="es", prefix=es?"/es":"";
  return <>
    <OrnamentPairs lang={lang}/>
    <section className="winter-table"><h2>{es?"Del árbol a la mesa":"From the tree to the craft table"}</h2>
      <div><article><h3>{es?"Un árbol para toda la clase":"One tree for the whole class"}</h3>
      <p>{es?"Cuelga la página 1. Reparte las páginas 2–5 entre cuatro mesas: cada grupo recibe seis adornos. Una pareja une los puntos y otra comprueba el resultado con la solución antes de colorear el árbol.":"Pin up page 1. Give pages 2–5 to four tables, six ornaments per table. Ask one child to join the dots and a partner to check the answer before they color that ornament on the shared poster."}</p>
      <a href="#print">{es?"Elegir el tamaño de papel":"Choose a paper size"} →</a></article>
      <article><h3>{es?"Una etiqueta para un regalo":"An ornament for someone’s gift"}</h3>
      <p>{es?"Termina un reto para obtener dos etiquetas con ese adorno. Escribe los nombres a mano y ata una al regalo. Quien lo reciba puede escanear el código y jugar al mismo reto.":"Finish any door to unlock a sheet of two matching gift tags. Write the names by hand and tie a tag with ribbon. The person opening the gift can scan its code to try your puzzle."}</p><a href="#play">{es?"Volver al reto":"Go to the puzzle"} →</a></article>
      <article><h3>{es?"¿Te quedan ganas de más?":"Ready for a longer puzzle?"}</h3>
      <p>{es?"El árbol de 40 puntos cabe en una sola hoja. Imprime también su solución, dobla la hoja para ocultarla y deja que otra persona compruebe el dibujo.":"Try the gift sleigh for an exact 1–100 challenge. For a two-person activity, choose the 104-dot candle window: take turns on its 12 separate paths and color it together."}</p>
      <a href={prefix+"/christmas-printables/#"+(es?"christmas-tree-40":"christmas-sleigh-100")}>{es?"Ver el árbol de 40 puntos":"Try the 100-dot sleigh"} →</a></article></div>
    </section>
  </>;
}
