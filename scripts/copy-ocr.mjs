/**
 * Copies the ticket scanner's text reader from node_modules to public/ocr, so visitors load it from
 * this site and not from another company's server. Runs before every build; the copies are not in git.
 */
import { copyFile, mkdir } from "node:fs/promises";

const TARGET = "public/ocr/7.0.0"; // same as OCR_PATH in lib/ticketScan.ts
const FILES = [
  "tesseract.js/dist/worker.min.js",
  // One of these three is downloaded, depending on what the phone's processor supports.
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "tesseract.js-core/tesseract-core-simd-lstm.wasm.js",
  "tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
];

await mkdir(TARGET, { recursive: true });
await Promise.all(FILES.map((file) => copyFile(`node_modules/${file}`, `${TARGET}/${file.split("/").at(-1)}`)));
