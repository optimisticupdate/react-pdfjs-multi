import PdfRenderer from './PdfRenderer';
import type { RendererDocumentPosition } from './PdfRenderer';
import PdfMultiViewer from './PdfMultiViewer';
import type { I18nData } from './PdfMultiViewer';
import { PdfjsLib } from './pdfjsLib';
import type { PDFDocumentProxy } from 'pdfjs-dist';

export { PdfMultiViewer, PdfRenderer, PdfjsLib };
export type { I18nData, PDFDocumentProxy, RendererDocumentPosition };
