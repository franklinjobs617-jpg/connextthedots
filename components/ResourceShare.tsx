"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { ArrowUpRight, Check, Copy, Download, FileText, QrCode, Share2, X } from "lucide-react";
import { recordShare, resource, shareHref, worksheets, type Paper, type ShareSurface } from "@/lib/resource-share";

type Props = {
  surface: ShareSurface;
  locale?: string;
  sheet?: string;
  paper?: Paper;
  sharePdfRef?: RefObject<(() => File) | null>;
};

const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60";
const secondary = action + " border border-slate-200 bg-white text-slate-800 hover:bg-slate-50";
const primary = action + " bg-indigo-700 text-white hover:bg-indigo-800";

export default function ResourceShare(props: Props) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const { surface, sheet = surface === "moth" ? "moon-moth-300" : "", paper = "A4" } = props;
  const target = resource(surface, sheet, paper);
  if ((props.locale && props.locale !== "en") || ((surface === "hundred" || surface === "moth") && target.kind !== "worksheet")) return null;
  const label = target.kind === "worksheet" ? "Share puzzle PDF" : surface === "editor" ? "Share" :
    surface === "home" ? "Share generator or worksheet" : "Share collection";
  return <>
    <button type="button" ref={trigger} aria-haspopup="dialog" data-share-trigger={surface}
      aria-label={target.kind === "worksheet" ? `Share puzzle PDF · ${target.title}` : label}
      className={action + " border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"}
      onClick={() => { recordShare(surface, target, "panel", "open"); setOpen(true); }}>
      <Share2 size={16} aria-hidden />{label}
    </button>
    {open && <SharePanel {...props} sheet={sheet} paper={paper} dismiss={() => {
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }} />}
  </>;
}

function canSendFile() {
  try {
    return !!navigator.share && !!navigator.canShare?.({
      files: [new File(["%PDF-1.4"], "connect-dots.pdf", { type: "application/pdf" })],
    });
  } catch { return false; }
}

function SharePanel({ surface, paper = "A4", sheet = "", sharePdfRef, dismiss }: Props & { dismiss: () => void }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const address = useRef<HTMLInputElement>(null);
  const codeBox = useRef<HTMLElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const [selected, select] = useState(sheet);
  const [size, setSize] = useState(paper);
  const [status, report] = useState("");
  const [qr, setQr] = useState("");
  const [busy, setBusy] = useState(false);
  const target = resource(surface, selected, size);
  const { url, title, kind } = target;
  const editor = surface === "editor";
  const options = surface === "home" || surface === "printables";
  const hasNative = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const [fileSupport] = useState(() => editor && !!sharePdfRef && canSendFile());
  const log = (method: Parameters<typeof recordShare>[2], result: Parameters<typeof recordShare>[3]) =>
    recordShare(surface, target, method, result);

  useEffect(() => {
    const node = dialog.current!;
    if (typeof node.showModal === "function") {
      node.showModal();
      return () => node.close();
    }
    // Keep links and manual copying usable in embedded browsers without dialog.
    node.setAttribute("open", "");
    node.style.display = "block";
    node.style.zIndex = "1000";
    node.style.maxHeight = "90vh";
    node.querySelector("button")?.focus();
    return () => node.removeAttribute("open");
  }, []);

  useEffect(() => {
    if (!qr) return;
    codeBox.current?.focus({ preventScroll: true });
    codeBox.current?.scrollIntoView({ block: "nearest" });
  }, [qr]);

  useEffect(() => {
    if (!status || busy) return;
    // Manual copying must leave the text selected, including on Chromebooks.
    if (document.activeElement !== address.current) {
      feedback.current?.focus({ preventScroll: true });
    }
    feedback.current?.scrollIntoView({ block: "nearest" });
  }, [busy, status]);

  function close() {
    dialog.current?.close?.();
    dismiss();
  }

  async function copy() {
    setBusy(true);
    report("");
    try {
      await navigator.clipboard.writeText(url);
      log("clipboard", "copied");
      report("Link copied. Paste it into a message or assignment.");
    } catch {
      address.current?.focus();
      address.current?.select();
      log("clipboard", "manual");
      report("Select and copy the link above with Ctrl+C, ⌘C or a long press.");
    } finally { setBusy(false); }
  }

  async function send(file: boolean) {
    const method = file ? "pdf" : "native";
    setBusy(true);
    report("");
    try {
      const payload = file ? { files: [sharePdfRef!.current!()] } : { title, url };
      if (navigator.canShare && !navigator.canShare(payload)) throw new Error("unsupported");
      const handoff = navigator.share(payload);
      log(method, "handoff");
      await handoff;
      log(method, "returned");
      report("Back from the share menu. Check the destination app to confirm.");
    } catch (e) {
      const cancelled = e instanceof Error && e.name === "AbortError";
      log(method, cancelled ? "cancelled" : "failed");
      report(cancelled ? "Sharing cancelled." : file
        ? "Check the preview, then download the PDF and attach it yourself."
        : "Sharing is unavailable here. Copy the link instead.");
    } finally { setBusy(false); }
  }

  async function toggleQr() {
    if (qr) { setQr(""); return; }
    setBusy(true);
    report("");
    try {
      const { default: create } = await import("qrcode-generator");
      const code = create(0, "M");
      code.addData(url);
      code.make();
      setQr(code.createDataURL(6, 24));
    } catch {
      log("qr", "failed");
      report("QR unavailable. Copy the link instead.");
    } finally { setBusy(false); }
  }

  function download() {
    const button = document.getElementById("mobile-download-pdf-btn");
    if (!(button instanceof HTMLButtonElement) || button.disabled) {
      report("Wait for your preview, then use Download PDF in the editor.");
      return;
    }
    log("attachment", "handoff");
    close();
    button.click();
  }

  return <dialog ref={dialog} aria-labelledby={id} onCancel={event => { event.preventDefault(); close(); }}
    onKeyDown={event => {
      if (event.key === "Escape" && typeof event.currentTarget.showModal !== "function") {
        event.preventDefault();
        close();
      }
    }}
    onClick={event => { if (event.target === dialog.current) close(); }}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl bg-white p-0 text-left text-slate-900 shadow-2xl backdrop:bg-slate-950/55">
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <p id={id} className="text-xl font-bold tracking-tight">{editor ? "Share your work" : "Share a resource"}</p>
        <button type="button" onClick={close} aria-label="Close sharing" className="grid size-11 shrink-0 place-items-center rounded-full text-slate-600 hover:bg-slate-100">
          <X size={20} aria-hidden />
        </button>
      </div>
      {editor && <div className="mt-2 mb-5 rounded-2xl border border-teal-200 bg-teal-50 p-4">
        <p className="flex items-center gap-2 font-bold text-teal-950"><FileText size={18} aria-hidden />My puzzle PDF</p>
        <p className="my-2 text-sm leading-5 text-teal-950">The PDF includes visible hints. Review it before sending. For Google Classroom, download it and attach the file to your assignment.</p>
        <div className="flex flex-wrap gap-2">
          {fileSupport && <button type="button" disabled={busy} className={primary} onClick={() => send(true)}><Share2 size={16} aria-hidden />Share my PDF</button>}
          <button type="button" disabled={busy} onClick={download} className={secondary}><Download size={16} aria-hidden />Download PDF</button>
        </div>
      </div>}
      <div className="mt-2 rounded-2xl bg-indigo-50 p-4">
        {options ? <label className="block text-xs font-bold text-indigo-900">What should people open?
          <select className="mt-2 block min-h-11 w-full min-w-0 rounded-lg border border-indigo-200 bg-white px-2 text-base text-slate-900"
            value={selected} disabled={busy} onChange={e => { select(e.target.value); setQr(""); report(""); }}>
            <option value="">{surface === "home" ? "Blank generator" : "Full collection"}</option>
            {worksheets.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label> : <p className="font-bold text-indigo-950">{editor ? "Blank generator link" : title}</p>}
        {kind === "worksheet" && options && <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Paper size">
          {(["A4", "Letter"] as const).map(value => <button key={value} type="button" disabled={busy}
            className={size === value ? primary : secondary} aria-pressed={size === value}
            onClick={() => { setSize(value); setQr(""); report(""); }}>{value === "A4" ? value : "US Letter"}</button>)}
        </div>}
        <p className="mt-2 text-sm leading-5 text-indigo-950">{kind === "worksheet" ? "One printable page. No answer key." :
          kind === "generator" ? "Everyone starts fresh. The link excludes your image and edits." :
          "This page includes puzzles and access to answers."}</p>
      </div>
      <div className="mt-4 flex gap-2">
        <input ref={address} aria-label="Public link" type="url" value={url} readOnly onFocus={e => e.target.select()}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-700" />
        <button type="button" disabled={busy} className={primary} onClick={copy}>
          {status.startsWith("Link copied") ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}Copy link
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={shareHref("classroom", target)} target="_blank" rel="noopener noreferrer"
          className={action + " grow bg-teal-800 text-white hover:bg-teal-900"}
          onClick={() => { log("classroom", "handoff"); report("Finish in Google Classroom. If it didn’t open, copy the link."); }}>
          <span className="text-center">{kind === "worksheet" ? "Send puzzle to Google Classroom" :
            kind === "generator" ? "Send blank generator to Google Classroom" :
            "Send collection with answers to Google Classroom"}</span>
          <ArrowUpRight size={16} className="shrink-0" aria-hidden />
        </a>
        <button type="button" disabled={busy} className={secondary + " grow"} onClick={toggleQr} aria-expanded={!!qr}>
          <QrCode size={17} aria-hidden />{qr ? "Hide QR" : "QR code"}
        </button>
        {hasNative && <button type="button" disabled={busy} className={secondary + " grow"} onClick={() => send(false)}>
          <Share2 size={16} aria-hidden />Share link via…
        </button>}
      </div>
      <p ref={feedback} role="status" tabIndex={-1} className="mt-3 text-sm font-medium leading-5 text-teal-900 outline-none">{status}</p>
      {qr && <figure ref={codeBox} tabIndex={-1} className="rounded-xl text-center text-sm font-semibold outline-indigo-300">
        {/* Generated locally. Never send the link to a QR service. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={`QR code for ${title}`} width={224} height={224} className="mx-auto aspect-square h-auto w-56 max-w-full" src={qr}
          onLoad={() => log("qr", "shown")}
          onError={() => { setQr(""); log("qr", "failed"); report("QR unavailable. Copy the link instead."); }} />
        <figcaption>{title}</figcaption>
      </figure>}
      {kind === "generator" && !editor && <details className="mt-2 rounded-xl border border-slate-200 px-3">
        <summary className="cursor-pointer py-3 text-sm font-semibold text-slate-800">Instructions for students</summary>
        <p className="pb-3 text-sm leading-5 text-slate-700">Try a sample or use a simple outline without names or personal photos. Check the numbered dots. Choose Download PDF, then attach the saved file to your assignment in Classroom.</p>
      </details>}
      <p className="mt-2 text-xs leading-5 text-slate-600">Google Classroom opens in a new tab. Choose a class and confirm there.</p>
    </div>
  </dialog>;
}
