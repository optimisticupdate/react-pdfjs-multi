import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { CSSProperties, RefObject } from 'react';
import type {
  I18nData,
  PdfFile,
} from '@/components/PdfMultiViewer/usePdfMultiViewer';
import PdfRenderer from '@/components/PdfRenderer/PdfRenderer';
import type { RendererDocumentPosition } from '@/components/PdfRenderer/usePdfRenderer';

type Props = {
  activeIndex: string;
  autoZoom: boolean;
  controls: boolean;
  files: PdfFile[];
  iconStyles?: CSSProperties;
  i18nData: I18nData;
  listVisible: boolean;
  overlayMode: boolean;
  pdfToShow?: PdfFile;
  viewerContainerRef: RefObject<HTMLDivElement>;
  onRememberPosition: (
    index: string,
    position: RendererDocumentPosition,
  ) => void;
  onSelectPdf: (nextIndex: string, file: PdfFile) => () => void;
  onToggleList: () => void;
};

const PdfMultiViewerView = ({
  activeIndex,
  autoZoom,
  controls,
  files,
  iconStyles,
  i18nData,
  listVisible,
  overlayMode,
  pdfToShow,
  viewerContainerRef,
  onRememberPosition,
  onSelectPdf,
  onToggleList,
}: Props) => (
  <div
    className="pdfjs-multi pdf-multi-viewer"
    ref={viewerContainerRef}
    style={iconStyles}
  >
    <div className="pdf-multi-viewer-option-bar">
      <button
        className={`viewer-controls-button${listVisible ? ' toggled' : ''}`}
        onClick={onToggleList}
        type="button"
        aria-label="Toggle list"
      >
        <span className="toggle-list-label" aria-hidden="true" />
      </button>
    </div>
    <ul
      className={`pdf-viewer-list${!listVisible ? ' hidden' : ''}${
        overlayMode ? ' overlay' : ''
      }`}
    >
      {files.map((file, index) => {
        const handleSelect = onSelectPdf(String(index), file);
        const isLoading = Boolean(file.isLoading && !file.pdfProxy);

        return (
          <li
            className={`pdf-viewer-list-item${file.pdfProxy ? ' loaded' : ''}${
              isLoading ? ' loading' : ''
            }${activeIndex === String(index) ? ' active' : ''}`}
            key={file.source}
          >
            <button
              className="pdf-viewer-list-item-button"
              onClick={handleSelect}
              type="button"
            >
              {file.title || file.source}
              {file.pdfProxy && (
                <div className="pdf-viewer-list-item-meta">
                  {i18nData?.pages ?? 'Pages'}: {file.pdfProxy.numPages}
                </div>
              )}
              {isLoading && !file.pdfProxy && (
                <div className="pdf-viewer-list-item-meta">
                  {i18nData?.loading ?? 'Loading...'}
                </div>
              )}
            </button>
          </li>
        );
      })}
    </ul>
    <div className="pdf-viewer-multi-renderer">
      {pdfToShow?.pdfProxy ? (
        <PdfRenderer
          activeIndex={activeIndex}
          autoZoom={autoZoom}
          controls={controls}
          pdfDoc={pdfToShow.pdfProxy as PDFDocumentProxy}
          i18nData={i18nData}
          pdfChangeHook={onRememberPosition}
          zoom={pdfToShow.zoom}
          rotation={pdfToShow.rotation}
          scrollTop={pdfToShow.scrollTop}
          scrollLeft={pdfToShow.scrollLeft}
        />
      ) : pdfToShow ? (
        <output className="pdf-viewer-loading" aria-live="polite">
          <span className="pdf-viewer-loading-spinner" aria-hidden="true" />
          <span className="pdf-viewer-loading-text">
            {i18nData?.loading ?? 'Loading...'}
          </span>
        </output>
      ) : null}
    </div>
  </div>
);

export default PdfMultiViewerView;
