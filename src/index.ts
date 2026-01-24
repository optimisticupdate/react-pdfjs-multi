import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  type I18nData,
  PdfMultiViewer,
  PdfRenderer,
  type RendererDocumentPosition,
} from '@/components';
import { PdfjsLib } from '@/lib';
import type { IconConfig } from '@/types/iconConfig';

export { PdfMultiViewer, PdfRenderer, PdfjsLib };
export type {
  I18nData,
  IconConfig,
  PDFDocumentProxy,
  RendererDocumentPosition,
};
