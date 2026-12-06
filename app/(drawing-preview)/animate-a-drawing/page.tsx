import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { drawingAnimationConfig, drawingAnimationPreviewAllowed, MAX_DRAWING_MOTION_LENGTH } from "@/lib/drawing-animation";
import DrawingAnimationTool from "./DrawingAnimationTool";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Animate a Drawing | ConnectTheDotsPrintable",
    description: "See how a hand-drawn picture becomes a short, looping GIF.",
    robots: { index: false, follow: false },
};

export default function AnimateADrawingPage() {
    if (!drawingAnimationPreviewAllowed()) notFound();

    return (
        <div className="min-h-screen bg-[#f8f5ee] text-[#202c2a]">
            <header className="border-b border-[#d8dcd1] bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
                    <a className="font-bold tracking-tight text-[#285548]" href="https://connectthedotsprintable.online/">ConnectTheDots</a>
                    <span className="text-sm text-[#455953]">Tool preview</span>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-8 sm:pt-12">
                <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
                    Animate a Drawing
                </h1>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-[#455953] sm:text-lg">
                    Turn a hand-drawn picture or a finished dot-to-dot into a short, looping GIF.
                </p>
                <DrawingAnimationTool live={Boolean(drawingAnimationConfig())} motionLimit={MAX_DRAWING_MOTION_LENGTH} />
                <div className="mt-8 border-t border-[#d8dcd1] pt-5">
                    <a className="font-semibold text-[#285548] underline decoration-1 underline-offset-4" href="https://connectthedotsprintable.online/connect-the-dots-coloring-pages/">
                        Find a dot-to-dot coloring page to start with
                    </a>
                </div>
            </main>
        </div>
    );
}
