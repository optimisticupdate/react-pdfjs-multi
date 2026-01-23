declare module 'pdfjs-dist/build/pdf.mjs' {
  import * as pdfjsLib from 'pdfjs-dist';
  export = pdfjsLib;
}

declare module 'pdfjs-dist/web/pdf_viewer.mjs' {
  export {
    DownloadManager,
  } from 'pdfjs-dist/types/web/download_manager';
  export { EventBus } from 'pdfjs-dist/types/web/event_utils';
  export { PDFViewer } from 'pdfjs-dist/types/web/pdf_viewer';
}
