"use client";

import { useEffect, useImperativeHandle, useRef, type RefObject } from "react";
import { useRouter } from "@/i18n/routing";
import { offerAdvent } from "@/components/advent/HomeInvite";
import { jsPDF } from "jspdf";
import { layoutGeneratorLabels } from "@/lib/generator-label-layout";
import { getProcessingCopy } from "@/lib/generator-processing-copy";
import { getGeneratorUi } from "@/lib/generator-ui-copy";

interface DotGeneratorProps {
  locale: string;
  user?: any;
  sharePdfRef?: RefObject<(() => File) | null>;
}

// 全局类型声明
declare global {
  interface Window {
    gtag?: (command: "event", eventName: string, params?: object) => void;
    Module: any;
    jspdf: any;
    cv: any;
  }
}

interface Point {
  x: number;
  y: number;
}

interface Config {
  fontSize: number;
  dotRadius: number;
  dotColor: string;
  hint: string;
  eraseThickness: number;
}

interface State {
  originalImage: HTMLCanvasElement | null;
  internalHintImage: HTMLCanvasElement | null;
  dots: Point[];
  history: Point[][];
  activeTool: "add" | "move" | "del";
  draggedDotIndex: number;
  config: Config;
  pendingFile: File | null;
}

const creditPrompt: Record<string, [string, string]> = {
  en: ["Prefer a PDF without the website credit?", "Compare plans"],
  es: ["¿Prefieres un PDF sin la mención del sitio web?", "Comparar planes"],
  fr: ["Vous préférez un PDF sans le nom du site ?", "Comparer les offres"],
  it: ["Preferisci un PDF senza il nome del sito?", "Confronta i piani"],
  pt: ["Prefere um PDF sem o nome do site?", "Comparar planos"],
  de: ["Lieber ein PDF ohne den Namen der Website?", "Tarife vergleichen"],
  nl: ["Liever een pdf zonder de naam van de website?", "Abonnementen vergelijken"],
};

export default function DotGeneratorClient({
  locale,
  user,
  sharePdfRef,
}: DotGeneratorProps) {
  const router = useRouter();
  const userRef = useRef(user);
  const localeRef = useRef(locale);
  const buildShareFile = useRef<(() => File) | null>(null);

  // Changing the caller's ref must not initialize a new editor or replace its state.
  useImperativeHandle(sharePdfRef, () => () => {
    if (!buildShareFile.current) throw new Error("not_ready");
    return buildShareFile.current();
  }, []);

  useEffect(() => { localeRef.current = locale; }, [locale]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    const ui = () => getGeneratorUi(localeRef.current);
    const processingCopy = () => getProcessingCopy(localeRef.current);
    let localOnly = false;
    let manualOnly = false;
    let manualRecoveryStarted: number | null = null;
    let exportInProgress = false;
    let photoController: AbortController | null = null;
    let detectionTimer: ReturnType<typeof setTimeout> | undefined;
    const DEFAULT_CONFIG: Config = {
      fontSize: 20,
      dotRadius: 6,
      dotColor: "#000000",
      hint: "internal",
      eraseThickness: 11,
    };

    const SKETCH_CONFIG = {
      C: 7,
      BlockSize: 13,
      Padding: 10,
      SuperScale: 3,
    };

    const RMBG_API_URL = "https://ytdlp.vistaflyer.com/api/remove-background";

    let state: State = {
      originalImage: null,
      internalHintImage: null,
      dots: [],
      history: [],
      activeTool: "add",
      draggedDotIndex: -1,
      config: { ...DEFAULT_CONFIG },
      pendingFile: null,
    };

    let cvReady = Boolean(window.cv?.Mat);
    let operationId = 0;
    let processing = false;
    let crowdedLabels = false;
    let debounceTimer: NodeJS.Timeout | null = null;
    const MAX_DAILY_LIMIT = 1;
    const STORAGE_KEY = "ai_gen_daily_usage";

    const trackEvent = (eventName: string, params: object = {}) => {
      try {
        if (typeof window.gtag === "function") window.gtag("event", eventName, params);
      } catch {
        // A blocked analytics tag must never interrupt processing or saving.
      }
    };

    // In-memory counters reset with the editor. No filenames, image data, IDs,
    // referrers, free text or exception messages are added to these events.
    type InputSource = "upload" | "sample";
    type InitialMode = "standard" | "local_first";
    type RetryMode = "standard_retry" | "local_retry" | "manual_retry";
    type ProcessingAttempt = {
      started: number;
      photoStep?: "prepare" | "request" | "response" | "sketch";
      failure?: "service" | "timeout" | "network";
      stage: "dependency" | "decode" | "photo" | "detect" | "no_outline" | "manual";
    };
    type Retry = {
      mode: RetryMode;
      kind: "retry" | "recovery";
      initialMode: InitialMode;
      initialFailure: string;
    };
    type UploadContext = {
      input_source: InputSource;
      upload_attempt: number;
      processing_mode: InitialMode | RetryMode | "manual_recovery";
      attempt_kind: "initial" | Retry["kind"];
      initial_mode: InitialMode;
      initial_failure?: string;
      photo_request?: "attempted" | "skipped";
    };
    let uploadNumber = 0;
    let exportNumber = 0;
    let currentUpload: UploadContext | null = null;
    let pendingUpload: ProcessingAttempt | null = null;
    const elapsedBucket = (started: number) => {
      const ms = performance.now() - started;
      return ms < 1000 ? "under_1s" : ms < 3000 ? "1_3s" : ms < 10000 ? "3_10s" : "10s_plus";
    };
    const finishUpload = (result: "preview_ready" | "processing_error" | "processing_cancelled") => {
      if (!pendingUpload) return;
      const { started, stage, photoStep, failure } = pendingUpload;
      pendingUpload = null;
      if (currentUpload) {
        // Attempted means fetch started, not that the service received the file.
        currentUpload.photo_request = photoStep && photoStep !== "prepare" ? "attempted" : "skipped";
        if (result === "processing_error" && currentUpload.attempt_kind === "initial") {
          currentUpload.initial_failure = stage === "photo" ? failure ?? "processing" : stage;
        }
      }
      trackEvent(`generator_${result}`, {
        ...currentUpload,
        processing_stage: stage,
        ...(stage === "photo" && { photo_step: photoStep }),
        ...(stage === "photo" && result === "processing_error" && { photo_failure: failure ?? "processing" }),
        elapsed_bucket: elapsedBucket(started),
      });
    };

    const getEl = (id: string) => document.getElementById(id);

    // Views
    const landingView = getEl("landing-view");
    const editorView = getEl("editor-view");
    const backToHomeBtn = getEl("back-to-home");
    const feedbackbtn = getEl("feedback-toggle-button");

    // Landing UI
    const tabUpload = getEl("tab-upload");
    const tabAi = getEl("tab-ai");
    const tabBg = getEl("tab-bg");
    const panelUpload = getEl("panel-upload");
    const panelAi = getEl("panel-ai");
    const deviceOnly = getEl("generator-device-only") as HTMLInputElement | null;
    const heroFileInput = getEl("hero-file-input") as HTMLInputElement | null;
    const heroAiInput = getEl("hero-ai-input") as HTMLInputElement | null;
    const heroAiGoBtn = getEl("hero-ai-go-btn") as HTMLButtonElement | null;
    const heroAiCredits = getEl("hero-ai-credits");

    // Editor Canvas
    const drawCanvas = getEl("draw-canvas") as HTMLCanvasElement | null;
    const ctx = drawCanvas ? drawCanvas.getContext("2d") : null;
    const canvasLoader = getEl("canvas-loader");

    // Tools
    const toolAdd = getEl("tool-add");
    const toolMove = getEl("tool-move");
    const toolDel = getEl("tool-del");
    const undoBtn = getEl("undo-btn");

    // Controls
    const dotCountSlider = getEl("dot-count-slider") as HTMLInputElement | null;
    const dotCountDisplay = getEl("dot-count-display");
    const pointsMinusBtn = getEl("points-minus-btn");
    const pointsPlusBtn = getEl("points-plus-btn");

    const fontSizeSlider = getEl("font-size-slider") as HTMLInputElement | null;
    const fontSizeValue = getEl("font-size-value");
    const dotSizeSlider = getEl("dot-size-slider") as HTMLInputElement | null;
    const dotSizeValue = getEl("dot-size-value");
    const dotColorPicker = getEl("dot-color-picker") as HTMLInputElement | null;

    const hintRadios = document.querySelectorAll('input[name="hint-type"]');
    const thicknessContainer = getEl("thickness-container");
    const thicknessSlider = getEl("thicknessSlider") as HTMLInputElement | null;
    const thicknessValue = getEl("thicknessValue");

    // Actions
    const clearBtn = getEl("clear-btn");

    // Download Buttons
    const sidebarPngBtn = getEl("sidebar-download-png-btn");
    const sidebarPdfBtn = getEl("sidebar-download-pdf-btn");
    const mobilePdfBtn = getEl("mobile-download-pdf-btn");
    const mobilePngBtn = getEl("mobile-download-png-btn");

    // Presets & Advanced
    const presetButtons = document.querySelectorAll(".preset-btn-js");

    const showTip = (
      message: string,
      type: "info" | "success" | "error" = "info"
    ) => {
      const oldTip = document.getElementById("custom-tip");
      if (oldTip) oldTip.remove();

      const tip = document.createElement("div");
      tip.id = "custom-tip";
      let bgClass =
        type === "error"
          ? "bg-red-500"
          : type === "success"
          ? "bg-green-500"
          : "bg-slate-800";

      tip.className = `fixed top-24 left-1/2 -translate-x-1/2 z-[9999] ${bgClass} text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-3 transition-all duration-300 transform translate-y-0 opacity-0`;
      tip.setAttribute("role", type === "error" ? "alert" : "status");
      const tipText = document.createElement("span");
      tipText.className = "font-medium text-sm";
      tipText.textContent = message;
      tip.appendChild(tipText);
      document.body.appendChild(tip);

      requestAnimationFrame(() => {
        tip.classList.remove("opacity-0");
        tip.classList.add("opacity-100", "translate-y-2");
      });
      setTimeout(() => {
        tip.classList.remove("opacity-100", "translate-y-2");
        tip.classList.add("opacity-0");
        setTimeout(() => tip.remove(), 300);
      }, 3000);
    };

    const clearWorkflowError = () => getEl("generator-workflow-status")?.remove();
    const syncOnlineRetry = () => {
      const online = getEl("generator-online-retry");
      if (online) online.hidden = Boolean(deviceOnly?.checked);
    };
    deviceOnly?.addEventListener("change", syncOnlineRetry);

    const showWorkflowError = (message: string, retry: () => void, local?: () => void, manual?: () => void) => {
      clearWorkflowError();
      const panel = document.createElement("div");
      panel.id = "generator-workflow-status";
      panel.className = "mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900";
      panel.setAttribute("role", "alert");
      const text = document.createElement("p");
      text.textContent = message;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = local ? processingCopy().onlineRetry : ui().retry;
      button.className = local
        ? "mt-2 min-h-11 w-full rounded-lg font-semibold text-slate-800 underline underline-offset-4"
        : "mt-3 min-h-11 rounded-lg bg-slate-900 px-4 py-2 font-bold text-white";
      button.addEventListener("click", retry, { once: true });
      panel.append(text);
      if (local) {
        button.id = "generator-online-retry";
        text.className = "font-bold";
        const hint = document.createElement("p");
        hint.className = "mt-1 text-slate-700";
        hint.textContent = processingCopy().continueHere;
        panel.append(hint);
        const fallback = document.createElement("button");
        fallback.type = "button";
        fallback.id = "generator-local-retry";
        fallback.className = "mt-3 block min-h-11 w-full rounded-lg bg-blue-700 px-3 py-2 font-bold text-white";
        fallback.textContent = processingCopy().localRetry;
        fallback.addEventListener("click", local, { once: true });
        panel.append(fallback);
      }
      if (manual) {
        const fallback = document.createElement("button");
        fallback.type = "button";
        fallback.id = "generator-manual-retry";
        fallback.className = "mt-3 block min-h-11 w-full rounded-lg border border-blue-700 bg-white px-3 py-2 font-bold text-blue-800";
        fallback.textContent = ui().manualRetry;
        fallback.addEventListener("click", manual, { once: true });
        panel.append(fallback);
      }
      panel.append(button);
      getEl("hero-upload-btn")?.before(panel);
      syncOnlineRetry();
      panel.tabIndex = -1;
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: "center" });
    };

    const updateDownloads = () => {
      [sidebarPngBtn, sidebarPdfBtn, mobilePngBtn, mobilePdfBtn].forEach((button) => {
        if (button instanceof HTMLButtonElement) button.disabled = processing || exportInProgress || state.dots.length < 2;
      });
    };
    const toggleLoader = (show: boolean, text: string = ui().processing) => {
      processing = show;
      updateDownloads();
      if (!canvasLoader) return;
      if (show) {
        canvasLoader.classList.remove("hidden");
        const p = canvasLoader.querySelector("p");
        if (p) p.textContent = text;
      } else {
        canvasLoader.classList.add("hidden");
      }
    };

    const detectIsPhoto = (imgElement: HTMLImageElement) => {
      if (typeof window.cv === "undefined" || !cvReady) return false;
      const cv = window.cv;
      // Saturation needs only a thumbnail. Avoid allocating full camera frames in WASM.
      const sample = document.createElement("canvas");
      const ratio = Math.min(1, 256 / Math.max(imgElement.naturalWidth, imgElement.naturalHeight));
      sample.width = Math.max(1, Math.round(imgElement.naturalWidth * ratio));
      sample.height = Math.max(1, Math.round(imgElement.naturalHeight * ratio));
      const context = sample.getContext("2d");
      if (!context) return false;
      const mats: any[] = [];
      try {
        context.drawImage(imgElement, 0, 0, sample.width, sample.height);
        const src = cv.imread(sample);
        mats.push(src);
        const hsv = new cv.Mat();
        mats.push(hsv);
        cv.cvtColor(src, hsv, cv.COLOR_RGBA2RGB);
        cv.cvtColor(hsv, hsv, cv.COLOR_RGB2HSV);
        return cv.mean(hsv)[1] > 15;
      } catch {
        return false;
      } finally {
        mats.reverse().forEach(mat => mat.delete());
      }
    };

    // Bound the photo service payload without changing small source files or export size.
    const boundedSource = (img: HTMLImageElement) => {
      const size = Math.max(img.naturalWidth, img.naturalHeight);
      if (!size) throw new Error("Empty image");
      const scale = Math.min(1, 2000 / size);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No image context");
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas;
    };
    const canvasBlob = (canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Image encoding timed out")), 15000);
        try {
          canvas.toBlob(blob => {
            clearTimeout(timer);
            if (blob?.size) resolve(blob);
            else reject(new Error("Image encoding failed"));
          }, type, quality);
        } catch (error) {
          clearTimeout(timer);
          reject(error);
        }
      });
    const photoPayload = async (file: File, img: HTMLImageElement) => {
      if (Math.max(img.naturalWidth, img.naturalHeight) <= 2000 && file.size <= 5 * 1024 * 1024) return file;
      const canvas = boundedSource(img);
      try {
        const type = /image\/(jpeg|heic|heif)/i.test(file.type) ? "image/jpeg" : "image/png";
        const blob = await canvasBlob(canvas, type, 0.92);
        return new File([blob], type === "image/jpeg" ? "photo.jpg" : "photo.png", { type: blob.type });
      } finally {
        canvas.width = canvas.height = 0;
      }
    };
    const removeBackgroundApi = async (file: File, attempt: ProcessingAttempt) => {
      const formData = new FormData();
      formData.append("file", file);
      const controller = new AbortController();
      photoController = controller;
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        attempt.photoStep = "request";
        const res = await fetch(RMBG_API_URL, { method: "POST", body: formData, signal: controller.signal });
        if (!res.ok) {
          attempt.failure = "service";
          throw new Error("Background service unavailable");
        }
        attempt.photoStep = "response";
        return await res.blob();
      } catch (error) {
        attempt.failure ??= controller.signal.aborted ? "timeout" : "network";
        throw error;
      } finally {
        clearTimeout(timeout);
        if (photoController === controller) photoController = null;
      }
    };

    const applyHighDefSketchLogic = async (
      imgEl: HTMLImageElement
    ): Promise<File> => {
      const cv = window.cv;
      const MAX_PROC_SIZE = 1500;
      let scaleToFit = Math.min(
        1.0,
        MAX_PROC_SIZE / Math.max(imgEl.width, imgEl.height)
      );

      let canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(imgEl.width * scaleToFit));
      canvas.height = Math.max(1, Math.round(imgEl.height * scaleToFit));
      let ctx2 = canvas.getContext("2d");
      if (!ctx2) throw new Error("Could not get context");
      ctx2.drawImage(imgEl, 0, 0, canvas.width, canvas.height);

      let src = cv.imread(canvas);
      let origW = src.cols;
      let origH = src.rows;
      let mats: any[] = [src];

      try {
        if (src.type() !== cv.CV_8UC4) {
          let tmp = new cv.Mat();
          cv.cvtColor(src, tmp, cv.COLOR_RGB2RGBA);
          src.delete();
          src = tmp;
          mats[0] = src;
        }

        let padPercent = SKETCH_CONFIG.Padding / 100;
        let targetW = Math.max(1, Math.floor(origW * (1 - padPercent)));
        let targetH = Math.max(1, Math.floor(origH * (1 - padPercent)));
        let offsetX = Math.floor((origW - targetW) / 2);
        let offsetY = Math.floor((origH - targetH) / 2);

        let paddedSrc = new cv.Mat(
          origH,
          origW,
          cv.CV_8UC4,
          new cv.Scalar(255, 255, 255, 0)
        );
        mats.push(paddedSrc);

        let resizedInner = new cv.Mat();
        mats.push(resizedInner);
        cv.resize(
          src,
          resizedInner,
          new cv.Size(targetW, targetH),
          0,
          0,
          cv.INTER_AREA
        );

        let rect = new cv.Rect(offsetX, offsetY, targetW, targetH);
        let roi = paddedSrc.roi(rect);
        mats.push(roi);
        resizedInner.copyTo(roi);

        // Cap the working planes, not the final sketch or export resolution.
        const superScale = Math.min(SKETCH_CONFIG.SuperScale, 2000 / Math.max(origW, origH));
        const bigW = Math.round(origW * superScale);
        const bigH = Math.round(origH * superScale);
        let bigSrc = new cv.Mat();
        mats.push(bigSrc);
        cv.resize(
          paddedSrc,
          bigSrc,
          new cv.Size(bigW, bigH),
          0,
          0,
          cv.INTER_CUBIC
        );

        let bigGray = new cv.Mat();
        mats.push(bigGray);
        cv.cvtColor(bigSrc, bigGray, cv.COLOR_RGBA2GRAY);

        let bigSketch = new cv.Mat();
        mats.push(bigSketch);
        let bigB = Math.round(SKETCH_CONFIG.BlockSize * superScale);
        if (bigB % 2 === 0) bigB++;
        cv.adaptiveThreshold(
          bigGray,
          bigSketch,
          255,
          cv.ADAPTIVE_THRESH_GAUSSIAN_C,
          cv.THRESH_BINARY,
          bigB,
          SKETCH_CONFIG.C
        );

        let rgbaPlanes = new cv.MatVector();
        mats.push(rgbaPlanes);
        cv.split(bigSrc, rgbaPlanes);
        let alpha = rgbaPlanes.get(3);
        mats.push(alpha);

        let mask = new cv.Mat();
        mats.push(mask);
        cv.threshold(alpha, mask, 10, 255, cv.THRESH_BINARY);

        let maskInv = new cv.Mat();
        mats.push(maskInv);
        cv.bitwise_not(mask, maskInv);
        bigSketch.setTo(new cv.Scalar(255, 255, 255, 255), maskInv);

        let contours = new cv.MatVector();
        mats.push(contours);
        let hierarchy = new cv.Mat();
        mats.push(hierarchy);
        cv.findContours(
          mask,
          contours,
          hierarchy,
          cv.RETR_EXTERNAL,
          cv.CHAIN_APPROX_SIMPLE
        );
        for (let i = 0; i < contours.size(); ++i) {
          cv.drawContours(
            bigSketch,
            contours,
            i,
            new cv.Scalar(0, 0, 0, 255),
            Math.round(superScale),
            cv.LINE_AA
          );
        }

        let finalSketch = new cv.Mat();
        mats.push(finalSketch);
        cv.resize(
          bigSketch,
          finalSketch,
          new cv.Size(origW, origH),
          0,
          0,
          cv.INTER_AREA
        );

        const outputCanvas = document.createElement("canvas");
        cv.imshow(outputCanvas, finalSketch);

        return canvasBlob(outputCanvas, "image/png")
          .then(blob => new File([blob], "processed_sketch.png", { type: "image/png" }))
          .finally(() => { outputCanvas.width = outputCanvas.height = 0; });
      } finally {
        mats.reverse().forEach(mat => mat.delete());
        canvas.width = canvas.height = 0;
      }
    };

    const loadImageEl = (f: Blob | File): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(f);
        const timeout = setTimeout(() => {
          img.src = "";
          URL.revokeObjectURL(url);
          reject(new Error("Image decoding timed out"));
        }, 15000);
        img.onload = () => { clearTimeout(timeout); resolve(img); };
        img.onerror = () => {
          clearTimeout(timeout);
          URL.revokeObjectURL(url);
          reject(new Error("Image load failed"));
        };
        img.src = url;
      });
    };

    const switchView = (view: "landing" | "editor") => {
      if (!landingView || !editorView) return;
      if (view === "editor") {
        landingView.classList.add("hidden");
        editorView.classList.remove("hidden");
        if (feedbackbtn) feedbackbtn.classList.add("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        editorView.classList.add("hidden");
        landingView.classList.remove("hidden");
        if (feedbackbtn) feedbackbtn.classList.remove("hidden");
        resetState();
      }
    };

    const resetState = () => {
      finishUpload("processing_cancelled");
      currentUpload = null;
      localOnly = false;
      manualOnly = false;
      manualRecoveryStarted = null;
      photoController?.abort();
      clearTimeout(detectionTimer);
      state.draggedDotIndex = -1;
      getEl("generator-editor-note")?.remove();
      operationId++;
      clearWorkflowError();
      getEl("generator-example-progress")?.remove();
      if (debounceTimer) clearTimeout(debounceTimer);
      toggleLoader(false);
      if (state.originalImage) state.originalImage.width = state.originalImage.height = 0;
      state.originalImage = null;
      state.internalHintImage = null;
      setAutomaticControls(true);
      state.dots = [];
      state.history = [];
      redraw();
      updateDotCountUI();
      if (heroFileInput) heroFileInput.value = "";
    };

    const loadFileToCanvas = async (file: File | Blob, requestId = operationId, decoded?: HTMLImageElement) => {
      if (!drawCanvas) return;
      const img = decoded ?? await loadImageEl(file);
      try {
        if (requestId !== operationId) return;
        state.originalImage = boundedSource(img);
        const scale = 2000 / Math.max(state.originalImage.width, state.originalImage.height);
        drawCanvas.width = Math.max(1, Math.floor(state.originalImage.width * scale));
        drawCanvas.height = Math.max(1, Math.floor(state.originalImage.height * scale));
        state.dots = [];
        state.history = [];
        state.internalHintImage = null;
        if (manualOnly) {
          setAutomaticControls(false);
          state.config.hint = "trace";
          hintRadios.forEach(r => { if (r instanceof HTMLInputElement) r.checked = r.value === "trace"; });
          thicknessContainer?.classList.add("hidden");
          toolAdd?.click();
          saveHistory();
          redraw();
          toggleLoader(false);
          updateDotCountUI();
          return "manual";
        }
        if (state.config.hint === "internal" && cvReady) {
          state.internalHintImage = generateInternalHintImage();
        }
        redraw();
        return runAutoDetect();
      } finally {
        if (!decoded) { URL.revokeObjectURL(img.src); img.src = ""; }
      }
    };

    const setAutomaticControls = (enabled: boolean) => {
      [dotCountSlider, pointsMinusBtn, pointsPlusBtn, ...presetButtons].forEach(element => {
        if (element instanceof HTMLInputElement || element instanceof HTMLButtonElement) element.disabled = !enabled;
      });

      // Manual recovery has no processed hint. Keep trace and no hint available.
      hintRadios.forEach(radio => {
        if (!(radio instanceof HTMLInputElement) || radio.value !== "internal") return;
        radio.disabled = !enabled;
        const label = radio.closest("label");
        if (label) label.style.display = enabled ? "" : "none";
      });
    };
    const handleFile = async (file: File, inputSource: InputSource = "upload", retry?: Retry) => {
      if (!file || (!file.type.startsWith("image/") && !(file.type === "" && /\.(?:png|jpe?g|webp|gif|bmp|heic|heif|avif)$/i.test(file.name)))) {
        toggleLoader(false);
        return showTip(ui().invalidFile, "error");
      }

      resetState();
      // Snapshot the choice before decoding. A local attempt must stay local
      // through retries, automatic re-detection and exports of this picture.
      const initialMode = retry?.initialMode ?? (deviceOnly?.checked ? "local_first" : "standard");
      const mode = retry?.mode ?? initialMode;
      manualOnly = mode === "manual_retry";
      localOnly = mode === "local_first" || mode === "local_retry" || manualOnly;
      const context: UploadContext = {
        input_source: inputSource, upload_attempt: ++uploadNumber, processing_mode: mode,
        attempt_kind: retry?.kind ?? "initial", initial_mode: initialMode,
        ...(retry && { initial_failure: retry.initialFailure }),
      };
      currentUpload = context;
      const attempt: ProcessingAttempt = { started: performance.now(), stage: "dependency" };
      pendingUpload = attempt;
      trackEvent("user_upload_image", {
        ...currentUpload,
        file_type: file.type,
        file_size: Math.round(file.size / 1024) + "KB",
      });

      const requestId = operationId;
      switchView("editor");
      toggleLoader(true, ui().loadingProcessor);
      let sourceImage: HTMLImageElement | null = null;

      try {
        if (!manualOnly && (typeof window.cv === "undefined" || !cvReady)) {
          await loadOpenCv();
        }

        if (requestId !== operationId) return;
        attempt.stage = "decode";
        toggleLoader(true, ui().openingImage);
        sourceImage = await loadImageEl(file);
        if (requestId !== operationId) return;
        const isPhoto = !localOnly && detectIsPhoto(sourceImage);
        let fileToProcess: File | Blob = file;

        if (isPhoto) {
          attempt.stage = "photo";
          toggleLoader(true, ui().removingBackground);
          try {
            attempt.photoStep = "prepare";
            const payload = await photoPayload(file, sourceImage);
            if (requestId !== operationId) return;
            const noBgBlob = await removeBackgroundApi(payload, attempt);
            if (requestId !== operationId) return;
            URL.revokeObjectURL(sourceImage.src);
            sourceImage.src = "";
            sourceImage = null;
            toggleLoader(true, ui().refiningSketch);
            const noBgImg = await loadImageEl(noBgBlob);
            try {
              if (requestId !== operationId) return;
              attempt.photoStep = "sketch";
              fileToProcess = await applyHighDefSketchLogic(noBgImg);
            } finally {
              URL.revokeObjectURL(noBgImg.src);
              noBgImg.src = "";
            }
          } catch (err) {
            if (requestId !== operationId) return;
            console.error("DEBUG - Photo Process Failed:", err);
            throw new Error("Photo preprocessing failed");
          }
        }

        if (requestId !== operationId) return;
        attempt.stage = manualOnly ? "manual" : "detect";
        toggleLoader(true, ui().creatingDots);
        const detection = await loadFileToCanvas(fileToProcess, requestId, isPhoto ? undefined : sourceImage ?? undefined);
        if (requestId !== operationId) return;
        if (detection === "manual") return; // Wait for two actual dots, not just an opened image.
        if (detection === "no_outline") attempt.stage = "no_outline";
        if (detection === "ready" && ctx) {
          finishUpload("preview_ready");
        } else {
          finishUpload("processing_error");
          if (state.originalImage) manualRecoveryStarted = performance.now();
        }
      } catch (e) {
        console.error("DEBUG - Global Workflow Error:", e);
        if (requestId !== operationId) return;
        finishUpload("processing_error");
        switchView("landing");
        const copy = processingCopy();
        const photoFailure = attempt.stage === "photo";
        const photoMessages = { network: copy.network, timeout: copy.timeout, service: copy.unavailable };
        const message = photoFailure
          ? attempt.failure ? photoMessages[attempt.failure] : copy.incomplete
          : attempt.stage === "dependency" ? ui().dependencyFailed : ui().imageFailed;
        const resume = (next: RetryMode, kind: Retry["kind"]) => {
          void handleFile(file, inputSource, {
            mode: next, kind, initialMode, initialFailure: context.initial_failure ?? attempt.stage,
          });
        };
        const retrySame = () => {
          if (mode === "manual_retry") return resume("manual_retry", "retry");
          if (mode === "local_first" || mode === "local_retry") return resume("local_retry", "retry");
          // The setting can change while an error panel is open.
          if (deviceOnly?.checked) return resume("local_retry", "recovery");
          resume("standard_retry", "retry");
        };
        showWorkflowError(
          message, retrySame,
          photoFailure ? () => resume("local_retry", "recovery") : undefined,
          mode !== "manual_retry" && (attempt.stage === "dependency" || photoFailure || attempt.stage === "detect")
            ? () => resume("manual_retry", "recovery")
            : undefined
        );
      } finally {
        if (sourceImage) { URL.revokeObjectURL(sourceImage.src); sourceImage.src = ""; }
      }
    };

    const runAutoDetect = (): "ready" | "no_outline" | undefined => {
      if (!state.originalImage || !drawCanvas || manualOnly) return;
      const cv = window.cv;
      if (typeof cv === "undefined" || !cvReady) {
        toggleLoader(false);
        showTip(ui().unavailable, "error");
        return;
      }

      const mats: any[] = [];
      try {
        toggleLoader(true, ui().detectingLines);

        const tempCanvas = document.createElement("canvas");
        const processWidth = 1000;
        const processScale = Math.min(
          1,
          processWidth / Math.max(drawCanvas.width, drawCanvas.height)
        );

        const w = Math.floor(drawCanvas.width * processScale);
        const h = Math.floor(drawCanvas.height * processScale);

        if (w === 0 || h === 0) throw new Error("Empty canvas");

        tempCanvas.width = w;
        tempCanvas.height = h;

        const tCtx = tempCanvas.getContext("2d");
        if (!tCtx) throw new Error("No canvas context");
        // Match the white worksheet, including black outlines on transparent PNGs.
        tCtx.fillStyle = "#fff";
        tCtx.fillRect(0, 0, w, h);
        tCtx.drawImage(state.originalImage, 0, 0, w, h);

        let imgData = tCtx.getImageData(0, 0, w, h);
        let src = cv.matFromImageData(imgData);

        mats.push(src);
        const gray = new cv.Mat();
        mats.push(gray);
        const binary = new cv.Mat();
        mats.push(binary);
        const contours = new cv.MatVector();
        mats.push(contours);
        const hierarchy = new cv.Mat();
        mats.push(hierarchy);

        cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
        cv.adaptiveThreshold(
          gray,
          binary,
          255,
          cv.ADAPTIVE_THRESH_GAUSSIAN_C,
          cv.THRESH_BINARY_INV,
          11,
          2
        );

        let M = cv.Mat.ones(3, 3, cv.CV_8U);
        mats.push(M);
        cv.dilate(binary, binary, M);

        cv.findContours(
          binary,
          contours,
          hierarchy,
          cv.RETR_EXTERNAL,
          cv.CHAIN_APPROX_NONE
        );

        let allPoints: Point[] = [];
        let maxArea = 0;
        let maxContourIndex = -1;

        for (let i = 0; i < contours.size(); i++) {
          const cnt = contours.get(i);
          try {
            const area = cv.contourArea(cnt);
            if (area > 100 && area > maxArea) {
              maxArea = area;
              maxContourIndex = i;
            }
          } finally {
            cnt.delete();
          }
        }

        if (maxContourIndex !== -1) {
          let mainContour = contours.get(maxContourIndex);
          mats.push(mainContour);
          let approx = new cv.Mat();
          mats.push(approx);
          cv.approxPolyDP(
            mainContour,
            approx,
            cv.arcLength(mainContour, true) * 0.001,
            true
          );

          for (let j = 0; j < approx.rows; j++) {
            allPoints.push({
              x: approx.data32S[j * 2] / processScale,
              y: approx.data32S[j * 2 + 1] / processScale,
            });
          }
        }

        const targetCount = dotCountSlider
          ? parseInt(dotCountSlider.value)
          : 25;
        state.dots =
          allPoints.length > 0 ? resampleDots(allPoints, targetCount) : [];

        saveHistory();
        redraw();
        updateDotCountUI();
        if (state.dots.length === 0) {
          toolAdd?.click();
          return "no_outline";
        }
        if (state.dots.length >= 2) return "ready";
      } catch (e) {
        state.dots = [];
        saveHistory();
        toolAdd?.click();
        redraw();
        updateDotCountUI();
        showTip(ui().outlineFailed, "error");
        console.error("Auto detect runtime error:", e);
      } finally {
        toggleLoader(false);
        mats.reverse().forEach(mat => mat.delete());
        // In English classroom tools, generating a preview must never publish it.
        if (!localOnly && localeRef.current !== "en" && userRef.current && state.dots.length > 0) {
          autoSavePuzzle();
        }
      }
    };

    const scheduleDetection = () => {
      clearTimeout(detectionTimer);
      detectionTimer = setTimeout(runAutoDetect, 50);
    };

    const interpolatePoints = (points: Point[], minCount: number): Point[] => {
      let result: Point[] = [];
      for (let i = 0; i < points.length - 1; i++) {
        result.push(points[i]);
        result.push({
          x: (points[i].x + points[i + 1].x) / 2,
          y: (points[i].y + points[i + 1].y) / 2,
        });
      }
      result.push(points[points.length - 1]);
      return result.length < minCount
        ? interpolatePoints(result, minCount)
        : result;
    };

    const resampleDots = (points: Point[], targetCount: number): Point[] => {
      if (points.length < 2) return points;
      if (points.length < targetCount * 2)
        points = interpolatePoints(points, targetCount * 3);

      const closedPoints = [...points, points[0]];
      let totalLength = 0;
      const cumLengths = [0];

      for (let i = 0; i < closedPoints.length - 1; i++) {
        totalLength += Math.hypot(
          closedPoints[i + 1].x - closedPoints[i].x,
          closedPoints[i + 1].y - closedPoints[i].y
        );
        cumLengths.push(totalLength);
      }

      const step = totalLength / targetCount;
      const newPoints: Point[] = [];

      for (let i = 0; i < targetCount; i++) {
        const targetDist = i * step;
        let j = 0;
        while (j < cumLengths.length - 1 && cumLengths[j + 1] < targetDist) j++;

        const segmentStartDist = cumLengths[j];
        const segmentLength = cumLengths[j + 1] - cumLengths[j];
        const t =
          segmentLength === 0
            ? 0
            : (targetDist - segmentStartDist) / segmentLength;

        newPoints.push({
          x:
            closedPoints[j].x + (closedPoints[j + 1].x - closedPoints[j].x) * t,
          y:
            closedPoints[j].y + (closedPoints[j + 1].y - closedPoints[j].y) * t,
        });
      }
      return newPoints;
    };

    const generateInternalHintImage = (): HTMLCanvasElement | null => {
      const cv = window.cv;
      if (!state.originalImage || manualOnly || typeof cv === "undefined" || !cvReady)
        return null;
      const mats: any[] = [];
      try {
        const tempCanvas = document.createElement("canvas");
        const w = drawCanvas!.width,
          h = drawCanvas!.height;
        tempCanvas.width = w;
        tempCanvas.height = h;

        const tCtx = tempCanvas.getContext("2d");
        if (!tCtx) return null;
        tCtx.fillStyle = "#FFFFFF";
        tCtx.fillRect(0, 0, w, h);
        tCtx.drawImage(state.originalImage, 0, 0, w, h);

        const src = cv.matFromImageData(tCtx.getImageData(0, 0, w, h)); mats.push(src);
        const gray = new cv.Mat(); mats.push(gray);
        const binary = new cv.Mat(); mats.push(binary);
        const contours = new cv.MatVector(); mats.push(contours);
        const hierarchy = new cv.Mat(); mats.push(hierarchy);

        cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
        cv.threshold(
          gray,
          binary,
          127,
          255,
          cv.THRESH_BINARY_INV | cv.THRESH_OTSU
        );
        cv.findContours(
          binary,
          contours,
          hierarchy,
          cv.RETR_EXTERNAL,
          cv.CHAIN_APPROX_SIMPLE
        );

        const thickness = Math.max(2, state.config.eraseThickness * (w / 1000));
        cv.drawContours(
          src,
          contours,
          -1,
          new cv.Scalar(255, 255, 255, 255),
          thickness
        );

        const outputCanvas = document.createElement("canvas");
        outputCanvas.width = w;
        outputCanvas.height = h;
        cv.imshow(outputCanvas, src);

        return outputCanvas;
      } catch (e) {
        console.error("Internal Lines Error:", e);
        return null;
      } finally {
        mats.reverse().forEach(mat => mat.delete());
      }
    };

    const redraw = () => {
      if (!ctx || !drawCanvas) return;
      ctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      // Match the white editor surface in PNG/PDF exports, including "No hint".
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);

      if (state.config.hint !== "no" && state.originalImage) {
        ctx.save();
        if (state.config.hint === "trace") {
          ctx.globalAlpha = 0.3;
          ctx.drawImage(
            state.originalImage,
            0,
            0,
            drawCanvas.width,
            drawCanvas.height
          );
        } else if (state.config.hint === "internal") {
          // Keep dots and labels on white if hint processing fails, including on export.
          if (state.internalHintImage) {
            ctx.drawImage(state.internalHintImage, 0, 0, drawCanvas.width, drawCanvas.height);
          }
        } else {
          ctx.drawImage(
            state.originalImage,
            0,
            0,
            drawCanvas.width,
            drawCanvas.height
          );
        }
        ctx.restore();
      }

      const scale = Math.max(0.5, drawCanvas.width / 1000);
      const r = state.config.dotRadius * scale;
      const fontSize = state.config.fontSize * scale;

      ctx.font = `bold ${fontSize}px Poppins, Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      state.dots.forEach((dot) => {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
        ctx.fillStyle = state.config.dotColor;
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2 * scale;
        ctx.stroke();
      });
      const layout = layoutGeneratorLabels(state.dots, drawCanvas.width, drawCanvas.height, fontSize, r, (text) => ctx.measureText(text).width);
      crowdedLabels = layout.crowded;
      layout.labels.forEach((label) => {
        ctx.fillStyle = "#000";
        ctx.strokeStyle = "white";
        ctx.lineWidth = 3 * scale;
        ctx.strokeText(label.text, label.x, label.y);
        ctx.fillText(label.text, label.x, label.y);
      });
    };

    const getEventPos = (e: MouseEvent | TouchEvent): Point => {
      if (!drawCanvas) return { x: 0, y: 0 };
      const rect = drawCanvas.getBoundingClientRect();
      const canvasRatio = drawCanvas.width / drawCanvas.height;
      const rectRatio = rect.width / rect.height;
      let displayWidth, displayHeight, offsetX, offsetY;

      if (canvasRatio > rectRatio) {
        displayWidth = rect.width;
        displayHeight = rect.width / canvasRatio;
        offsetX = 0;
        offsetY = (rect.height - displayHeight) / 2;
      } else {
        displayHeight = rect.height;
        displayWidth = rect.height * canvasRatio;
        offsetX = (rect.width - displayWidth) / 2;
        offsetY = 0;
      }

      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      return {
        x: ((clientX - rect.left - offsetX) * drawCanvas.width) / displayWidth,
        y: ((clientY - rect.top - offsetY) * drawCanvas.height) / displayHeight,
      };
    };

    const saveHistory = () => {
      if (state.history.length > 20) state.history.shift();
      state.history.push(JSON.parse(JSON.stringify(state.dots)));
    };

    const performUndo = () => {
      // History stores post-edit snapshots. Discard the current one first.
      if (state.history.length > 1) {
        state.history.pop();
        state.dots = state.history[state.history.length - 1].map(dot => ({ ...dot }));
        redraw();
        updateDotCountUI();
      }
    };

    const updateDotCountUI = () => {
      updateDownloads();
      const note = getEl("generator-editor-note");
      if (!state.originalImage || state.dots.length >= 2) {
        note?.remove();
      } else if (!note && drawCanvas) {
        const notice = document.createElement("p");
        notice.id = "generator-editor-note";
        notice.className = "px-4 py-3 text-sm bg-amber-50 text-amber-950 relative z-10";
        notice.setAttribute("role", "status");
        notice.textContent = manualOnly ? ui().manualInstructions : processingCopy().noOutline;
        drawCanvas.parentElement?.before(notice);
      }
      if (dotCountDisplay) {
        dotCountDisplay.textContent = `${state.dots.length} ${ui().dotsUnit}`;
      }
    };

    const handleInputStart = (e: MouseEvent | TouchEvent) => {
      if (!state.originalImage || !drawCanvas || processing) return;
      if (e.type === "touchstart") (e as TouchEvent).preventDefault();
      const pos = getEventPos(e);
      if (pos.x < 0 || pos.y < 0 || pos.x > drawCanvas.width || pos.y > drawCanvas.height) return;
      const scale = Math.max(1, drawCanvas.width / 1000);
      const hitRadius = state.config.dotRadius * scale + 20 * scale;
      const idx = state.dots.findIndex(
        (d) => Math.hypot(d.x - pos.x, d.y - pos.y) < hitRadius
      );

      if (state.activeTool === "del" && idx !== -1) {
        state.dots.splice(idx, 1);
        saveHistory();
        redraw();
        updateDotCountUI();
      } else if (state.activeTool === "move" && idx !== -1) {
        state.draggedDotIndex = idx;
        drawCanvas.style.cursor = "grabbing";
      } else if (state.activeTool === "add" && idx === -1) {
        state.dots.push(pos);
        saveHistory();
        redraw();
        updateDotCountUI();
        if (state.dots.length >= 2 && currentUpload) {
          if (manualOnly && pendingUpload) {
            finishUpload("preview_ready");
          } else if (manualRecoveryStarted !== null) {
            currentUpload.processing_mode = "manual_recovery";
            currentUpload.attempt_kind = "recovery";
            trackEvent("generator_preview_ready", {
              ...currentUpload, processing_stage: "manual",
              elapsed_bucket: elapsedBucket(manualRecoveryStarted),
            });
            manualRecoveryStarted = null;
          }
        }
      }
    };

    const handleInputMove = (e: MouseEvent | TouchEvent) => {
      if (state.activeTool === "move" && state.draggedDotIndex !== -1) {
        if (e.type === "touchmove") (e as TouchEvent).preventDefault();
        const pos = getEventPos(e);
        if (drawCanvas) state.dots[state.draggedDotIndex] = {
          x: Math.max(0, Math.min(drawCanvas.width, pos.x)),
          y: Math.max(0, Math.min(drawCanvas.height, pos.y)),
        };
        redraw();
      }
    };

    const handleInputEnd = () => {
      if (state.activeTool === "move" && state.draggedDotIndex !== -1) {
        state.draggedDotIndex = -1;
        if (drawCanvas) drawCanvas.style.cursor = "grab";
        saveHistory();
      }
    };

    if (drawCanvas) {
      drawCanvas.addEventListener(
        "mousedown",
        handleInputStart as EventListener
      );
      drawCanvas.addEventListener(
        "mousemove",
        handleInputMove as EventListener
      );
      drawCanvas.addEventListener("mouseup", handleInputEnd);
      drawCanvas.addEventListener(
        "touchstart",
        handleInputStart as EventListener,
        { passive: false }
      );
      drawCanvas.addEventListener(
        "touchmove",
        handleInputMove as EventListener,
        { passive: false }
      );
      drawCanvas.addEventListener("touchend", handleInputEnd);
      drawCanvas.addEventListener("touchcancel", handleInputEnd);
    }

    const updateConfig = (key: keyof Config, val: any) => {
      (state.config as any)[key] = val;
      if (
        (key === "hint" && val === "internal") ||
        (key === "eraseThickness" && state.config.hint === "internal")
      ) {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          state.internalHintImage = generateInternalHintImage();
          redraw();
        }, 50);
      } else {
        redraw();
      }
      if (key === "hint" && val !== "internal") state.internalHintImage = null;
    };

    if (fontSizeSlider) {
      fontSizeSlider.addEventListener("input", (e) => {
        const val = (e.target as HTMLInputElement).value;
        if (fontSizeValue) fontSizeValue.textContent = val;
        updateConfig("fontSize", parseInt(val, 10));
      });
    }
    if (dotSizeSlider) {
      dotSizeSlider.addEventListener("input", (e) => {
        const val = (e.target as HTMLInputElement).value;
        if (dotSizeValue) dotSizeValue.textContent = val;
        updateConfig("dotRadius", parseInt(val, 10));
      });
    }
    if (thicknessSlider) {
      thicknessSlider.addEventListener("input", (e) => {
        const val = (e.target as HTMLInputElement).value;
        if (thicknessValue) thicknessValue.textContent = val;
        updateConfig("eraseThickness", parseInt(val, 10));
      });
    }
    if (dotColorPicker) {
      dotColorPicker.addEventListener("input", (e) =>
        updateConfig("dotColor", (e.target as HTMLInputElement).value)
      );
    }

    hintRadios.forEach((r) =>
      r.addEventListener("change", (e) => {
        const val = (e.target as HTMLInputElement).value;
        updateConfig("hint", val);
        if (thicknessContainer)
          thicknessContainer.classList.toggle("hidden", val !== "internal");
      })
    );

    if (dotCountSlider) {
      dotCountSlider.addEventListener("input", (e) => {
        if (dotCountDisplay)
          dotCountDisplay.textContent = `${
            (e.target as HTMLInputElement).value
          } ${ui().dotsUnit}`;
      });
      dotCountSlider.addEventListener("change", () => {
        if (!manualOnly && typeof window.cv !== "undefined" && state.originalImage) {
          toggleLoader(true, ui().updatingDots);
          scheduleDetection();
        }
      });
    }

    if (pointsPlusBtn && dotCountSlider && dotCountDisplay) {
      pointsPlusBtn.addEventListener("click", () => {
        let val = parseInt(dotCountSlider.value, 10);
        if (val < 200) {
          dotCountSlider.value = `${++val}`;
          dotCountDisplay.textContent = `${val} ${ui().dotsUnit}`;
          dotCountSlider.dispatchEvent(new Event("change"));
        }
      });
    }

    if (pointsMinusBtn && dotCountSlider && dotCountDisplay) {
      pointsMinusBtn.addEventListener("click", () => {
        let val = parseInt(dotCountSlider.value, 10);
        if (val > 5) {
          dotCountSlider.value = `${--val}`;
          dotCountDisplay.textContent = `${val} ${ui().dotsUnit}`;
          dotCountSlider.dispatchEvent(new Event("change"));
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (
          typeof window !== "undefined" &&
          window.confirm(
            ui().clearConfirm
          )
        ) {
          trackEvent("clear_canvas", { dots_before: state.dots.length });
          state.dots = [];
          saveHistory();
          redraw();
          updateDotCountUI();
          if (dotCountSlider) {
            dotCountSlider.value = "0";
          }
          showTip(ui().cleared, "success");
        }
      });
    }

    const getAiUsage = () => {
      const today = new Date().toLocaleDateString();
      let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (data.date !== today) {
        data = { date: today, count: 0, extra: 0, shareDate: null };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
      return data;
    };
    // ★ 2. AI 生成核心事件
    if (heroAiGoBtn) {
      // 注意：如果是未登录状态，上面的 onclick 会覆盖这个事件，这是正确的。
      heroAiGoBtn.addEventListener("click", async (e) => {
        if (!userRef.current) return;

        e.preventDefault();
        const prompt = heroAiInput?.value.trim() || "";
        if (prompt.length < 3)
          return showTip("Please enter a description.", "error");

        trackEvent("ai_generate_start", { prompt_length: prompt.length });

        heroAiGoBtn.disabled = true;
        heroAiGoBtn.innerHTML =
          '<svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>';

        switchView("editor");
        toggleLoader(true, "AI is creating your puzzle...");

        try {
          const token = localStorage.getItem("auth_token");
          const res = await fetch("/api/doubao", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              prompt:
                prompt +
                ", simple black and white line art, coloring book style, white background, no shading, clear outlines",
            }),
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => null);
            throw new Error(
              errData?.error || "Something went wrong. Please try again."
            );
          }
          const blob = await res.blob();
          trackEvent("ai_generate_success");

          // 扣除积分
          const newCredits = (
            parseInt(userRef.current.credits, 10) - 1
          ).toString();
          userRef.current.credits = newCredits;
          localStorage.setItem("app_user", JSON.stringify(userRef.current));

          const aiFile = new File([blob], `ai_${Date.now()}.png`, {
            type: blob.type,
          });
          // 调用之前存在的 loadFileToCanvas 方法
          // loadFileToCanvas(aiFile);
        } catch (e: any) {
          trackEvent("ai_generate_fail", { error: e.message });

          showTip(e.message, "error");
          switchView("landing");
        } finally {
          toggleLoader(false);
        }
      });
    }

    // ★ 3. 下载后的 Upsell 弹窗
    const showUpsellTip = () => {
      const currentUser = userRef.current;
      if (String(currentUser?.plan || "free").toLowerCase() !== "free") return; // 付费用户不打扰

      const [question, action] = creditPrompt[localeRef.current] ?? creditPrompt.en;
      const existingTip = document.getElementById("upsell-toast");
      if (existingTip) existingTip.remove();

      const toast = document.createElement("div");
      toast.id = "upsell-toast";
      toast.className = `fixed bottom-6 right-6 z-[100] max-w-sm w-full bg-slate-900 text-white rounded-xl shadow-2xl flex flex-col p-5 cursor-pointer transform transition-all duration-500 translate-y-[120%] border border-slate-700`;

      toast.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <h4 class="font-bold text-brand-blue flex items-center gap-2">
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
                    ${ui().downloadDispatched}
                </h4>
                <button id="close-toast" class="text-slate-400 hover:text-white"><svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <p class="text-sm text-slate-300 mb-4">
                ${question}
            </p>
            <a href="/pricing" class="bg-brand-blue text-center text-white font-bold py-2 rounded-lg hover:bg-indigo-600 transition">${action}</a>
        `;

      document.body.appendChild(toast);
      requestAnimationFrame(() => toast.classList.remove("translate-y-[120%]"));

      toast.addEventListener("click", (e) => {
        if ((e.target as HTMLElement).closest("#close-toast")) {
          toast.classList.add("translate-y-[120%]");
          setTimeout(() => toast.remove(), 500);
        }
      });
      setTimeout(() => {
        toast.classList.add("translate-y-[120%]");
        setTimeout(() => toast.remove(), 500);
      }, 10000);
    };
    // Share and download render the same current editor state, including visible hints.
    const exportSnapshot = () => {
      if (processing || exportInProgress) return "busy";
      if (!state.originalImage || !drawCanvas || state.dots.length < 2) return "not_ready";
      // Flush pending hint/line-thickness changes before taking the export snapshot.
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
        if (state.config.hint === "internal") state.internalHintImage = generateInternalHintImage();
      }
      redraw();
      if (crowdedLabels) showTip(ui().crowded);
      return drawCanvas;
    };

    const hasPremiumPlan = () => String(userRef.current?.plan || "free").toLowerCase() !== "free";

    const worksheetPdf = (canvas: HTMLCanvasElement) => {
      const isLandscape = canvas.width > canvas.height;
      const doc = new jsPDF({
        orientation: isLandscape ? "l" : "p",
        unit: "mm",
        format: "a4",
      });
      const pdfW = doc.internal.pageSize.getWidth();
      const pdfH = doc.internal.pageSize.getHeight();
      // Keep the worksheet clear of unprintable edges and the free-plan credit.
      const margin = 10;
      const showCredit = !hasPremiumPlan();
      const contentW = pdfW - 2 * margin;
      const contentH = pdfH - 2 * margin - (showCredit ? 8 : 0);
      const ratio = Math.min(contentW / canvas.width, contentH / canvas.height);
      const w = canvas.width * ratio;
      const h = canvas.height * ratio;

      doc.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        (pdfW - w) / 2,
        margin + (contentH - h) / 2,
        w,
        h,
        undefined,
        "FAST" // Lossless PNG compression for localized downloads as well as shares.
      );

      // 免费 PDF 保留网站页脚署名
      if (showCredit) {
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(
          "Created by ConnectTheDotsPrintable.online",
          pdfW / 2,
          pdfH - margin - 1,
          { align: "center" }
        );
      }
      return doc;
    };

    // Called only by an explicit file-share tap. Keep it synchronous for Web Share.
    // No gallery write, download, source file, or cached PDF.
    buildShareFile.current = () => {
      let failure = "pdf_failed";
      try {
        const canvas = exportSnapshot();
        if (typeof canvas === "string") {
          failure = canvas;
        } else if (ctx && canvas.width && canvas.height) {
          const pdf = worksheetPdf(canvas).output("blob");
          if (pdf?.size) return new File([pdf], "connect-dots.pdf", { type: "application/pdf" });
        }
      } catch {
        // Never forward image or encoder error details to the sharing UI.
      }
      throw new Error(failure);
    };

    const dl = async (fmt: "png" | "pdf", event?: Event) => {
      const canvas = exportSnapshot();
      if (canvas === "busy") return showTip(ui().waitCurrent);
      if (canvas === "not_ready") return showTip(ui().needDots, "error");

      exportInProgress = true;
      updateDownloads();
      const exportOperationId = operationId;
      const activeBtn = event?.currentTarget as HTMLButtonElement | null;
      const originalText = activeBtn ? activeBtn.innerHTML : "";

      if (activeBtn) {
        activeBtn.disabled = true;
        activeBtn.innerHTML =
          `<span class="flex items-center gap-2"><svg class="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>${ui().processing}</span>`;
      }

      const exportStarted = performance.now();
      const exportAttempt = {
        ...(currentUpload ?? { input_source: "other" }),
        export_attempt: ++exportNumber,
        file_format: fmt,
      };
      trackEvent("download_result", {
        ...exportAttempt,
        dots_count: state.dots.length,
        hint_mode: state.config.hint,
      });

      try {
        if (fmt === "png") {
          {
            // ★ 核心逻辑：离屏渲染加水印
            let exportCanvas = canvas;

            // 如果不是付费会员，克隆一个 Canvas 打水印
            if (!hasPremiumPlan()) {
              exportCanvas = document.createElement("canvas");
              exportCanvas.width = canvas.width;
              exportCanvas.height = canvas.height;
              const exportCtx = exportCanvas.getContext("2d");

              if (!exportCtx) throw new Error("PNG export context unavailable");
              {
                // 1. 把原画板的内容复制过来
                exportCtx.drawImage(canvas, 0, 0);

                // 2. 设置水印字体样式 (根据图片宽度自适应大小)
                const fontSize = Math.max(16, exportCanvas.width * 0.025);
                exportCtx.font = `bold ${fontSize}px sans-serif`;
                exportCtx.fillStyle = "rgba(150, 150, 150, 0.8)"; // 半透明浅灰色
                exportCtx.textAlign = "center";
                exportCtx.textBaseline = "bottom";

                // 3. 在图片正下方居中画上域名
                exportCtx.fillText(
                  "connectthedotsprintable.online",
                  exportCanvas.width / 2,
                  exportCanvas.height - fontSize / 2 // 距离底部留一点间距
                );
              }
            }

            // ★ 从带水印的临时 Canvas (或原 Canvas) 下载
            try {
              const blob = await canvasBlob(exportCanvas, "image/png");
              if (exportOperationId !== operationId) throw new Error("Export cancelled");
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              try {
                link.download = `connect-dots-${Date.now()}.png`;
                link.href = url;
                document.body.appendChild(link);
                link.click();
              } finally {
                link.remove();
                setTimeout(() => URL.revokeObjectURL(url), 30000);
              }
            } finally {
              if (exportCanvas !== canvas) exportCanvas.width = exportCanvas.height = 0;
            }
          }
        } else if (fmt === "pdf") {
          const doc = worksheetPdf(canvas);
          await doc.save("connect-dots.pdf", { returnPromise: true });
        }

      } catch (err) {
        trackEvent("generator_export_error", { ...exportAttempt, elapsed_bucket: elapsedBucket(exportStarted) });
        console.error("Download failed:", err);
        return showTip(ui().downloadFailed, "error");
      } finally {
        exportInProgress = false;
        if (activeBtn) activeBtn.innerHTML = originalText;
        updateDownloads();
      }
      // The browser owns the download from here. Disk writes and school
      // download policies cannot be observed by the page.
      trackEvent("generator_export_dispatched", { ...exportAttempt, elapsed_bucket: elapsedBucket(exportStarted) });
      if (exportOperationId === operationId && !offerAdvent(fmt)) setTimeout(showUpsellTip, 1500);
    };

    const saveToGallery = async () => {
      if (localOnly) return;
      const saveId = operationId;
      if (!state.originalImage || !drawCanvas)
        return showTip("Please create a puzzle first!", "error");
      if (!userRef.current)
        return showTip("Please login to save to gallery", "error");

      const title = prompt("Enter puzzle title:");
      if (!title) return;

      try {
        toggleLoader(true, "Saving to gallery...");

        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", "");
        formData.append("difficulty", "medium");
        formData.append("dotCount", state.dots.length.toString());
        formData.append("width", drawCanvas.width.toString());
        formData.append("height", drawCanvas.height.toString());
        formData.append("settings", JSON.stringify(state.config));

        const originalBlob = await new Promise<Blob>((resolve) => {
          const canvas = document.createElement("canvas");
          canvas.width = state.originalImage!.width;
          canvas.height = state.originalImage!.height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(state.originalImage!, 0, 0);
          canvas.toBlob((blob) => resolve(blob!), "image/jpeg");
        });

        if (saveId !== operationId) return;
        const puzzleBlob = await new Promise<Blob>((resolve) => {
          drawCanvas.toBlob((blob) => resolve(blob!), "image/png");
        });

        if (saveId !== operationId) return;
        formData.append("originalImage", originalBlob, "original.jpg");
        formData.append("puzzleImage", puzzleBlob, "puzzle.png");

        const res = await fetch("/api/connect-dots/save", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        if (data.success) {
          showTip("Saved successfully!", "success");
        } else {
          showTip("Failed to save", "error");
        }
      } catch (error) {
        showTip("Failed to save", "error");
      } finally {
        if (saveId === operationId) toggleLoader(false);
      }
    };

    const autoSavePuzzle = async () => {
      if (localOnly || !state.originalImage || !drawCanvas) return;
      const saveId = operationId;

      try {
        const formData = new FormData();
        formData.append("title", `Puzzle ${Date.now()}`);
        formData.append("description", "");
        formData.append("difficulty", "medium");
        formData.append("dotCount", state.dots.length.toString());
        formData.append("width", drawCanvas.width.toString());
        formData.append("height", drawCanvas.height.toString());
        formData.append("settings", JSON.stringify(state.config));

        const originalBlob = await new Promise<Blob>((resolve) => {
          const canvas = document.createElement("canvas");
          canvas.width = state.originalImage!.width;
          canvas.height = state.originalImage!.height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(state.originalImage!, 0, 0);
          canvas.toBlob((blob) => resolve(blob!), "image/jpeg");
        });

        if (saveId !== operationId) return;
        const puzzleBlob = await new Promise<Blob>((resolve) => {
          drawCanvas.toBlob((blob) => resolve(blob!), "image/png");
        });

        if (saveId !== operationId) return;
        formData.append("originalImage", originalBlob, "original.jpg");
        formData.append("puzzleImage", puzzleBlob, "puzzle.png");

        const token = localStorage.getItem("auth_token");
        await fetch("/api/connect-dots/save", {
          method: "POST",
          body: formData,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
      } catch (error) {
        console.error("Auto save failed:", error);
      }
    };

    let cvLoadPromise: Promise<void> | null = null;
    const loadOpenCv = (): Promise<void> => {
      if (window.cv?.Mat) {
        cvReady = true;
        return Promise.resolve();
      }
      if (cvLoadPromise) return cvLoadPromise;
      cvLoadPromise = new Promise<void>((resolve, reject) => {
        let script = document.querySelector<HTMLScriptElement>('script[src*="opencv.js"]');
        let settled = false;
        const finish = (error?: Error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          clearInterval(poll);
          if (error) {
            script?.remove();
            cvLoadPromise = null;
            reject(error);
          } else {
            cvReady = true;
            resolve();
          }
        };
        const checkReady = () => {
          if (window.cv?.Mat) finish();
        };
        const timeout = setTimeout(() => finish(new Error("Image processor timed out")), 20000);
        const poll = setInterval(checkReady, 100);
        if (!script) {
          script = document.createElement("script");
          script.src = "https://pub-476193f3c5084ebaabd517e2c8788715.r2.dev/opencv.js";
          script.async = true;
          window.Module = { onRuntimeInitialized: checkReady };
          script.onerror = () => finish(new Error("Image processor failed to load"));
          document.body.appendChild(script);
        }
        checkReady();
      });
      return cvLoadPromise;
    };
    const setupAiHandler = () => {
      // 轮询检查按钮是否存在 (因为 React 渲染可能比这个 useEffect 慢一点点)
      const interval = setInterval(() => {
        const btn = getEl("hero-ai-go-btn");
        if (btn) {
          if (btn.getAttribute("data-listener-attached") === "true") {
            clearInterval(interval);
            return;
          }
          // 标记已绑定
          btn.setAttribute("data-listener-attached", "true");
          clearInterval(interval);

          // 绑定事件：只负责生成，不负责 UI 状态
          btn.addEventListener("click", async (e) => {
            e.preventDefault();

            // 双重保险
            if (!userRef.current || parseInt(userRef.current.credits) <= 0)
              return;

            const input = getEl("hero-ai-input") as HTMLInputElement;
            const prompt = input?.value.trim() || "";
            if (prompt.length < 2) {
              alert("Please enter a description.");
              return;
            }

            // 1. 设置 Loading
            const originalHtml = btn.innerHTML;
            btn.innerHTML = `<svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>`;
            (btn as HTMLButtonElement).disabled = true;

            // ★ 2. 修复图片不显示：先切换视图，确保 Canvas 可见
            switchView("editor");
            toggleLoader(true, "AI is creating your puzzle...");

            try {
              // 清空 Canvas 防止残影
              if (drawCanvas && ctx)
                ctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);

              const token = localStorage.getItem("auth_token");
              const res = await fetch("/api/doubao", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  prompt:
                    prompt +
                    ", simple black and white line art, coloring book style,pure white background,no paper texture, no shading, clear outlines",
                }),
              });

              if (!res.ok) {
                const errData = await res.json().catch(() => null);
                throw new Error(
                  errData?.error || "Something went wrong. Please try again."
                );
              }
              const blob = await res.blob();

              if (blob.type.indexOf("image") === -1)
                throw new Error(
                  "The result didn't look right. Please try generating again."
                );

              if (userRef.current) {
                const newCredits = (
                  parseInt(userRef.current.credits) - 1
                ).toString();
                userRef.current.credits = newCredits;
                localStorage.setItem(
                  "app_user",
                  JSON.stringify(userRef.current)
                );
                window.dispatchEvent(new CustomEvent("auth-updated"));
              }

              const aiFile = new File([blob], `ai_${Date.now()}.png`, {
                type: blob.type,
              });

              // Use the same awaited decode/render path as local uploads.
              await loadOpenCv();
              await loadFileToCanvas(aiFile);
            } catch (e: any) {
              console.error(e);
              showTip(e.message, "error");
              switchView("landing"); // 失败回退
            } finally {
              toggleLoader(false);
              (btn as HTMLButtonElement).disabled = false;
              btn.innerHTML = originalHtml;
            }
          });
        }
      }, 500); // 每 500ms 检查一次
    };
    const setupHeroTabs = () => {
      // 由于我们在 HomeContent 里面控制了 AI 面板的显示，这里只需要处理 Upload 相关的逻辑
      // 或者保留原有的逻辑，只是这次我们不需要再手动 hidden panel-ai 了，因为 HomeContent 的 JSX 会处理

      // 为了兼容性，这里建议：只保留 Tab 点击的样式切换，内容的显隐交给 React 或保留原生逻辑
      const tabUpload = getEl("tab-upload");
      const tabAi = getEl("tab-ai");
      const tabBg = getEl("tab-bg");
      const panelUpload = getEl("panel-upload");
      const panelAi = getEl("panel-ai");

      if (tabUpload && tabAi && tabBg && panelUpload && panelAi) {
        tabUpload.onclick = () => {
          tabBg.style.transform = "translateX(0)";
          tabUpload.classList.replace("text-slate-500", "text-slate-800");
          tabAi.classList.replace("text-slate-800", "text-slate-500");
          panelAi.classList.add("hidden");
          panelUpload.classList.remove("hidden");
        };
        tabAi.onclick = () => {
          tabBg.style.transform = "translateX(100%)";
          tabAi.classList.replace("text-slate-500", "text-slate-800");
          tabUpload.classList.replace("text-slate-800", "text-slate-500");
          panelUpload.classList.add("hidden");
          panelAi.classList.remove("hidden");

          // 尝试绑定 AI 按钮（如果之前没绑上的话）
          setupAiHandler();
        };
      }
    };

    const setupToolbar = () => {
      const setActive = (tool: "add" | "move" | "del") => {
        state.activeTool = tool;
        [toolAdd, toolMove, toolDel].forEach((btn) => {
          if (!btn) return;
          const isActive = btn.id === `tool-${tool}`;
          btn.classList.toggle("bg-brand-blue", isActive);
          btn.classList.toggle("text-white", isActive);
          btn.classList.toggle("bg-slate-700", !isActive);
          if (btn.id === "tool-add" && !isActive)
            btn.classList.add("text-brand-blue");
        });
        if (drawCanvas)
          drawCanvas.style.cursor = tool === "move" ? "grab" : "crosshair";
      };

      if (toolAdd) toolAdd.addEventListener("click", () => setActive("add"));
      if (toolMove) toolMove.addEventListener("click", () => setActive("move"));
      if (toolDel) toolDel.addEventListener("click", () => setActive("del"));
      if (undoBtn) undoBtn.addEventListener("click", performUndo);
      setActive("add");
    };

    const setupPresets = () => {
      const presetConfigs: any = {
        easy: {
          count: 25,
          font: 28,
          dotRadius: 8,
          hint: "trace",
          desc: ui().presetEasy,
        },
        medium: {
          count: 55,
          font: 20,
          dotRadius: 6,
          hint: "trace",
          desc: ui().presetMedium,
        },
        hard: {
          count: 90,
          font: 14,
          dotRadius: 4,
          hint: "trace",
          desc: ui().presetHard,
        },
      };

      presetButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          presetButtons.forEach((b) => {
            b.classList.remove(
              "active",
              "border-brand-blue",
              "bg-indigo-50",
              "bg-indigo-50/50"
            );
            b.classList.add("border-transparent", "bg-slate-50");
            const span = b.querySelector("span:last-child");
            if (span)
              span.classList.replace("text-brand-blue", "text-slate-600");
          });

          btn.classList.add("active", "border-brand-blue", "bg-indigo-50");
          btn.classList.remove("border-transparent", "bg-slate-50");
          const span = btn.querySelector("span:last-child");
          if (span) span.classList.replace("text-slate-600", "text-brand-blue");

          const presetType = (btn as HTMLElement).dataset.preset;
          const config = presetConfigs[presetType || "easy"];

          if (dotCountSlider) {
            dotCountSlider.value = `${config.count}`;
            if (dotCountDisplay)
              dotCountDisplay.textContent = `${config.count} ${ui().dotsUnit}`;
          }
          if (fontSizeSlider) {
            fontSizeSlider.value = `${config.font}`;
            if (fontSizeValue) fontSizeValue.textContent = config.font;
          }
          if (dotSizeSlider) {
            dotSizeSlider.value = `${config.dotRadius}`;
            if (dotSizeValue) dotSizeValue.textContent = config.dotRadius;
          }

          state.config.fontSize = config.font;
          state.config.dotRadius = config.dotRadius;

          const radios = document.getElementsByName("hint-type");
          for (let radio of radios as any) {
            if (radio.value === config.hint) {
              radio.checked = true;
              updateConfig("hint", config.hint);
              if (thicknessContainer) {
                config.hint === "internal"
                  ? thicknessContainer.classList.remove("hidden")
                  : thicknessContainer.classList.add("hidden");
              }
              break;
            }
          }

          if (!manualOnly && state.originalImage && typeof window.cv !== "undefined") {
            toggleLoader(true, ui().updating);
            scheduleDetection();
          } else {
            redraw();
          }
        });
      });
    };

    const updateDemoVideoOverlay = () => {
      const pcVideo = document.getElementById(
        "demo-video-pc"
      ) as HTMLVideoElement | null;
      const mobileVideo = document.getElementById(
        "demo-video-mobile"
      ) as HTMLVideoElement | null;
      const pcOverlay = document.getElementById("video-overlay");
      const mobileOverlay = document.getElementById("mobile-video-overlay");

      if (pcOverlay && pcVideo) {
        pcOverlay.addEventListener("click", () => {
          pcVideo.play();
          pcOverlay.classList.add("opacity-0", "pointer-events-none");
        });
      }
      if (mobileOverlay && mobileVideo) {
        mobileOverlay.addEventListener("click", () => {
          mobileVideo.play();
          mobileOverlay.classList.add("opacity-0", "pointer-events-none");
        });
      }
    };

    const updateDemoTabs = () => {
      const demoTabs = document.getElementById("demo-tabs");
      if (!demoTabs) return;
      const buttons = demoTabs.querySelectorAll(".tab-button-tailwind");
      const pcContent = document.getElementById("pc-content");
      const mobileContent = document.getElementById("mobile-content");

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.getAttribute("data-tab");
          buttons.forEach((b) => {
            b.classList.remove("bg-brand-blue", "text-white", "shadow-md");
            b.classList.add("text-slate-500");
          });
          btn.classList.add("bg-brand-blue", "text-white", "shadow-md");
          btn.classList.remove("text-slate-500");

          if (tab === "pc") {
            if (pcContent) pcContent.classList.remove("hidden");
            if (mobileContent) mobileContent.classList.add("hidden");
          } else {
            if (pcContent) pcContent.classList.add("hidden");
            if (mobileContent) mobileContent.classList.remove("hidden");
          }
        });
      });
    };

    const init = () => {
      setupHeroTabs();
      setupToolbar();
      void loadOpenCv().catch(() => { /* Upload retries and reports the failure. */ });
      setupPresets();
      updateDemoVideoOverlay();
      updateDemoTabs();
      setupAiHandler();
      if (drawCanvas && drawCanvas.parentElement) {
        const parent = drawCanvas.parentElement;
        parent.style.display = "flex";
        parent.style.justifyContent = "center";
        parent.style.alignItems = "center";
        parent.style.width = "100%";
        parent.style.height = "100%";
        parent.style.overflow = "hidden";

        drawCanvas.style.width = "100%";
        drawCanvas.style.height = "100%";
        drawCanvas.style.objectFit = "contain";
      }

      if (dotCountSlider) {
        dotCountSlider.max = "200";
        dotCountSlider.min = "5";
        dotCountSlider.value = "25";
      }

      if (thicknessSlider) {
        thicknessSlider.value = `${DEFAULT_CONFIG.eraseThickness}`;
        if (thicknessValue)
          thicknessValue.textContent = `${DEFAULT_CONFIG.eraseThickness}`;
      }

      const defaultPresetBtn = document.querySelector(
        '.preset-btn-js[data-preset="easy"]'
      );
      if (defaultPresetBtn) (defaultPresetBtn as HTMLElement).click();
    };

    const uploadDropTarget = getEl("hero-upload-btn");
    if (uploadDropTarget) {
      uploadDropTarget.addEventListener("dragover", (event) => event.preventDefault());
      uploadDropTarget.addEventListener("drop", (event) => {
        event.preventDefault();
        const file = event.dataTransfer?.files[0];
        if (file) void handleFile(file);
      });
    }

    if (heroFileInput) {
      heroFileInput.addEventListener("change", (e) => {
        const target = e.target as HTMLInputElement;
        if (target.files && target.files[0]) handleFile(target.files[0]);
      });
    }

    const loadPreset = async (src: string) => {
      finishUpload("processing_cancelled");
      const requestId = ++operationId;
      clearWorkflowError();
      getEl("generator-example-progress")?.remove();
      const progress = document.createElement("p");
      progress.id = "generator-example-progress";
      progress.className = "mb-3 text-sm text-slate-600";
      progress.setAttribute("role", "status");
      progress.textContent = ui().loadingExample;
      getEl("hero-upload-btn")?.before(progress);
      toggleLoader(true, ui().loadingExample);
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        const res = await fetch(src, { cache: "no-store", signal: controller.signal })
          .finally(() => clearTimeout(timer));
        if (!res.ok) throw new Error("Example unavailable");
        const blob = await res.blob();
        if (requestId !== operationId) return;
        await handleFile(new File([blob], "example.png", { type: blob.type }), "sample");
      } catch {
        if (requestId !== operationId) return;
        switchView("landing");
        showWorkflowError(ui().exampleFailed, () => { void loadPreset(src); });
      } finally {
        progress.remove();
      }
    };
    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = (btn as HTMLElement).dataset.src;
        if (src) void loadPreset(src);
      });
    });

    if (backToHomeBtn)
      backToHomeBtn.addEventListener("click", () => switchView("landing"));

    if (sidebarPngBtn)
      sidebarPngBtn.addEventListener("click", (e) => dl("png", e));
    if (sidebarPdfBtn)
      sidebarPdfBtn.addEventListener("click", (e) => dl("pdf", e));
    if (mobilePdfBtn)
      mobilePdfBtn.addEventListener("click", (e) => dl("pdf", e));
    if (mobilePngBtn)
      mobilePngBtn.addEventListener("click", (e) => dl("png", e));

    const saveGalleryBtn = getEl("save-to-gallery-btn");
    if (saveGalleryBtn) saveGalleryBtn.addEventListener("click", saveToGallery);

    init();
    return () => {
      buildShareFile.current = null;
      deviceOnly?.removeEventListener("change", syncOnlineRetry);
      operationId++;
      photoController?.abort();
      clearTimeout(detectionTimer);
      if (debounceTimer) clearTimeout(debounceTimer);
      finishUpload("processing_cancelled");
    };
  }, []);

  return null;
}
