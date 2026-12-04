"use client";

import { useEffect, useRef } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { calendarUrl, type AdventLocale } from "@/lib/advent/calendar";
import SleighFlight from "./SleighFlight";
import RelayLink from "./RelayLink";
import "./winter.css";

export function offerAdvent(format: string) {
  return !window.dispatchEvent(new CustomEvent("ctd:export-ready", { cancelable: true, detail: format }));
}

export function HomeBanner({ lang }: { lang: AdventLocale }) {
  const es = lang === "es";
  const banner = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        sendGAEvent("event", "advent_invite_view", { language: lang, placement: "home" });
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    if (banner.current) observer.observe(banner.current);
    return () => observer.disconnect();
  }, [lang]);
  return <div className="winter-home-frame"><a className="winter-home" ref={banner} href={calendarUrl(lang) + "?from=home"} onClick={() => sendGAEvent("event", "advent_invite_click", { language: lang, placement: "home" })}>
      <span className="winter-home-copy"><small>{es ? "1–24 DE DICIEMBRE" : "DECEMBER 1–24"}</small>
        <strong>{es ? "El árbol de Adviento" : "The Advent Tree"}</strong>
        <span>{es ? "Une los puntos y descubre un adorno cada día." : "Connect the dots to unwrap a new ornament each day."}</span>
        <b>{es ? "Abrir el reto del día" : "Open the daily puzzle"} <span aria-hidden="true">→</span></b></span>
    </a><SleighFlight lang={lang}/><RelayLink lang={lang} source="home" className="winter-home-relay"/></div>;
}
export default function HomeInvite({ lang }: { lang: AdventLocale }) {
  const es = lang === "es";
  const dialog = useRef<HTMLDialogElement>(null);
  const seen = useRef(false);
  const track = (action: string, placement: string) => sendGAEvent("event", "advent_invite_" + action, { language: lang, placement });
  useEffect(() => {
    function afterExport(e: Event) {
      const el = dialog.current;
      if (!el) return;
      if (el.open) { e.preventDefault(); return; }
      const key = "ctd-advent-invite-" + new Date().getFullYear();
      let previouslyShown = seen.current;
      try { previouslyShown ||= sessionStorage.getItem(key) === "1"; } catch {}
      if (previouslyShown || new Date().getMonth() !== 11) return;
      el.showModal();
      e.preventDefault();
      seen.current = true;
      try { sessionStorage.setItem(key, "1"); } catch {}
      sendGAEvent("event", "advent_invite_view", { language: lang, placement: "download", file_format: (e as CustomEvent<string>).detail });
    }
    window.addEventListener("ctd:export-ready", afterExport);
    return () => window.removeEventListener("ctd:export-ready", afterExport);
  }, [lang]);
  return <>
    <dialog ref={dialog} className="winter-dialog" aria-labelledby="winter-invite-title" onClose={() => track("close", "download")} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className="winter-dialog-art" aria-hidden="true"/>
      <div className="winter-dialog-body"><small>{es ? "Tu archivo está listo" : "Your file is ready"}</small>
        <h2 id="winter-invite-title">{es ? "Abre tu adorno del día" : "Unwrap your ornament for today"}</h2>
        <p>{es ? "Ya puedes abrir el archivo que has generado. ¿Quieres unir unos puntos más? Te espera una sorpresa en el árbol de Adviento." : "Your worksheet is ready to use. For one more puzzle, open a door on the Advent tree and see what’s hiding inside."}</p>
        <a href={calendarUrl(lang) + "?from=download"} onClick={() => track("click", "download")}>{es ? "Jugar al calendario" : "Play the Advent calendar"} →</a>
        <button type="button" onClick={() => dialog.current?.close()}>{es ? "Seguir aquí" : "Stay here"}</button>
      </div>
    </dialog>
  </>;
}
