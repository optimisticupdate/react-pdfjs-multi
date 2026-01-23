export {};

declare global {
  var pdfjsLib: typeof import('pdfjs-dist');
  var __pdfjsViewer: typeof import('pdfjs-dist/web/pdf_viewer.mjs') | undefined;
}
