export const MAX_DRAWING_BYTES = 2 * 1024 * 1024;
export const MAX_DRAWING_MOTION_LENGTH = 240;

export function drawingAnimationPreviewAllowed() {
    const environment = process.env.VERCEL_ENV;
    return environment !== "production" && (environment === "preview" || process.env.NODE_ENV === "development");
}

export function drawingAnimationConfig() {
    const apiKey = process.env.OPENAI_DRAWING_API_KEY;
    const accessCode = process.env.DRAWING_ANIMATION_ACCESS_CODE;
    if (!drawingAnimationPreviewAllowed() || !apiKey || !accessCode) return null;
    return { apiKey, accessCode };
}
