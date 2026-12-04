"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, LockKeyhole, Star, Link as LinkIcon, RotateCcw } from "lucide-react";
import { sendGAEvent } from "@next/third-parties/google";
import { ornaments, type AdventLocale } from "@/lib/advent/calendar";
import Tree from "./Tree";

type Saved = Record<string, number[]>;
const empty = () => ornaments.map(() => 0);
function season(date: Date) {
  return { year: date.getFullYear(), limit: date.getMonth() === 11 ? Math.min(date.getDate(),24) : 24,
    today: date.getMonth() === 11 ? Math.min(date.getDate(),24) : 1 };
}
function load(key: string) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "[]");
    return ornaments.map((art,i)=>Number.isInteger(raw?.[i]) ? Math.min(art.points.length,Math.max(raw[i],0)) : 0);
  } catch { return empty(); }
}
function sharedDay() {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const via = hash.get("via");
  const wave = hash.get("wave");
  return { day: Number(hash.get("day")), wave: via === "share" ? (wave === "2" ? 2 : wave === "3" ? 3 : 1) : 0, invitation: via === "share" || via === "tag" || via === "postcard" ? via : "" };
}

export default function Calendar({lang}: {lang: AdventLocale}) {
  const es=lang==="es";
  const [day,setDay]=useState(1);
  const [limit,setLimit]=useState(1);
  const [invitedDay,setInvitedDay]=useState(0);
  const [counts,setCounts]=useState<number[]>(empty);
  const [ready,setReady]=useState(false);
  const [hint,setHint]=useState("");
  const [paper,setPaper]=useState<"A4"|"Letter">("A4");
  const [preparing,setPreparing]=useState(false);
  const board=useRef<HTMLElement>(null);
  const [shareUrl,setShareUrl]=useState("");
  const [replay,setReplay]=useState<number|null>(null);
  const [storageOK,setStorageOK]=useState(true);
  const storeKey=useRef("");
  const source=useRef("direct");
  const wave=useRef(0);
  const started=useRef(new Set<number>());
  const volatile=useRef<Saved>({});
  const lastEntry=useRef("");
  useEffect(()=>{
    function sync() {
      const { year, limit: available, today }=season(new Date());
      const key="ctd-advent-v1-"+year;
      const entry = key + location.hash;
      const changedDoor = location.hash.startsWith("#day=") && lastEntry.current !== entry;
      if(storeKey.current!==key || changedDoor) {
        const {day: requested,invitation: via, wave: incomingWave}=sharedDay();
        source.current=via || new URLSearchParams(location.search).get("from") || "direct";
        if(!["home","collection","header","share","download","tag","postcard"].includes(source.current)) source.current="direct";
        const invitation = via && Number.isInteger(requested) && requested >= 1 && requested <= 24 ? requested : 0;
        wave.current = invitation ? incomingWave : 0;
        if (invitation) sendGAEvent("event","advent_invite_open",{language:lang,puzzle_day:invitation,entry_source:via,invite_wave:wave.current});
        lastEntry.current=entry;
        setShareUrl("");
        setHint("");
        started.current.clear();
        setInvitedDay(invitation);
        setDay(invitation || (requested>=1 && requested<=available && Number.isInteger(requested)?requested:today));
        storeKey.current=key;
        setReplay(null);
      }
      const saved=load(key);
      setCounts(saved.map((n,i)=>Math.max(n,volatile.current[key]?.[i]||0)));
      setLimit(available);setReady(true);
    }
    sync();
    const clock=window.setInterval(sync,60000);
    window.addEventListener("storage",sync);
    window.addEventListener("hashchange",sync);
    window.addEventListener("focus",sync);
    return ()=>{clearInterval(clock);window.removeEventListener("hashchange",sync);window.removeEventListener("storage",sync);window.removeEventListener("focus",sync);};
  },[lang]);
  useEffect(() => {
    if (invitedDay) board.current?.scrollIntoView({block:"start"});
  }, [invitedDay]);
  const art=ornaments[day-1], n=art.points.length;
  const step=replay??counts[day-1], done=step===n;
  const finished=counts.filter((v,i)=>v===ornaments[i].points.length).length;
  function event(name:string,other:Record<string,string|number>={}) {
    sendGAEvent("event",name,{language:lang,puzzle_day:day,entry_source:source.current,invite_wave:wave.current,...other});
  }
  function choose(value:number) {
    setDay(value);setReplay(null);setHint("");setShareUrl("");
  }
  function connect(index:number) {
    if(!ready||done) return;
    if(index!==step) {
      setHint(es?`Busca el punto ${step+1}.`:`Look for dot ${step+1}.`);return;
    }
    if(!started.current.has(day)) {event("advent_start");started.current.add(day);}
    const next=step+1;
    setHint("");
    if(replay!==null) {setReplay(next);return;}
    const key=storeKey.current, saved=load(key);
    const updated=counts.map((value,i)=>Math.max(i===day-1?next:value,saved[i]));
    volatile.current[key]=updated;
    try {localStorage.setItem(key,JSON.stringify(updated));} catch {setStorageOK(false);}
    setCounts(updated);
    if(next===n) event("advent_complete");
  }
  async function share() {
    const url=new URL(window.location.pathname,window.location.origin);
    const outgoingWave = Math.min(wave.current+1,3);
    url.hash=`day=${day}&via=share&wave=${outgoingWave}`;
    const title=es?`¿Qué esconde la puerta ${day}?`:`What’s behind door ${day}?`;
    const text=es?"Une los puntos para descubrir el adorno que te envío.":"I picked a mystery ornament for you. Connect the dots to unwrap it.";
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({title,text,url:url.href});
        event("advent_share",{method:"native",outgoing_wave:outgoingWave});
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    setShareUrl(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setHint(es?"Enlace copiado.":"Challenge link copied.");
      event("advent_share",{method:"copy",outgoing_wave:outgoingWave});
    } catch {setHint(es?"Copia el enlace de abajo.":"Copy the link below.");event("advent_share",{method:"show_link",outgoing_wave:outgoingWave});}
  }
  const positions=art.points.map(([a,b])=>[a*3.3+1,b*2.55+4]);
  async function giftTags() {
    setPreparing(true);
    try {
      const {makeGiftTags} = await import("./giftTags");
      await makeGiftTags(lang,day,paper);
      event("advent_tag_export",{paper_size:paper});
    } catch { setHint(es?"No se pudo preparar el archivo. Vuelve a intentarlo.":"Could not prepare the file. Please try again."); }
    finally {setPreparing(false);}
  }
  return <><div id="play" className="advent-workbench">
    <section ref={board} tabIndex={-1} className="advent-play" aria-label={es?"Reto diario":"Daily puzzle"}>
      {invitedDay === day && <p className="advent-gift-note">{es ? `Te han regalado la puerta ${day}. Descubre qué esconde.` : `Someone sent you door ${day}. Unwrap their mystery ornament.`}</p>}
      <div className="advent-playhead">
        <label className="advent-select"><select aria-label={es?"Elegir día":"Choose a day"} value={day} disabled={!ready} onChange={e=>choose(Number(e.target.value))}>
          {ornaments.map((_,i)=><option key={i} value={i+1} disabled={i>=limit && i+1!==invitedDay}>{es?"Día":"Day"} {String(i+1).padStart(2,"0")}{counts[i]===ornaments[i].points.length?" ✓":""}</option>)}
        </select><ChevronDown size={16}/></label>
        <span>{step} / {n} {es?"puntos":"dots"}</span>
      </div>
      <h2>{done?art[lang]:es?"¿Qué adorno se esconde aquí?":"Which ornament is hiding here?"}</h2>
      <p className="advent-prompt" aria-live="polite">{done?(es?"¡Listo! Tu árbol tiene un adorno más.":"You did it! Find this ornament on your tree."):(es?`Toca el ${step+1} para ${step?"continuar":"empezar"}.`:`Tap ${step+1} to ${step?"keep going":"start"}.`)}</p>
      <svg className="advent-board" viewBox="0 0 336 263" role="group"
        onClick={e=>{
          // Resolve overlapping touch targets to the nearest numbered center.
          const svg=e.currentTarget, matrix=svg.getScreenCTM();
          if(!matrix) return;
          const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
          const distances=positions.map(([x,y])=>Math.hypot(x-point.x,y-point.y));
          const nearest=Math.min(...distances);
          if(nearest<=24) connect(distances.indexOf(nearest));
        }} aria-label={es?"Une los puntos en orden":"Connect the numbered dots in order"}>
        <defs><pattern id="paper-dots" x="4" y="4" width="14" height="14" patternUnits="userSpaceOnUse"><circle r=".85" cx="2" cy="2" fill="#d4d7c6"/></pattern></defs>
        <rect width="336" height="263" fill="url(#paper-dots)"/>
        {done && <polygon points={positions.join(" ")} fill="#ecbd66" stroke="#284e41" strokeWidth="2.8"/>}
        <polyline points={positions.slice(0,step).join(" ")} fill="none" stroke="#296349" strokeWidth="3" strokeLinejoin="round"/>
        {positions.map(([x,y],i)=><g key={i} role="button" tabIndex={ready&&!done?0:-1} aria-disabled={!ready||done} aria-label={`${es?"Punto":"Dot"} ${i+1}`}
          onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();connect(i);}}} className="advent-dot" transform={`translate(${x},${y})`}>
          <circle r="18" fill="transparent"/>
          {i===step && <circle r="14.5" fill="#ffe8a6" stroke="#ad7b26" strokeWidth="1.3"/>}
          <circle r={i===step?10.5:9.3} fill={i<step?"#27624b":"#fffdf4"} stroke="#315948" strokeWidth="1.4"/>
          <text y=".5" textAnchor="middle" dominantBaseline="central" fill={i<step?"white":"#213e32"} fontSize="12" fontWeight="bold">{i+1}</text>
        </g>)}
      </svg>
      <div className="advent-actions"><button type="button" onClick={share} disabled={!ready}><LinkIcon size={16}/>{done ? (es?"Regalar este reto":"Send this puzzle as a gift") : (es?"Compartir este reto":"Share this challenge")}</button>
      {done && <button className="advent-replay" onClick={()=>{setReplay(0);setHint("");}}><RotateCcw size={15}/>{es?"Repetir":"Replay"}</button>}</div>
      {done && <div className="winter-reward"><strong>{es?"Tus etiquetas de regalo":"Your gift tags"}</strong>
        <p>{es?"Dos etiquetas con tu adorno y un código para regalar el reto.":"Two tags with your ornament and a scan-to-play code for the recipient."}</p>
        <label>{es?"Papel ":"Paper "}<select aria-label={es?"Tamaño de papel":"Tag paper size"} value={paper} onChange={e=>setPaper(e.target.value as "A4"|"Letter")}><option>A4</option><option value="Letter">US Letter</option></select></label>
        <button type="button" className="winter-primary" onClick={giftTags} disabled={preparing}>{preparing?"…":es?"Descargar etiquetas (PDF)":"Download gift tags (PDF)"}</button></div>}
      <span role="status" className="advent-status">{hint}</span>
      {shareUrl && <input className="advent-share" aria-label={es?"Enlace al reto":"Challenge link"} value={shareUrl} readOnly onFocus={e=>e.target.select()}/>}
    </section>
    <aside className="advent-forest"><div className="advent-foresthead"><h2>{es?"Mi árbol":"My ornament tree"}</h2><span><Check size={14}/> {finished} / 24</span></div>
      <Tree progress={counts} day={day}/>
      <p>{!storageOK?(es?"Este navegador solo conserva el progreso en esta pestaña.":"This browser can only keep progress in this tab."):(es?"Cada adorno que termines se ilumina. Tu progreso se guarda en este navegador.":"Each finished ornament lights up. Your progress stays in this browser.")}</p>
    </aside>
  </div><section className="winter-doors" id="doors"><div className="winter-door-heading"><h2>{es?"Las 24 puertas":"The 24 doors"}</h2><span>{finished}/24 {es?"adornos":"ornaments"}</span></div>
    <p>{es?"Elige una puerta abierta para jugar o recuperar un día. Las que llevan candado se abren en la fecha indicada.":"Choose an open door to play or catch up. Locked doors open on the December date shown."}</p>
    <div className="winter-door-grid">{ornaments.map((o,i)=>{
      const value=i+1, locked=!ready || (value>limit && value!==invitedDay), lit=counts[i]===o.points.length;
      return <button type="button" key={value} disabled={locked} aria-current={value===day?"date":undefined}
        aria-label={(es?"Día ":"Day ")+value+" · "+(locked?(es?"cerrada":"locked"):lit?o[lang]:(es?"abrir":"open"))}
        onClick={()=>{choose(value);board.current?.focus({preventScroll:true});board.current?.scrollIntoView({block:"start"});}}>
        <strong>{String(value).padStart(2,"0")}</strong>
        {lit?<Check size={15}/>:locked?<LockKeyhole size={13}/>:<Star size={14}/>}</button>;
    })}</div></section></>;
}
