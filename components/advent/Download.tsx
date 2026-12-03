"use client";
import { sendGAEvent } from "@next/third-parties/google";
import { pdfUrl, type AdventLocale } from "@/lib/advent/calendar";

export default function Download({lang,paper,answer=false,source="calendar"}: {lang:AdventLocale; paper:"A4"|"Letter"; answer?:boolean; source?:string}) {
  const es=lang==="es";
  return <a download href={pdfUrl(lang,paper,answer)} onClick={()=>sendGAEvent("event","advent_pdf_click",{language:lang,paper_size:paper,file_kind:answer?"answer":"puzzle",entry_source:source})}>
    {answer?(es?"Solución":"Answer key"):(es?"Actividad":"Puzzle")} · {es && paper==="Letter"?"Carta":paper} <span aria-hidden="true">↓</span>
  </a>;
}
