import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RendererDocumentPosition } from '@/components/PdfRenderer/usePdfRenderer';
import type { I18nDataRenderer } from '@/contexts';
import { PdfjsLib } from '@/lib';

export type PdfDefinition = {
  title: string;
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
  source: string;
  pdfProxy: PDFDocumentProxy | null;
};

export type I18nData = {
  pages?: string;
} & I18nDataRenderer;

type UsePdfMultiViewerArgs = {
  pdfs: PdfSource[];
  startIndex: string;
  i18nData: I18nData;
  workerSrc?: string;
};

const createPdfFile = (pdf: PdfSource): PdfFile => {
  return typeof pdf === 'object'
    ? { ...pdf, pdfProxy: null }
    : {
        source: pdf,
        pdfProxy: null,
      };
};

export const usePdfMultiViewer = ({
  pdfs,
  startIndex,
  i18nData,
  workerSrc,
}: UsePdfMultiViewerArgs) => {
  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const initialFilesRef = useRef<PdfFile[] | null>(null);

  const [files, setFiles] = useState<PdfFile[]>(() => {
    const mapped = pdfs.map(createPdfFile);
    initialFilesRef.current = mapped;
    return mapped;
  });
  const [activeIndex, setActiveIndex] = useState<string>(() => `${startIndex}`);
  const [listVisible, setListVisible] = useState(true);
  const [overlayMode, setOverlayMode] = useState(false);

  useEffect(() => {
    if (workerSrc) {
      PdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
    }
  }, [workerSrc]);

  const toggleList = useCallback(() => {
    setListVisible((state) => !state);
  }, []);

  const selectPdf = useCallback(
    (nextIndex: string, file: PdfFile) => () => {
      if (!file.pdfProxy) return;
      setActiveIndex(nextIndex);
      if (overlayMode && listVisible) toggleList();
    },
    [listVisible, overlayMode, toggleList],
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
      const pdfDoc = await PdfjsLib.getDocument({
        url: file.source,
      }).promise;

      setFiles((state) =>
        state.map((pdfFile, pdfIndex) => {
          if (pdfIndex !== index) return pdfFile;
          return {
            ...pdfFile,
            pdfProxy: pdfDoc,
          };
        }),
      );
    });
  }, []);

  const rememberPosition = useCallback(
    (index: string, position: RendererDocumentPosition) => {
      setFiles((state) =>
        state.map((pdfFile, pdfIndex) => {
          if (pdfIndex !== Number(index)) return pdfFile;
          return {
            ...pdfFile,
            ...position,
          };
        }),
      );
    },
    [],
  );

  useEffect(() => {
    window.addEventListener('resizeAutoZoom', onResizeEvent);
    updateOverlayMode(viewerContainerRef.current?.offsetWidth);
    loadPdfDocuments();

    return () => {
      window.removeEventListener('resizeAutoZoom', onResizeEvent);
    };
  }, [loadPdfDocuments, onResizeEvent, updateOverlayMode]);

  const pdfToShow = files[Number(activeIndex)];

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
