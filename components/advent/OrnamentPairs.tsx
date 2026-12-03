"use client";

import { useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { ornaments, type AdventLocale } from "@/lib/advent/calendar";

const pairs = [0, 2, 3, 7, 9, 23];
function shuffle() {
  const deck = [...pairs, ...pairs];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
export default function OrnamentPairs({ lang }: { lang: AdventLocale }) {
  const es = lang === "es";
  const [deck, setDeck] = useState<number[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const complete = found.length === pairs.length;
  function deal() {
    setDeck(shuffle()); setFound([]); setOpen([]); setMoves(0);
    sendGAEvent("event","advent_pairs_start",{language:lang});
  }
  function turn(index: number) {
    if (found.includes(deck[index]) || (open.length === 1 && open[0] === index)) return;
    if (open.length !== 1) { setOpen([index]); return; }
    const first = open[0]; setMoves(moves + 1);
    if (deck[first] === deck[index]) {
      setFound([...found, deck[index]]); setOpen([]);
      if (found.length + 1 === pairs.length) sendGAEvent("event","advent_pairs_complete",{language:lang,moves:moves+1});
    } else setOpen([first, index]);
  }
  return <section className="winter-pairs" id="pairs">
    <div><small>{es ? "JUEGO DE MEMORIA" : "MEMORY GAME"}</small>
      <h2>{es ? "Parejas de adornos" : "Ornament pairs"}</h2>
      <p>{es ? "Da la vuelta a dos sellos y busca seis parejas de adornos del árbol. Podéis turnaros: quien encuentra una pareja juega otra vez." : "Turn over two stamps and find six matching ornaments from the tree. Playing together? Take turns and give the finder of a pair another go."}</p>
      <button className="winter-primary" type="button" onClick={deal}>{deck.length ? (es ? "Volver a mezclar" : "Shuffle again") : (es ? "Repartir los sellos" : "Deal the stamps")}</button>
      {deck.length>0 && <p role="status">{complete ? (es ? "¡Álbum completo! " : "Album complete! ") : ""}{found.length}/6 {es ? "parejas" : "pairs"} · {moves} {es ? "intentos" : "turns"}</p>}
    </div>
    <div className="winter-stamps" aria-label={es ? "Sellos" : "Stamps"}>
      {(deck.length ? deck : pairs).map((id, i) => {
        const art = ornaments[id], shown = !deck.length || open.includes(i) || found.includes(id);
        const mark = shown ? <svg viewBox="0 0 100 95" aria-hidden="true"><polygon points={art.points.join(" ")} fill="currentColor" /></svg> : <span aria-hidden="true">✧</span>;
        return deck.length ? <button type="button" key={i} disabled={found.includes(id)} aria-label={(es?"Sello ":"Stamp ")+(i+1)+(shown ? " · "+art[lang] : "")} aria-pressed={shown} onClick={()=>turn(i)}>{mark}</button> : <div key={id} aria-hidden="true">{mark}</div>;
      })}
    </div>
  </section>;
}
