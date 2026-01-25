import type { PDFDocumentProxy, PDFWorker } from 'pdfjs-dist';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RendererDocumentPosition } from '@/components/PdfRenderer/usePdfRenderer';
import type { I18nDataRenderer } from '@/contexts';
import { PdfjsLib } from '@/lib';

export type PdfDefinition = {
  title?: string;
  source: string;
};

export type PdfSource = string | PdfDefinition;

export type PdfFile = {
  index?: number;
  title?: string;
  zoom?: number;
  rotation?: number;
  scrollTop?: number | null;
  scrollLeft?: number | null;
  isLoading?: boolean;
  source: string;
  pdfProxy: PDFDocumentProxy | null;
};

export type I18nData = {
  loading?: string;
  pages?: string;
} & I18nDataRenderer;

type UsePdfMultiViewerArgs = {
  pdfs: PdfSource[];
  startIndex: string;
  i18nData: I18nData;
  lazyLoad: boolean;
  initialLoadIndex?: string | number;
  workerSrc?: string;
};

const createPdfFile = (pdf: PdfSource): PdfFile => {
  return typeof pdf === 'object'
    ? { ...pdf, isLoading: false, pdfProxy: null }
    : {
        isLoading: false,
        source: pdf,
        pdfProxy: null,
      };
};

export const usePdfMultiViewer = ({
  pdfs,
  startIndex,
  i18nData,
  lazyLoad,
  initialLoadIndex,
  workerSrc,
}: UsePdfMultiViewerArgs) => {
  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const initialFilesRef = useRef<PdfFile[] | null>(null);
  const workerRef = useRef<PDFWorker | null>(null);
  const loadingIndicesRef = useRef<Set<number>>(new Set());
  const initialLoadDoneRef = useRef(false);
  const positionsRef = useRef<Map<number, RendererDocumentPosition>>(new Map());

  const [files, setFiles] = useState<PdfFile[]>(() => {
    const mapped = pdfs.map(createPdfFile);
    initialFilesRef.current = mapped;
    return mapped;
  });
  const [activeIndex, setActiveIndex] = useState<string>(() => `${startIndex}`);
  const [_pendingIndex, setPendingIndex] = useState<string | null>(null);
  const [listVisible, setListVisible] = useState(true);
  const [overlayMode, setOverlayMode] = useState(false);

  const resolveIndex = useCallback((index?: string | number) => {
    const resolved = Number(index);
    return Number.isNaN(resolved) ? 0 : resolved;
  }, []);

  useEffect(() => {
    if (workerSrc) {
      PdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
      const worker = PdfjsLib.PDFWorker.create({});
      workerRef.current = worker;
      return () => {
        worker.destroy();
        if (workerRef.current === worker) {
          workerRef.current = null;
        }
      };
    }
    return undefined;
  }, [workerSrc]);

  const toggleList = useCallback(() => {
    setListVisible((state) => !state);
  }, []);

  const setFileLoading = useCallback((index: number, isLoading: boolean) => {
    setFiles((state) =>
      state.map((pdfFile, pdfIndex) => {
        if (pdfIndex !== index) return pdfFile;
        return {
          ...pdfFile,
          isLoading,
        };
      }),
    );
  }, []);

  const loadPdfDocument = useCallback(
    async (file: PdfFile, index: number) => {
      if (file.pdfProxy) return;
      if (loadingIndicesRef.current.has(index)) return;

      loadingIndicesRef.current.add(index);
      setFileLoading(index, true);

      try {
        const worker = workerRef.current;
        const pdfDoc = await PdfjsLib.getDocument({
          url: file.source,
          ...(worker ? { worker } : {}),
        }).promise;

        setFiles((state) =>
          state.map((pdfFile, pdfIndex) => {
            if (pdfIndex !== index) return pdfFile;
            return {
              ...pdfFile,
              isLoading: false,
              pdfProxy: pdfDoc,
            };
          }),
        );

        setPendingIndex((current) => {
          if (current === String(index)) {
            setActiveIndex(current);
            return null;
          }
          return current;
        });
      } catch (_error) {
        setFileLoading(index, false);
      } finally {
        loadingIndicesRef.current.delete(index);
      }
    },
    [setFileLoading],
  );

  const selectPdf = useCallback(
    (nextIndex: string, file: PdfFile) => () => {
      if (lazyLoad && !file.pdfProxy) {
        setPendingIndex(nextIndex);
        void loadPdfDocument(file, Number(nextIndex));
      } else {
        setPendingIndex(null);
        setActiveIndex(nextIndex);
      }
      if (overlayMode && listVisible) toggleList();
    },
    [lazyLoad, listVisible, loadPdfDocument, overlayMode, toggleList],
  );

  const updateOverlayMode = useCallback((currentContainerWidth?: number) => {
    const containerWidth =
      currentContainerWidth || viewerContainerRef.current?.offsetWidth;

    setOverlayMode((current) => {
      if (
        containerWidth &&
        containerWidth >= 330 &&
        containerWidth <= 667 &&
        !current
      ) {
        return true;
      }

      if (current && containerWidth && containerWidth > 667) {
        return false;
      }

      return current;
    });
  }, []);

  const onResizeEvent = useCallback(() => {
    updateOverlayMode(viewerContainerRef.current?.offsetWidth);
  }, [updateOverlayMode]);

  const loadPdfDocuments = useCallback(() => {
    const currentFiles = initialFilesRef.current ?? [];
    currentFiles.forEach(async (file, index) => {
      await loadPdfDocument(file, index);
    });
  }, [loadPdfDocument]);

  const rememberPosition = useCallback(
    (index: string, position: RendererDocumentPosition) => {
      positionsRef.current.set(Number(index), position);
    },
    [],
  );

  useEffect(() => {
    window.addEventListener('resizeAutoZoom', onResizeEvent);
    updateOverlayMode(viewerContainerRef.current?.offsetWidth);
    if (!lazyLoad) {
      loadPdfDocuments();
    }

    return () => {
      window.removeEventListener('resizeAutoZoom', onResizeEvent);
    };
  }, [lazyLoad, loadPdfDocuments, onResizeEvent, updateOverlayMode]);

  useEffect(() => {
    if (!lazyLoad) return;
    const initialIndex = resolveIndex(initialLoadIndex ?? startIndex);
    const nextFile = files[initialIndex];
    if (!nextFile) return;
    if (initialLoadDoneRef.current) return;
    initialLoadDoneRef.current = true;
    void loadPdfDocument(nextFile, initialIndex);
  }, [
    files,
    initialLoadIndex,
    lazyLoad,
    loadPdfDocument,
    resolveIndex,
    startIndex,
  ]);

  useEffect(() => {
    if (!lazyLoad) return;
    const nextIndex = resolveIndex(activeIndex);
    const nextFile = files[nextIndex];
    if (!nextFile) return;
    void loadPdfDocument(nextFile, nextIndex);
  }, [activeIndex, files, lazyLoad, loadPdfDocument, resolveIndex]);

  const pdfToShow = useMemo(() => {
    const resolvedIndex = Number(activeIndex);
    const file = files[resolvedIndex];
    if (!file) return undefined;
    const position = positionsRef.current.get(resolvedIndex);
    return position ? { ...file, ...position } : file;
  }, [activeIndex, files]);

  return {
    activeIndex,
    files,
    i18nData,
    listVisible,
    overlayMode,
    pdfToShow,
    rememberPosition,
    selectPdf,
    toggleList,
    viewerContainerRef,
  };
};
