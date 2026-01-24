import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { DownloadManager, PDFViewer } from 'pdfjs-dist/web/pdf_viewer.mjs';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getPDFFileNameFromURL } from '@/lib';

const SCALE = {
  percent: 100,
  min: 10,
  max: 1000,
  roundTo: 10,
  auto: -1,
  default: 100,
};

const AUTO_FIT = {
  maxContainerWidth: 1020,
  padding: 56,
  fallbackWidth: 1019,
};

const ZOOM = {
  largeStepMin: 110,
  largeStepMax: 990,
  specialSteps: new Set([75, 125]),
  roundingExceptions: new Set([125]),
  stepLarge: 20,
  stepDefault: 10,
  stepSmall: 5,
};

const ROTATION_STEP = 90;
const SCROLL_DEFAULT = 0;

const roundToNearest = (numToRound: number, numToRoundTo: number) =>
  Math.round(numToRound / numToRoundTo) * numToRoundTo;

export type RendererDocumentPosition = {
  zoom: number;
  rotation: number;
  scrollTop: number | null;
  scrollLeft?: number | null;
};

export type PdfChangeHook = (
  documentIndex: string,
  position: RendererDocumentPosition,
) => void;

type UsePdfRendererArgs = {
  activeIndex: string;
  autoZoom: boolean;
  pdfChangeHook?: PdfChangeHook | null;
  pdfDoc: PDFDocumentProxy;
  rotation: number;
  scrollLeft?: number | null;
  scrollTop?: number | null;
  zoom?: number;
};

export const usePdfRenderer = ({
  activeIndex,
  autoZoom,
  pdfChangeHook,
  pdfDoc,
  rotation,
  scrollLeft,
  scrollTop,
  zoom,
}: UsePdfRendererArgs) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pdfViewerRef = useRef<PDFViewer | null>(null);
  const downloadManagerRef = useRef<DownloadManager | null>(null);
  const initialAutoZoomRef = useRef(autoZoom);
  const latestPdfDocRef = useRef(pdfDoc);
  const [scale, setScaleState] = useState(SCALE.default);
  const [isLoading, setIsLoading] = useState(true);

  const scaleRef = useRef(scale);
  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);

  useEffect(() => {
    latestPdfDocRef.current = pdfDoc;
  }, [pdfDoc]);

  const applyScale = useCallback((nextScaleValue: number) => {
    const nextScale = nextScaleValue >= SCALE.min ? nextScaleValue : SCALE.min;
    setScaleState(nextScale);
    if (pdfViewerRef.current) {
      pdfViewerRef.current.currentScaleValue = String(
        nextScale / SCALE.percent,
      );
    }
  }, []);

  const autoFitScale = useCallback(() => {
    const firstPage = pdfViewerRef.current?._pages?.[0];
    if (!firstPage) return;

    const firstPageWidth = firstPage.viewport.width;
    const currentScale = firstPage.scale;
    const originalWidth = firstPageWidth / currentScale;
    const offsetWidth = containerRef.current?.offsetWidth;
    const containerWidth =
      offsetWidth && offsetWidth < AUTO_FIT.maxContainerWidth
        ? offsetWidth - AUTO_FIT.padding
        : AUTO_FIT.fallbackWidth;
    let nextScale = SCALE.auto;

    if (containerRef.current) {
      nextScale = Math.abs(containerWidth) / originalWidth;
    }
    applyScale(nextScale * SCALE.percent);
  }, [applyScale]);

  const setScale = useCallback(
    (nextScaleValue: number) => {
      if (autoZoom && nextScaleValue < 0) {
        autoFitScale();
        return;
      }

      applyScale(nextScaleValue);
    },
    [applyScale, autoFitScale, autoZoom],
  );

  const setScrollTop = useCallback((nextScrollTop: number | null) => {
    if (containerRef.current) {
      containerRef.current.scrollTop = nextScrollTop ?? SCROLL_DEFAULT;
    }
  }, []);

  const setScrollLeft = useCallback((nextScrollLeft: number | null) => {
    if (containerRef.current) {
      containerRef.current.scrollLeft = nextScrollLeft ?? SCROLL_DEFAULT;
    }
  }, []);

  const rePosition = useCallback(async () => {
    if (!pdfViewerRef.current) return;

    await pdfViewerRef.current.firstPagePromise;

    if (rotation) {
      pdfViewerRef.current.pagesRotation = rotation;
    }

    if (zoom) {
      setScale(zoom);
    } else if (!zoom && autoZoom) {
      autoFitScale();
    }

    if (typeof scrollTop !== 'undefined') {
      setScrollTop(scrollTop ?? null);
    }

    if (typeof scrollLeft !== 'undefined') {
      setScrollLeft(scrollLeft ?? null);
    }
  }, [
    autoFitScale,
    autoZoom,
    rotation,
    scrollLeft,
    scrollTop,
    setScale,
    setScrollLeft,
    setScrollTop,
    zoom,
  ]);

  const rePositionRef = useRef(rePosition);
  useEffect(() => {
    rePositionRef.current = rePosition;
  }, [rePosition]);

  useEffect(() => {
    let cancelled = false;

    const setupViewer = async () => {
      const { PdfjsLib } = await import('@/lib/pdfjsLib');
      if (cancelled) return;
      globalThis.pdfjsLib = PdfjsLib;

      const viewerModule =
        (
          globalThis as {
            __pdfjsViewer?: typeof import('pdfjs-dist/web/pdf_viewer.mjs');
          }
        ).__pdfjsViewer ?? (await import('pdfjs-dist/web/pdf_viewer.mjs'));
      const { PDFViewer, DownloadManager, EventBus } = viewerModule;

      downloadManagerRef.current = new DownloadManager();

      if (!containerRef.current) {
        return;
      }

      pdfViewerRef.current = new PDFViewer({
        container: containerRef.current,
        eventBus: new EventBus(),
      });

      pdfViewerRef.current.setDocument(latestPdfDocRef.current);

      if (initialAutoZoomRef.current) {
        window.addEventListener('resizeAutoZoom', autoFitScale);
      }

      await rePositionRef.current();
      if (!cancelled) {
        setIsLoading(false);
      }
    };

    setupViewer();

    return () => {
      cancelled = true;
      if (initialAutoZoomRef.current) {
        window.removeEventListener('resizeAutoZoom', autoFitScale);
      }
      pdfViewerRef.current = null;
      downloadManagerRef.current = null;
    };
  }, [autoFitScale]);

  const prevPdfDocRef = useRef(pdfDoc);
  const prevActiveIndexRef = useRef(activeIndex);

  useEffect(() => {
    if (!pdfViewerRef.current) {
      prevPdfDocRef.current = pdfDoc;
      prevActiveIndexRef.current = activeIndex;
      return;
    }

    if (prevPdfDocRef.current !== pdfDoc) {
      if (typeof pdfChangeHook === 'function') {
        pdfChangeHook(String(prevActiveIndexRef.current), {
          zoom: scaleRef.current,
          rotation: pdfViewerRef.current.pagesRotation,
          scrollTop: containerRef.current?.scrollTop ?? null,
          scrollLeft: containerRef.current?.scrollLeft ?? null,
        });
      }

      pdfViewerRef.current.setDocument(pdfDoc);
      rePosition();
    }

    prevPdfDocRef.current = pdfDoc;
    prevActiveIndexRef.current = activeIndex;
  }, [activeIndex, pdfChangeHook, pdfDoc, rePosition]);

  const zoomIn = useCallback(() => {
    const nextScale = roundToNearest(scaleRef.current, SCALE.roundTo);
    let newScale = nextScale;

    if (nextScale >= ZOOM.largeStepMin && nextScale < ZOOM.largeStepMax) {
      newScale = nextScale + ZOOM.stepLarge;
    } else if (ZOOM.specialSteps.has(nextScale)) {
      newScale = nextScale + ZOOM.stepSmall;
    } else {
      newScale = nextScale + ZOOM.stepDefault;
    }

    if (newScale > SCALE.max) return;

    setScale(newScale);
  }, [setScale]);

  const zoomOut = useCallback(() => {
    let nextScale = scaleRef.current;
    nextScale = ZOOM.roundingExceptions.has(nextScale)
      ? nextScale
      : roundToNearest(nextScale, SCALE.roundTo);
    let newScale = nextScale;

    if (nextScale > ZOOM.largeStepMin && !ZOOM.specialSteps.has(nextScale)) {
      newScale = nextScale - ZOOM.stepLarge;
    } else if (ZOOM.specialSteps.has(nextScale)) {
      newScale = nextScale - ZOOM.stepSmall;
    } else {
      newScale = nextScale - ZOOM.stepDefault;
    }

    if (newScale <= 0) return;

    setScale(newScale);
  }, [setScale]);

  const rotateRight = useCallback(() => {
    if (!pdfViewerRef.current) return;

    const currentRotation = pdfViewerRef.current.pagesRotation;
    pdfViewerRef.current.pagesRotation = currentRotation + ROTATION_STEP;
  }, []);

  const rotateLeft = useCallback(() => {
    if (!pdfViewerRef.current) return;

    const currentRotation = pdfViewerRef.current.pagesRotation;
    pdfViewerRef.current.pagesRotation = currentRotation - ROTATION_STEP;
  }, []);

  const download = useCallback(async () => {
    if (!downloadManagerRef.current) return;

    const pdfDocWithTransport = pdfDoc as PDFDocumentProxy & {
      _transport?: { _params?: { url?: string } };
    };
    const url = pdfDocWithTransport._transport?._params?.url;
    let filename = getPDFFileNameFromURL(url ?? '');

    if (typeof pdfDoc.getMetadata === 'function') {
      try {
        const metadata = await pdfDoc.getMetadata();
        const contentDispositionFilename = (
          metadata as { contentDispositionFilename?: string | null }
        ).contentDispositionFilename;

        if (
          typeof contentDispositionFilename === 'string' &&
          contentDispositionFilename.trim()
        ) {
          filename = contentDispositionFilename;
        }
      } catch (_error) {}
    }

    const downloadByUrl = () => {
      if (!url) return;
      (
        downloadManagerRef.current as DownloadManager & {
          downloadUrl: (downloadUrl: string, downloadFilename: string) => void;
        }
      ).downloadUrl(url, filename);
    };

    try {
      const data = await pdfDoc.getData();
      downloadManagerRef.current.download(data, url ?? '', filename);
    } catch (_e) {
      downloadByUrl();
    }
  }, [pdfDoc]);

  return {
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
  };
};
