import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { I18nData } from './PdfMultiViewer';
import PdfMultiViewer from './PdfMultiViewer';
import type { RendererDocumentPosition } from './PdfRenderer';
import PdfRenderer from './PdfRenderer';
import { PdfjsLib } from './pdfjsLib';

export { PdfMultiViewer, PdfRenderer, PdfjsLib };
export type { I18nData, PDFDocumentProxy, RendererDocumentPosition };
