import { copyFileSync } from "node:fs";

// Keep PDF.js and its browser worker on exactly the same installed version.
copyFileSync(
  new URL("../node_modules/pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
  new URL("../public/pdf.worker.min.mjs", import.meta.url),
);
