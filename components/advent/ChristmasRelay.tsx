"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, Gift, Star, TreePine } from "lucide-react";
import { sendGAEvent } from "@next/third-parties/google";
import { ornaments, type AdventLocale } from "@/lib/advent/calendar";
import { readRelay, relayLink, relayPuzzles, relaySource, type RelayStage } from "@/lib/advent/relay";
import OrnamentPuzzle from "./OrnamentPuzzle";
import RelayArtwork from "./RelayArtwork";

const copy = {
  en: {
    title: "Light the tree with friends",
    started: "Connect one short puzzle, hang its ornament, then pass the tree to a friend. After three turns, the star lights up.",
    invited: "A friend sent you this tree. Join the dots to hang the next ornament.",
    progress: "ornaments hung",
    tap: (dot: number) => `Tap dot ${dot}.`,
    hung: "Your ornament is on the tree. Send this link to the next person.",
    finished: "You lit the Christmas tree!",
    reward: "Save your Christmas card or send the finished tree back to your friends.",
    share: "Pass the tree to a friend",
    shareFinished: "Send the finished tree",
    save: "Save Christmas card",
    cardTitle: "We lit the Christmas tree!",
    cardSubtitle: "Three puzzles. One tree.",
    link: "Link for your friend",
    copied: "Link copied. Paste it into a chat.",
    manual: "Copy the link below and send it to a friend.",
    invalid: "This tree link is incomplete. You can start a new tree below.",
    newTree: "Start a new tree",
    daily: "Play the daily puzzle",
    gift: "A Christmas tree to finish together",
    message: (n: number) => `Our tree has ${n} of 3 ornaments. Join the dots to hang the next one!`,
    finishedMessage: "We solved three puzzles and lit our Christmas tree!",
    error: "The card could not be saved. Please try again.",
  },
  es: {
    title: "Enciende el árbol con amigos",
    started: "Une los puntos, cuelga el adorno y pasa el árbol a un amigo. Tras tres turnos se encenderá la estrella.",
    invited: "Alguien te ha enviado este árbol. Une los puntos para colgar el siguiente adorno.",
    progress: "adornos colgados",
    tap: (dot: number) => `Toca el punto ${dot}.`,
    hung: "Tu adorno ya está en el árbol. Pásale el enlace a otra persona.",
    finished: "¡Habéis encendido el árbol!",
    reward: "Guarda la postal o envíales el árbol terminado a tus amigos.",
    share: "Pasar el árbol a un amigo",
    shareFinished: "Enviar el árbol terminado",
    save: "Guardar postal de Navidad",
    cardTitle: "¡Hemos encendido el árbol!",
    cardSubtitle: "Tres retos. Un árbol.",
    link: "Enlace para compartir",
    copied: "Enlace copiado. Pégalo en un chat.",
    manual: "Copia el enlace y envíaselo a un amigo.",
    invalid: "El enlace del árbol está incompleto. Puedes empezar otro.",
    newTree: "Empezar otro árbol",
    daily: "Jugar al reto del día",
    gift: "Un árbol de Navidad para terminar juntos",
    message: (n: number) => `Ya hay ${n} de 3 adornos. ¡Une los puntos para colgar el siguiente!`,
    finishedMessage: "¡Hemos resuelto tres retos y encendido el árbol de Navidad!",
    error: "No se ha podido guardar la postal. Vuelve a intentarlo.",
  },
};

type Relay = NonNullable<ReturnType<typeof readRelay>>;
type Session = Relay & { source: string; step: number };
const storageKey = (relay: Relay) => `ctd-tree-relay:${relay.id}:${relay.stage}`;
const puzzle = (stage: RelayStage) => ornaments[relayPuzzles[Math.min(stage, 2)]];

function send(name: string, lang: AdventLocale, session: Session, extra = {}) {
  sendGAEvent("event", `christmas_relay_${name}`, {
    language: lang, entry_source: session.source, destination: "tree_relay",
    invite_wave: session.stage, ...extra,
  });
}

function makeTree() {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(6)), n => n.toString(16).padStart(2, "0")).join("");
  history.replaceState(history.state, "", `#tree-relay=${id}.0`);
  return { id, stage: 0 } as const;
}

function savedStep(relay: Relay) {
  try {
    const value = Number(localStorage.getItem(storageKey(relay)));
    if (Number.isInteger(value) && value > 0) return Math.min(value, puzzle(relay.stage).points.length);
  } catch { /* The puzzle still works without storage. */ }
  return 0;
}

async function saveCard(svg: SVGSVGElement, title: string, subtitle: string) {
  const artwork = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = artwork;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1080;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    const background = context.createLinearGradient(0, 0, 1080, 1080);
    background.addColorStop(0, "#173b44");
    background.addColorStop(1, "#0a2928");
    context.fillStyle = background;
    context.fillRect(0, 0, 1080, 1080);
    context.strokeStyle = "#e7be77";
    context.lineWidth = 4;
    context.strokeRect(33, 33, 1014, 1014);
    context.textAlign = "center";
    context.fillStyle = "#fff4cd";
    context.font = "bold 64px Georgia";
    context.fillText(title, 540, 146, 925);
    context.drawImage(image, 236, 177, 608, 646);
    context.font = "40px Georgia";
    context.fillText(subtitle, 540, 892);
    context.fillStyle = "#efc681";
    context.font = "25px system-ui";
    context.fillText("ConnectTheDotsPrintable.online", 540, 970);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(file => file ? resolve(file) : reject(new Error("Could not render the card")), "image/png")
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "christmas-tree-relay.png";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  } finally {
    URL.revokeObjectURL(artwork);
  }
}

export default function ChristmasRelay({ lang }: { lang: AdventLocale }) {
  const c = copy[lang];
  const [session, setSession] = useState<Session | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [message, setMessage] = useState("");
  const [shownLink, setShownLink] = useState("");
  const sessionRef = useRef<Session | null>(null);
  const panel = useRef<HTMLElement>(null);
  const artworkRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    function sync() {
      const hash = location.hash;
      const relay = hash === "#tree-relay" ? makeTree() : readRelay(hash);
      const previous = sessionRef.current;
      if (relay && previous?.id === relay.id && previous.stage === relay.stage) return;
      const next = relay
        ? { ...relay, step: savedStep(relay), source: relay.stage ? "share" : relaySource(location.search) }
        : null;
      sessionRef.current = next;
      setSession(next);
      setInvalid(!relay && hash.startsWith("#tree-relay="));
      setMessage("");
      setShownLink("");
      if (!next) return;
      const openKey = `${storageKey(next)}:opened`;
      try {
        if (sessionStorage.getItem(openKey)) return;
        sessionStorage.setItem(openKey, "1");
      } catch { /* Record the current visit if session storage is unavailable. */ }
      send("open", lang, next);
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [lang]);

  const activeRelay = session?.id;
  const activeStage = session?.stage;
  useEffect(() => {
    if (activeRelay || invalid) panel.current?.scrollIntoView({ block: "start" });
  }, [activeRelay, activeStage, invalid]);

  if (!session && !invalid) return null;

  function connect(index: number) {
    const current = sessionRef.current;
    if (!current || current.stage === 3) return;
    const total = puzzle(current.stage).points.length;
    if (current.step >= total) return;
    if (index !== current.step) {
      setMessage(c.tap(current.step + 1));
      return;
    }
    if (!current.step) send("start", lang, current);
    const next = { ...current, step: current.step + 1 };
    sessionRef.current = next;
    setSession(next);
    setMessage("");
    try { localStorage.setItem(storageKey(next), String(next.step)); } catch {}
    if (next.step === total) send("complete", lang, next);
  }

  async function share(current: Session, outgoing: RelayStage) {
    const url = relayLink(lang, location.origin, current.id, outgoing);
    const text = outgoing === 3 ? c.finishedMessage : c.message(outgoing);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: c.gift, text, url });
        send("share", lang, current, { method: "native", outgoing_wave: outgoing });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    setShownLink(url);
    try {
      await navigator.clipboard.writeText(url);
      setMessage(c.copied);
      send("share", lang, current, { method: "copy", outgoing_wave: outgoing });
    } catch {
      setMessage(c.manual);
    }
  }

  async function download(current: Session) {
    if (!artworkRef.current) return;
    try {
      await saveCard(artworkRef.current, c.cardTitle, c.cardSubtitle);
      send("card_download", lang, current);
    } catch {
      setMessage(c.error);
    }
  }

  const art = session ? puzzle(session.stage) : null;
  const done = Boolean(session && art && session.step === art.points.length);
  const count = (session ? Math.min(3, session.stage + Number(done)) : 0) as RelayStage;
  const finished = count === 3;

  return (
    <section className="christmas-relay" id="tree-relay" aria-labelledby="tree-relay-title" ref={panel}>
      <div className="relay-panel">
        <h2 id="tree-relay-title">{finished ? c.finished : c.title}</h2>
        <p>{finished ? c.reward : !session ? c.invalid : done ? c.hung : session.stage ? c.invited : c.started}</p>
        {session && art && !done && !finished && <>
          <p className="advent-prompt relay-prompt" aria-live="polite">{c.tap(session.step + 1)}</p>
          <OrnamentPuzzle lang={lang} points={art.points} step={session.step} ready onConnect={connect}/>
        </>}
        {session && (done || finished) &&
          <div className="relay-actions">
            <button className="winter-primary" type="button" onClick={() => share(session, count)}>
              {finished ? <Star size={17} aria-hidden="true"/> : <Gift size={17} aria-hidden="true"/>}
              {finished ? c.shareFinished : c.share}
            </button>
            {finished && <button className="relay-save" type="button" onClick={() => download(session)}>
              <Download size={17} aria-hidden="true"/>{c.save}
            </button>}
          </div>}
        {shownLink && <input className="advent-share" aria-label={c.link} readOnly value={shownLink}
          onFocus={event => event.currentTarget.select()}
          onCopy={() => session && send("share", lang, session, { method: "manual_copy", outgoing_wave: count })}/>}
        <p role="status" className="advent-status">{message}</p>
        <nav className="relay-nav">
          {(!session || finished) && <a href="#tree-relay">{c.newTree} <ArrowUpRight size={14} aria-hidden="true"/></a>}
          <a href="#play">{c.daily} →</a>
        </nav>
      </div>
      <div className={`relay-forest${finished ? " relay-forest-lit" : ""}`}>
        <span className="relay-count" aria-live="polite"><TreePine size={16} aria-hidden="true"/> {count} / 3 {c.progress}</span>
        <RelayArtwork count={count} artworkRef={artworkRef}/>
      </div>
    </section>
  );
}
