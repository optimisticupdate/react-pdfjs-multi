import * as PdfjsLib from 'pdfjs-dist/build/pdf.mjs';

// pdf_viewer.mjs expects a global pdfjsLib reference.
(globalThis as { pdfjsLib?: typeof PdfjsLib }).pdfjsLib = PdfjsLib;

export { PdfjsLib };
