import { timingSafeEqual } from "node:crypto";
import { drawingAnimationConfig, MAX_DRAWING_BYTES } from "../../../lib/drawing-animation";

export const runtime = "nodejs";
export const maxDuration = 60;

const OPENAI_IMAGE_EDITS = "https://api.openai.com/v1/images/edits";
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const JPEG_SIGNATURE = Buffer.from([255, 216, 255]);
const NO_STORE = { "Cache-Control": "no-store" };

function error(message: string, status: number) {
    return Response.json({ error: message }, { status, headers: NO_STORE });
}

function authorized(authorization: string | null, code: string) {
    if (!authorization?.startsWith("Bearer ")) return false;
    const provided = Buffer.from(authorization.slice(7));
    const expected = Buffer.from(code);
    return provided.length === expected.length && timingSafeEqual(provided, expected);
}

function drawingType(bytes: Buffer) {
    if (bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) return "image/png";
    if (bytes.subarray(0, JPEG_SIGNATURE.length).equals(JPEG_SIGNATURE)) return "image/jpeg";
    return null;
}

export async function POST(request: Request) {
    const config = drawingAnimationConfig();
    if (!config) return error("Live generation is unavailable in this preview.", 503);
    if (!authorized(request.headers.get("authorization"), config.accessCode)) {
        return error("Enter a valid preview access code to generate a GIF.", 401);
    }
    if (Number(request.headers.get("content-length")) > MAX_DRAWING_BYTES + 16 * 1024) {
        return error("Choose a PNG or JPG drawing up to 2 MB.", 413);
    }

    let input: FormData;
    try {
        input = await request.formData();
    } catch {
        return error("Choose a PNG or JPG drawing first.", 400);
    }

    const drawing = input.get("drawing");
    if (!(drawing instanceof File) || !drawing.size) return error("Choose a drawing first.", 400);
    if (drawing.size > MAX_DRAWING_BYTES) return error("Choose an image up to 2 MB.", 413);
    const contentType = drawingType(Buffer.from(await drawing.arrayBuffer()));
    if (!contentType || contentType !== drawing.type) {
        return error("Use a PNG or JPG drawing. Re-export the file if needed.", 415);
    }

    const form = new FormData();
    form.set("model", "gpt-image-2.6-flare");
    form.set("output_format", "gif");
    form.set("quality", "low");
    form.set("frame_count", "8");
    form.set("frame_duration_ms", "220");
    form.set("prompt", [
        "Choose one clear movement that suits the main subject and reads at thumbnail size.",
        "Show distinct start, action and end poses. Move the subject across the scene or change its pose substantially.",
        "Keep its colors, distinctive lines and drawing style recognizable.",
        "If the subject needs more room, scale it down or extend the paper around it while keeping the background steady.",
    ].join(" "));
    form.append("image[]", drawing, contentType === "image/png" ? "drawing.png" : "drawing.jpg");

    try {
        const upstream = await fetch(OPENAI_IMAGE_EDITS, {
            method: "POST",
            headers: { Authorization: `Bearer ${config.apiKey}` },
            body: form,
            signal: AbortSignal.timeout(45_000),
            cache: "no-store",
        });
        if (!upstream.ok) {
            console.warn("Drawing animation provider error", upstream.status, upstream.headers.get("x-request-id"));
            if (upstream.status === 429) return error("The service is at its limit. Try later.", 429);
            return error("This drawing could not be animated. Try a simpler drawing or try again later.", 502);
        }

        const data: { data?: { b64_json?: string }[] } = await upstream.json();
        const encoded = data.data?.[0]?.b64_json;
        const bytes = encoded ? Buffer.from(encoded, "base64") : Buffer.alloc(0);
        const signature = bytes.subarray(0, 6).toString("ascii");
        if ((signature !== "GIF87a" && signature !== "GIF89a") || bytes.length > 3 * 1024 * 1024) {
            return error("The result could not be read as a GIF.", 502);
        }

        return new Response(new Uint8Array(bytes), {
            headers: {
                ...NO_STORE,
                "Content-Type": "image/gif",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (exception) {
        if (exception instanceof Error && exception.name === "TimeoutError") {
            return error("The animation took too long. Your drawing is still selected.", 504);
        }
        return error("The animation service could not be reached. Try again later.", 502);
    }
}
