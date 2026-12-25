/**
 * Reads the printed ticket number from a camera picture, in the visitor's own browser: the picture
 * is never uploaded. The barcode is not used, because on many tickets it holds a serial code
 * instead of the ticket number.
 */
import type { Worker } from "tesseract.js";

/** Letters the reader commonly returns in place of a digit. */
const DIGIT_FIXES: Record<string, string> = { O: "0", Q: "0", D: "0", I: "1", L: "1", Z: "2", S: "5", G: "6", B: "8" };

/** At least this many of the six must be read as real digits, so ordinary words never match. */
const MIN_REAL_DIGITS = 4;

/** "DN 814O11" → "DN 814011"; null when the text holds no ticket number. */
export const findTicketNumber = (text: string): string | null => {
  for (const [, series, body] of text.toUpperCase().matchAll(/(?<![A-Z0-9])([A-Z]{2})[ \-.]{0,3}([0-9A-Z]{6})(?![A-Z0-9])/g)) {
    if (body.replace(/\D/g, "").length < MIN_REAL_DIGITS) continue;
    const digits = body.replace(/\D/g, (letter) => DIGIT_FIXES[letter] ?? letter);
    if (/^\d{6}$/.test(digits)) return `${series} ${digits}`;
  }
  return null;
};

/** Filled by scripts/copy-ocr.mjs. The version is in the path, so the files can be cached for good. */
const OCR_PATH = "/ocr/7.0.0";

/** Starts the text reader (about 5 MB, downloaded once and then kept by the browser). */
export const createReader = async (): Promise<Worker> => {
  const { createWorker, PSM } = await import("tesseract.js");
  const base = `${window.location.origin}${OCR_PATH}`;
  const worker = await createWorker("eng", undefined, {
    workerPath: `${base}/worker.min.js`,
    corePath: base,
    langPath: base,
    workerBlobURL: false,
    // The failure also rejects the call that caused it, which is where it is shown to the visitor.
    errorHandler: (err: unknown) => console.warn("[scanner] reader:", err instanceof Error ? err.message : String(err)),
  });
  await worker.setParameters({
    tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ",
    tessedit_pageseg_mode: PSM.SPARSE_TEXT,
  });
  return worker;
};

export const readTicketNumber = async (worker: Worker, picture: HTMLCanvasElement): Promise<string | null> => {
  const { data } = await worker.recognize(picture);
  return findTicketNumber(data.text);
};

const drawGrey = (source: CanvasImageSource, x: number, y: number, width: number, height: number, outWidth: number): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(outWidth);
  canvas.height = Math.round((height * outWidth) / width);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot process pictures");
  context.filter = "grayscale(1) contrast(1.3)";
  context.drawImage(source, x, y, width, height, 0, 0, canvas.width, canvas.height);
  return canvas;
};

const FRAME_WIDTH = 900;
const PHOTO_MAX_WIDTH = 1800;

/** The part of the live video that shows inside the on-screen frame (the video is cropped to fill). */
export const captureFrame = (video: HTMLVideoElement, frame: HTMLElement): HTMLCanvasElement | null => {
  const { videoWidth, videoHeight } = video;
  if (!videoWidth || !videoHeight) return null;
  const view = video.getBoundingClientRect();
  const box = frame.getBoundingClientRect();
  const scale = Math.max(view.width / videoWidth, view.height / videoHeight);
  const x = (box.left - view.left - (view.width - videoWidth * scale) / 2) / scale;
  const y = (box.top - view.top - (view.height - videoHeight * scale) / 2) / scale;
  return drawGrey(video, x, y, box.width / scale, box.height / scale, FRAME_WIDTH);
};

export const pictureFromFile = async (file: File): Promise<HTMLCanvasElement> => {
  const image = await createImageBitmap(file);
  const canvas = drawGrey(image, 0, 0, image.width, image.height, Math.min(image.width, PHOTO_MAX_WIDTH));
  image.close();
  return canvas;
};
