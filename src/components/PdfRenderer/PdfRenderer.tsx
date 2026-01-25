import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { PDFViewer } from 'pdfjs-dist/web/pdf_viewer.mjs';
import type { CSSProperties } from 'react';
import { forwardRef, useImperativeHandle, useMemo } from 'react';
import 'pdfjs-dist/web/pdf_viewer.css';
import '@/components/PdfRenderer/PdfRenderer.css';
import PdfRendererView from '@/components/PdfRenderer/PdfRendererView';
import {
  type PdfChangeHook,
  usePdfRenderer,
} from '@/components/PdfRenderer/usePdfRenderer';
import { defaultI18n, type I18nDataRenderer } from '@/contexts';
import { buildIconStyles } from '@/lib/iconStyles';
import type { IconConfig } from '@/types/iconConfig';

export type { RendererDocumentPosition } from '@/components/PdfRenderer/usePdfRenderer';

type DefaultProps = {
  activeIndex?: string;
  autoZoom?: boolean;
  className?: string;
  controls?: boolean;
  downloadBtn: boolean;
  icons?: IconConfig;
  i18nData?: I18nDataRenderer;
  pdfChangeHook?: PdfChangeHook | null;
  style?: CSSProperties;
  zoom?: number;
  rotation?: number;
  scrollTop?: number | null;
  scrollLeft?: number | null;
};

type Props = {
  pdfDoc: PDFDocumentProxy;
} & Partial<DefaultProps>;

export type PdfRendererHandle = {
  pdfViewer: PDFViewer | null;
};

const PdfRenderer = forwardRef<PdfRendererHandle, Props>(
  (
    {
      pdfDoc,
      activeIndex = '0',
      autoZoom = true,
      className,
      controls = true,
      downloadBtn = true,
      icons,
      i18nData = defaultI18n,
      pdfChangeHook = null,
      style,
      zoom,
      rotation = 0,
      scrollTop = 0,
      scrollLeft = 0,
    },
    ref,
  ) => {
    const {
      containerRef,
      download,
      isLoading,
      pdfViewerRef,
      rotateLeft,
      rotateRight,
      scale,
      setScale,
      zoomIn,
      zoomOut,
    } = usePdfRenderer({
      activeIndex,
      autoZoom,
      pdfChangeHook,
      pdfDoc,
      rotation,
      scrollLeft,
      scrollTop,
      zoom,
    });

    useImperativeHandle(ref, () => ({
      get pdfViewer() {
        return pdfViewerRef.current;
      },
    }));

    const iconStyles = useMemo(() => buildIconStyles(icons), [icons]);
    const mergedStyles = useMemo(() => {
      if (!iconStyles && !style) return undefined;
      return { ...(iconStyles ?? {}), ...(style ?? {}) };
    }, [iconStyles, style]);

    return (
      <PdfRendererView
        autoZoom={autoZoom}
        className={className}
        containerRef={containerRef}
        controls={controls}
        downloadBtn={downloadBtn}
        iconStyles={mergedStyles}
        i18nData={i18nData}
        isLoading={isLoading}
        scale={scale}
        setScale={setScale}
        onDownload={download}
        onRotateLeft={rotateLeft}
        onRotateRight={rotateRight}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
      />
    );
  },
);

PdfRenderer.displayName = 'PdfRenderer';

export default PdfRenderer;
