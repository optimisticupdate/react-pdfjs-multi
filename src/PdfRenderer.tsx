import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { DownloadManager, PDFViewer } from 'pdfjs-dist/web/pdf_viewer.mjs';
import React, { PureComponent, type RefObject } from 'react';
import PdfRendererControls from './PdfRendererControls';
import 'pdfjs-dist/web/pdf_viewer.css';
import './PdfRenderer.css';
import { defaultI18n, I18nContext, type I18nDataRenderer } from './I18nContext';
import { getPDFFileNameFromURL } from './lib/filenameHelper';

const roundToNearest = (numToRound: number, numToRoundTo: number) =>
  Math.round(numToRound / numToRoundTo) * numToRoundTo;

const initialState = {
  scale: 100,
  isLoading: true,
  firstPageWidth: 0,
};

type State = typeof initialState;

export type RendererDocumentPosition = {
  zoom: number;
  rotation: number;
  scrollTop: number | null;
  scrollLeft?: number | null;
};

type PdfChangeHook = (
  documentIndex: string,
  position: RendererDocumentPosition,
) => void;

type Props = {
  pdfDoc: PDFDocumentProxy;
} & Partial<DefaultProps>;

type DefaultProps = {
  activeIndex?: string;
  autoZoom?: boolean;
  controls?: boolean;
  downloadBtn: boolean;
  i18nData?: I18nDataRenderer;
  pdfChangeHook?: PdfChangeHook | null;
  zoom?: number;
  rotation?: number;
  scrollTop?: number | null;
  scrollLeft?: number | null;
};
type PdfDocumentProxyWithTransport = PDFDocumentProxy & {
  _transport?: {
    _params?: {
      url?: string;
    };
  };
};

export default class PdfRenderer extends PureComponent<Props, State> {
  state: State = initialState;
  container: RefObject<HTMLDivElement>;
  pdfViewer: PDFViewer | null;
  downloadManager: DownloadManager | null;
  viewerModuleLoaded: boolean = false;

  static defaultProps: DefaultProps = {
    activeIndex: '0',
    autoZoom: true,
    controls: true,
    downloadBtn: true,
    i18nData: defaultI18n,
    pdfChangeHook: null,
    rotation: 0,
    scrollTop: 0,
    scrollLeft: 0,
  };

  constructor(props: Props) {
    super(props);
    this.container = React.createRef();
    this.pdfViewer = null;
    this.downloadManager = null;
  }

  async componentDidMount() {
    const { autoZoom, pdfDoc } = this.props;
    this.viewerModuleLoaded = true;
    const { PdfjsLib } = await import('./pdfjsLib');
    globalThis.pdfjsLib = PdfjsLib;
    const viewerModule =
      (
        globalThis as {
          __pdfjsViewer?: typeof import('pdfjs-dist/web/pdf_viewer.mjs');
        }
      ).__pdfjsViewer ?? (await import('pdfjs-dist/web/pdf_viewer.mjs'));
    const { PDFViewer, DownloadManager, EventBus } = viewerModule;

    this.downloadManager = new DownloadManager();

    if (!this.container.current) {
      return;
    }

    this.pdfViewer = new PDFViewer({
      container: this.container.current,
      eventBus: new EventBus(),
    });

    this.pdfViewer.setDocument(pdfDoc);

    if (autoZoom) {
      window.addEventListener('resizeAutoZoom', this.autoFitScale);
    }

    this.rePosition();

    this.setState(() => ({ isLoading: false }));
  }

  componentDidUpdate(prevProps: Props) {
    const { pdfDoc, pdfChangeHook } = this.props;
    if (!this.pdfViewer) return;

    if (pdfDoc !== prevProps.pdfDoc) {
      if (typeof pdfChangeHook === 'function') {
        pdfChangeHook(String(prevProps.activeIndex), {
          zoom: this.state.scale,
          rotation: this.pdfViewer.pagesRotation,
          scrollTop: this.container.current?.scrollTop ?? null,
          scrollLeft: this.container.current?.scrollLeft ?? null,
        });
      }

      this.pdfViewer.setDocument(pdfDoc);
      this.rePosition();
    }
  }

  componentWillUnmount() {
    if (this.props.autoZoom) {
      window.removeEventListener('resizeAutoZoom', this.autoFitScale);
    }
  }

  autoFitScale = () => {
    const firstPage = this.pdfViewer?._pages?.[0];
    if (!firstPage) return;

    const firstPageWith = firstPage.viewport.width;
    const currentScale = firstPage.scale;
    const originalWidth = firstPageWith / currentScale;
    const offsetWidth = this.container.current?.offsetWidth;
    const containerWidth =
      offsetWidth && offsetWidth < 1020 ? offsetWidth - 56 : 1019;
    let nextScale = -1;

    if (this.container.current) {
      nextScale = Math.abs(containerWidth) / originalWidth;
    }
    this.setScale(nextScale * 100);
  };

  async rePosition() {
    const { autoZoom, zoom, rotation, scrollTop, scrollLeft } = this.props;
    if (!this.pdfViewer) return;

    await this.pdfViewer.firstPagePromise;

    if (rotation) {
      this.pdfViewer.pagesRotation = rotation;
    }

    if (zoom) {
      this.setScale(zoom);
    } else if (!zoom && autoZoom) {
      this.autoFitScale();
    }

    if (typeof scrollTop !== 'undefined') {
      this.setScrollTop(scrollTop);
    }

    if (typeof scrollLeft !== 'undefined') {
      this.setScrollLeft(scrollLeft);
    }
  }

  setScrollTop(scrollTop: number | null) {
    if (this.container.current) {
      this.container.current.scrollTop = scrollTop ?? 0;
    }
  }

  setScrollLeft(scrollLeft: number | null) {
    if (this.container.current) {
      this.container.current.scrollLeft = scrollLeft ?? 0;
    }
  }

  setScale = (scale: number) => {
    const { autoZoom } = this.props;
    if (autoZoom && scale < 0) {
      this.autoFitScale();
      return;
    }

    const nextScale = scale >= 10 ? scale : 10;

    this.setState(() => ({ scale: nextScale }));
    if (this.pdfViewer) {
      this.pdfViewer.currentScaleValue = String(nextScale / 100);
    }
  };

  zoomIn = () => {
    let { scale } = this.state;
    scale = roundToNearest(scale, 10);
    let newScale = scale;

    if (scale >= 110 && scale < 990) {
      newScale = scale + 20;
    } else if (scale === 75 || scale === 125) {
      newScale = scale + 5;
    } else {
      newScale = scale + 10;
    }

    if (newScale > 1000) return;

    this.setScale(newScale);
  };

  zoomOut = () => {
    let { scale } = this.state;
    scale = scale === 125 ? scale : roundToNearest(scale, 10);
    let newScale = scale;

    if (scale > 110 && scale !== 125) {
      newScale = scale - 20;
    } else if (scale === 75 || scale === 125) {
      newScale = scale - 5;
    } else {
      newScale = scale - 10;
    }

    if (newScale <= 0) return;

    this.setScale(newScale);
  };

  rotateRight = () => {
    if (!this.pdfViewer) return;

    const currentRotation = this.pdfViewer.pagesRotation;
    this.pdfViewer.pagesRotation = currentRotation + 90;
  };

  rotateLeft = () => {
    if (!this.pdfViewer) return;

    const currentRotation = this.pdfViewer.pagesRotation;
    this.pdfViewer.pagesRotation = currentRotation - 90;
  };

  download = async () => {
    if (!this.downloadManager) return;

    const pdfDoc = this.props.pdfDoc as PdfDocumentProxyWithTransport;
    const url = pdfDoc._transport?._params?.url;

    if (!url) {
      return;
    }

    const filename = getPDFFileNameFromURL(url);

    const downloadByUrl = () => {
      (
        this.downloadManager as DownloadManager & {
          downloadUrl: (downloadUrl: string, downloadFilename: string) => void;
        }
      ).downloadUrl(url, filename);
    };

    try {
      const data = await this.props.pdfDoc.getData();
      const blob = new Blob([data as unknown as BlobPart], {
        type: 'application/pdf',
      });
      this.downloadManager.download(blob, url, filename);
    } catch (_e) {
      downloadByUrl();
    }
  };

  render() {
    const { isLoading, scale } = this.state;
    const { autoZoom, controls, downloadBtn, i18nData } = this.props;

    return (
      <div className="pdfjs-multi renderer-container">
        {controls && (
          <I18nContext.Provider value={{ ...defaultI18n, ...(i18nData ?? {}) }}>
            <PdfRendererControls
              autoZoom={autoZoom}
              downloadBtn={downloadBtn}
              scale={scale}
              setScale={this.setScale}
              onDownload={this.download}
              onZoomIn={this.zoomIn}
              onZoomOut={this.zoomOut}
              onRotateRight={this.rotateRight}
              onRotateLeft={this.rotateLeft}
            />
          </I18nContext.Provider>
        )}
        <div className="renderer-stage">
          <div
            ref={this.container}
            className={`renderer-target-container ${
              !controls ? 'no-controls' : ''
            } `}
          >
            <div
              id="viewer"
              className={`pdfViewer ${isLoading ? 'hidden' : ''}`}
            />
          </div>
        </div>
      </div>
    );
  }
}
