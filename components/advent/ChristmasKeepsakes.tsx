"use client";

import { useEffect, useRef, useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { ornaments, type AdventLocale } from "@/lib/advent/calendar";
import Tree from "./Tree";

const fullTree = 2 ** ornaments.length - 1;
const bit = (index: number) => 2 ** index;
const button = "inline-flex min-h-11 items-center rounded-lg bg-emerald-900 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-45";
const select = "min-h-11 max-w-full rounded-lg border border-emerald-900/30 bg-white px-3 text-sm text-emerald-950";
const copy = {
  en: {
    post:"Make an Advent postcard", letter:"Choose a dated ornament, print its postcard and write a note by hand. The recipient can scan it to play the same puzzle.",
    day:"December day", paper:"Paper", card:"Download postcard PDF", sample:"Postcard preview", tree:"Pass the Christmas tree", play:"Hang an ornament, then send the updated tree to the next person. Each link carries the tree as it looked when it was sent.",
    pick:"Ornament", hang:"Hang ornament", remove:"Remove ornament", pass:"Share this tree", poster:"Download tree PDF", count:"ornaments hung",
    copied:"Tree link copied.", manual:"Copy the tree link below.", error:"Could not create the PDF. Please try again.", external:"Other Christmas activities", stamp:"Make an online calendar filled with letters", deco:"Invite friends to hang ornaments with notes",
  },
  es: {
    post:"Crea una postal de Adviento", letter:"Elige un adorno con fecha, imprime su postal y escribe un mensaje a mano. Quien la reciba puede escanearla para jugar al mismo reto.",
    day:"Día de diciembre", paper:"Papel", card:"Descargar postal en PDF", sample:"Vista previa de la postal", tree:"Pasa el árbol de Navidad", play:"Cuelga un adorno y envía el árbol actualizado a otra persona. Cada enlace conserva el árbol tal como estaba al enviarlo.",
    pick:"Adorno", hang:"Colgar adorno", remove:"Quitar adorno", pass:"Compartir este árbol", poster:"Descargar el árbol en PDF", count:"adornos colgados",
    copied:"Enlace del árbol copiado.", manual:"Copia el enlace de abajo.", error:"No se pudo crear el PDF. Inténtalo de nuevo.", external:"Más actividades de Navidad", stamp:"Crea un calendario en línea lleno de cartas", deco:"Invita a tus amigos a colgar adornos con mensajes",
  },
};

export default function ChristmasKeepsakes({lang}: {lang: AdventLocale}) {
  const c = copy[lang];
  const [day, setDay] = useState(1);
  const [paper, setPaper] = useState<"A4" | "Letter">("Letter");
  const [treePaper, setTreePaper] = useState<"A4" | "Letter">("Letter");
  const [mask, setMask] = useState(0);
  const [picked, pick] = useState(0);
  const [busy, setBusy] = useState<"postcard" | "tree" | null>(null);
  const [postStatus, setPostStatus] = useState("");
  const [treeStatus, setTreeStatus] = useState("");
  const [shareLink, setShareLink] = useState("");
  const tree = useRef<HTMLDivElement>(null);
  const art = ornaments[day - 1];
  useEffect(() => {
    function readTree() {
      const value = new URLSearchParams(location.search).get("tree");
      const incoming = Number(value);
      const valid = Boolean(value && /^\d{1,8}$/.test(value) && incoming <= fullTree);
      setMask(valid ? incoming : 0);
      if (valid && incoming) {
        sendGAEvent("event", "christmas_tree_open", { language: lang });
      }
    }
    readTree();
    window.addEventListener("popstate", readTree);
    return () => window.removeEventListener("popstate", readTree);
  }, [lang]);
  const progress = ornaments.map(({points}, i) => mask & bit(i) ? points.length : 0);
  const selected = Boolean(mask & bit(picked));
  const count = progress.filter(Boolean).length;

  function treeUrl(next: number) {
    const url = new URL(location.pathname, location.origin);
    if (next) url.searchParams.set("tree", String(next));
    url.hash = "decorate-tree";
    return url.href;
  }

  function changeOrnament() {
    const next = mask ^ bit(picked);
    setMask(next);
    setShareLink("");
    setTreeStatus("");
    window.history.replaceState(window.history.state, "", treeUrl(next));
    sendGAEvent("event", "christmas_tree_edit", { language: lang, action: selected ? "remove" : "hang" });
  }

  async function share() {
    const url = treeUrl(mask);
    let method = "native";
    try {
      if (navigator.share) await navigator.share({ title: c.tree, text: c.play.split(".")[0] + ".", url });
      else {
        method = "copy";
        await navigator.clipboard.writeText(url);
        setTreeStatus(c.copied);
      }
      sendGAEvent("event", "christmas_tree_share", { language: lang, method, ornament_count: count });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setShareLink(url);
      setTreeStatus(c.manual);
    }
  }

  async function download(kind: "postcard" | "tree") {
    const status = kind === "tree" ? setTreeStatus : setPostStatus;
    status("");
    setBusy(kind);
    try {
      const { exportPostcard, exportTree } = await import("./keepsake-pdfs");
      if (kind === "postcard") await exportPostcard(lang, day, paper);
      else {
        const svg = tree.current?.querySelector("svg");
        if (!svg) throw Error("Missing tree artwork");
        await exportTree(lang, count, treePaper, svg);
      }
      sendGAEvent("event", "christmas_keepsake_download", { language: lang, keepsake: kind, paper_size: kind === "postcard" ? paper : treePaper });
    } catch {
      status(c.error);
    } finally { setBusy(null); }
  }

  return <section aria-label={lang === "es" ? "Taller de Navidad" : "Christmas workshop"} className="space-y-5">
    <div className="grid gap-5 md:grid-cols-2">
      <article id="advent-postcard" className="christmas-tile scroll-mt-20 overflow-hidden rounded-3xl border border-amber-200 bg-[#fff8e7] p-5 sm:p-7">
        <h2 className="font-serif text-3xl font-bold text-emerald-950">{c.post}</h2>
        <p className="mt-2 leading-6 text-emerald-950">{c.letter}</p>
        <div aria-label={c.sample} className="my-5 grid grid-cols-[2fr_1fr] gap-3 rounded-xl border border-amber-600/30 bg-white p-4 text-emerald-950 shadow-sm">
          <div><strong className="text-sm">{lang === "es" ? "Diciembre" : "December"} {day}</strong><div className="mt-4 space-y-4" aria-hidden="true"><div className="border-b border-emerald-900/30"/><div className="border-b border-emerald-900/30"/><div className="border-b border-emerald-900/30"/></div></div>
          <div className="rounded border-2 border-dashed border-amber-700/50 bg-amber-50 p-2"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points={art.points.map(p=>p.join(",")).join(" ")} fill="#f0c177" stroke="#225248" strokeWidth="3"/></svg></div>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm font-semibold">{c.day}<select className={select} value={day} onChange={e=>setDay(Number(e.target.value))}>{ornaments.map((_,i)=><option key={i}>{i+1}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-semibold">{c.paper}<select className={select} value={paper} onChange={e=>setPaper(e.target.value as "A4"|"Letter")}><option value="Letter">US Letter</option><option>A4</option></select></label>
        </div>
        <button type="button" className={"mt-3 "+button} disabled={busy !== null} onClick={()=>download("postcard")}>{c.card}</button>
        <p role="status" className="mt-2 text-sm">{postStatus}</p>
      </article>
      <article id="decorate-tree" className="christmas-tile scroll-mt-20 overflow-hidden rounded-3xl border border-emerald-200 bg-[#edf3e6] p-5 sm:p-7">
        <h2 className="font-serif text-3xl font-bold text-emerald-950">{c.tree}</h2>
        <p className="mt-2 leading-6 text-emerald-950">{c.play}</p>
        <div ref={tree} className="mx-auto max-w-64"><Tree progress={progress} day={picked + 1}/></div>
        <p aria-live="polite" className="mb-2 text-sm font-semibold">{count} / 24 {c.count}</p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid min-w-0 gap-1 text-sm font-semibold">{c.pick}<select className={select} value={picked} onChange={e=>pick(Number(e.target.value))}>{ornaments.map((o,i)=><option key={i} value={i}>{o[lang]}</option>)}</select></label>
          <button type="button" className={button} onClick={changeOrnament}>{selected ? c.remove : c.hang}</button>
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm font-semibold">{c.paper}<select className={select} value={treePaper} onChange={e=>setTreePaper(e.target.value as "A4"|"Letter")}><option value="Letter">US Letter</option><option>A4</option></select></label>
          <button type="button" className={button} disabled={!count} onClick={share}>{c.pass}</button>
          <button type="button" className={button} disabled={!count || busy !== null} onClick={()=>download("tree")}>{c.poster}</button>
        </div>
        <p role="status" className="mt-2 text-sm">{treeStatus}</p>
        {shareLink && <input aria-label={c.pass} readOnly className={select+" w-full"} value={shareLink} onFocus={e=>e.target.select()}/>}
      </article>
    </div>
    <aside aria-label={c.external} className="flex flex-wrap gap-x-6 gap-y-3 px-2 text-sm text-emerald-950">
      <a href="https://noelstamp.com/" target="_blank" rel="noopener" className="underline" onClick={()=>sendGAEvent("event","christmas_external_click",{language:lang,destination:"noelstamp"})}>NoelStamp <span>· {c.stamp} ↗</span></a>
      <a href="https://decoyourtree.com/" target="_blank" rel="noopener" className="underline" onClick={()=>sendGAEvent("event","christmas_external_click",{language:lang,destination:"decoyourtree"})}>Deco Your Tree <span>· {c.deco} ↗</span></a>
    </aside>
  </section>;
}
