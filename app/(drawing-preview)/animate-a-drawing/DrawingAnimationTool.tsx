"use client";

import { Download, Image as ImageIcon, Pause, Play, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";

const sampleDirectory = "/images/animate-drawing-pilot";
const samples = [
    { id: "rocket-liftoff", original: "rocket.png", label: "Rocket liftoff", effect: "The rocket lifts off and grows smaller as it climbs." },
    {
        id: "rocket-diagonal",
        original: "rocket.png",
        label: "Diagonal flight",
        effect: "This GIF followed the request “Launch from the lower left and fly up to the right. Let the trail grow and keep the stars still.”",
    },
    { id: "smiley", original: "smiley.png", label: "Pixel smiley", effect: "The smiley blinks." },
] as const;
const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285548]";

function useObjectUrl() {
    const [url, setUrl] = useState("");
    useEffect(() => () => {
        if (url) URL.revokeObjectURL(url);
    }, [url]);
    return [url, (file: Blob | null) => setUrl(file ? URL.createObjectURL(file) : "")] as const;
}

export default function DrawingAnimationTool({ live, motionLimit }: { live: boolean; motionLimit: number }) {
    const [drawing, setDrawing] = useState<File | null>(null);
    const [motion, setMotion] = useState("");
    const [accessCode, setAccessCode] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [sample, setSample] = useState<(typeof samples)[number]>(samples[0]);
    const [playingSample, setPlayingSample] = useState(false);
    const [drawingUrl, setDrawingUrl] = useObjectUrl();
    const [resultUrl, setResult] = useObjectUrl();
    const samplePng = `${sampleDirectory}/${sample.original}`;
    const sampleGif = `${sampleDirectory}/${sample.id}.gif`;
    const outputUrl = resultUrl || (!drawing ? sampleGif : "");
    const previewUrl = resultUrl || (!drawing ? (
        playingSample ? sampleGif : `${sampleDirectory}/${sample.id}-poster.webp`
    ) : "");

    function selectDrawing(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        if (!["image/png", "image/jpeg"].includes(file.type) || !file.size || file.size > 2 * 1024 * 1024) {
            setMessage("Choose a PNG or JPG drawing up to 2 MB.");
            return;
        }
        setDrawing(file);
        setDrawingUrl(file);
        setResult(null);
        setPlayingSample(false);
        setMessage("");
    }

    function selectSample(nextSample: (typeof samples)[number]) {
        setDrawing(null);
        setDrawingUrl(null);
        setResult(null);
        setSample(nextSample);
        setPlayingSample(false);
        setMessage("");
    }

    async function animate() {
        if (!live || busy || !accessCode.trim()) return;
        setBusy(true);
        setMessage("");
        try {
            const input = new FormData();
            if (drawing) {
                input.set("drawing", drawing);
            } else {
                const sampleImage = await fetch(samplePng);
                if (!sampleImage.ok) throw new Error("The sample could not be loaded.");
                input.set("drawing", await sampleImage.blob(), sample.original);
            }
            input.set("motion", motion.trim());
            const response = await fetch("/api/animate-drawing/", {
                method: "POST",
                headers: { Authorization: `Bearer ${accessCode.trim()}` },
                body: input,
            });
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.error || "The animation could not be created. Try again.");
            }
            if (!response.headers.get("content-type")?.startsWith("image/gif")) {
                throw new Error("The service returned an unreadable image.");
            }
            setResult(await response.blob());
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "The animation could not be created.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.88fr] lg:items-start">
            <section aria-label="Drawing and animation preview" className="rounded-3xl border border-[#d8dcd1] bg-[#edf0e7] p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Choose a sample drawing">
                    {samples.map((item) => {
                        const selected = !drawing && sample.id === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                className={`${buttonClass} border border-[#b3c6ba] ${selected ? "bg-[#285548] text-white" : "bg-white text-[#285548]"}`}
                                aria-pressed={selected}
                                onClick={() => selectSample(item)}
                                disabled={busy}
                            >
                                {item.label}
                            </button>
                        );
                    })}
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <figure className="space-y-2">
                        <figcaption className="text-sm font-semibold">Original drawing</figcaption>
                        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-white p-2" data-clarity-mask="true">
                            {/* eslint-disable-next-line @next/next/no-img-element -- user-owned object URLs are not remote assets */}
                            <img alt={drawing ? "Your selected drawing" : `Original ${sample.label.toLowerCase()}`} className="max-h-full max-w-full object-contain" src={drawingUrl || samplePng} />
                        </div>
                    </figure>
                    <figure className="space-y-2">
                        <figcaption className="text-sm font-semibold">Animated GIF</figcaption>
                        <div className="flex aspect-square flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-white p-2 text-center text-[#455953]" data-clarity-mask="true">
                            {previewUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element -- original animated bytes must remain intact
                                <img alt={drawing ? "Your animated drawing" : `Animated ${sample.label.toLowerCase()}`} className="max-h-full max-w-full object-contain" src={previewUrl} />
                            ) : (
                                <>
                                    <ImageIcon aria-hidden="true" size={22} />
                                    <span className="text-xs sm:text-sm">{busy ? "Creating…" : live ? "Your GIF appears here" : "Choose a sample to see an animation"}</span>
                                </>
                            )}
                        </div>
                    </figure>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    {!drawing && !resultUrl && (
                        <button
                            type="button"
                            className={`${buttonClass} bg-[#285548] text-white hover:bg-[#1f443a]`}
                            onClick={() => setPlayingSample(!playingSample)}
                        >
                            {playingSample ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                            {playingSample ? "Pause animation" : "Play animation"}
                        </button>
                    )}
                    {outputUrl && (
                        <a className={`${buttonClass} border border-[#b3c6ba] bg-white text-[#285548]`} href={outputUrl} download={resultUrl ? "animated-drawing.gif" : `${sample.id}.gif`}>
                            <Download size={16} aria-hidden="true" /> Download GIF
                        </a>
                    )}
                </div>
                {!drawing && !resultUrl && <p className="mt-3 text-sm text-[#455953]">{sample.effect}</p>}
            </section>

            <section className="rounded-3xl border border-[#d8dcd1] bg-white p-5 sm:p-7">
                <h2 className="text-xl font-bold">Start with a drawing</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#455953]">
                    Use a clear photo or scan with one main subject. The animation may resize or reposition it to make room for movement.
                </p>
                {!live && (
                    <p className="mt-3 rounded-xl bg-[#f1f3eb] px-3 py-2 text-sm text-[#455953]">
                        Try the animated samples and the motion field below. Creating new GIFs is off in this preview.
                    </p>
                )}
                <div className="mt-5 space-y-3 border-t border-[#e8eae3] pt-4">
                    <label className={`${buttonClass} relative cursor-pointer border border-[#b3c6ba] text-[#285548] focus-within:outline-2 focus-within:outline-offset-2`}>
                        <Upload size={16} aria-hidden="true" /> Choose a drawing
                        <input
                            aria-label="Choose a PNG or JPG drawing"
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            type="file"
                            accept="image/png,image/jpeg"
                            disabled={busy}
                            onChange={selectDrawing}
                        />
                    </label>
                    <p className="text-sm text-[#455953]">PNG or JPG, up to 2 MB. Leave out photos of people, names and contact information.</p>
                    <div>
                        <label className="block text-sm font-semibold" htmlFor="drawing-motion">
                            How should it move? <span className="font-normal text-[#455953]">(optional)</span>
                        </label>
                        <textarea
                            id="drawing-motion"
                            aria-describedby="drawing-motion-help"
                            className="mt-2 min-h-24 w-full rounded-xl border border-[#b3c6ba] px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-[#285548]"
                            rows={3}
                            maxLength={motionLimit}
                            value={motion}
                            disabled={busy}
                            onChange={(event) => setMotion(event.target.value)}
                            placeholder="Make the rocket fly up and to the right."
                            data-clarity-mask="true"
                        />
                        <p id="drawing-motion-help" className="mt-1 text-sm text-[#455953]">
                            Describe the action or what should stay still. Leave it blank to let the tool pick a movement.
                        </p>
                    </div>
                    {live ? (
                        <>
                            <label className="block text-sm font-semibold" htmlFor="drawing-access-code">Preview access code</label>
                            <input
                                id="drawing-access-code"
                                type="password"
                                autoComplete="off"
                                className="min-h-11 w-full rounded-xl border border-[#b3c6ba] px-3"
                                value={accessCode}
                                onChange={(event) => setAccessCode(event.target.value)}
                                data-clarity-mask="true"
                            />
                            <button
                                className={`${buttonClass} bg-[#285548] text-white disabled:bg-[#526b62]`}
                                onClick={animate}
                                disabled={busy || !accessCode.trim()}
                            >
                                {busy ? "Creating GIF…" : "Animate drawing"}
                            </button>
                            <p className="text-sm text-[#455953]">Generating sends the artwork and motion description to OpenAI for processing.</p>
                        </>
                    ) : null}
                    <p role="status" aria-live="polite" className="text-sm font-medium text-[#7a3025]">{message || (busy ? "Your drawing is being animated." : "")}</p>
                </div>
            </section>

        </div>
    );
}
