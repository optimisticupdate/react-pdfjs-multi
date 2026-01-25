import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { CSSProperties, RefObject } from 'react';
import { memo, useMemo } from 'react';
import type {
  I18nData,
  PdfFile,
} from '@/components/PdfMultiViewer/usePdfMultiViewer';
import PdfRenderer from '@/components/PdfRenderer/PdfRenderer';
import type { RendererDocumentPosition } from '@/components/PdfRenderer/usePdfRenderer';
import type { IconConfig } from '@/types/iconConfig';

type Props = {
  activeIndex: string;
  autoZoom: boolean;
  className?: string;
  controls: boolean;
  files: PdfFile[];
  iconStyles?: CSSProperties;
  i18nData: I18nData;
  listVisible: boolean;
  overlayMode: boolean;
  pdfToShow?: PdfFile;
  rendererIcons?: IconConfig;
  rendererClassName?: string;
  rendererStyle?: CSSProperties;
  viewerContainerRef: RefObject<HTMLDivElement>;
  onRememberPosition: (
    index: string,
    position: RendererDocumentPosition,
  ) => void;
  onSelectPdf: (nextIndex: string, file: PdfFile) => () => void;
  onToggleList: () => void;
};

type ListProps = {
  activeIndex: string;
  files: PdfFile[];
  i18nData: I18nData;
  listVisible: boolean;
  overlayMode: boolean;
  onSelectPdf: (nextIndex: string, file: PdfFile) => () => void;
};

type ListItemProps = {
  file: PdfFile;
  i18nData: I18nData;
  index: number;
  isActive: boolean;
  onSelectPdf: (nextIndex: string, file: PdfFile) => () => void;
};

const PdfMultiViewerListItem = memo(
  ({ file, i18nData, index, isActive, onSelectPdf }: ListItemProps) => {
    const handleSelect = useMemo(
      () => onSelectPdf(String(index), file),
      [file, index, onSelectPdf],
    );
    const isLoading = Boolean(file.isLoading && !file.pdfProxy);

    return (
      <li
        className={`pdf-viewer-list-item${file.pdfProxy ? ' loaded' : ''}${
          isLoading ? ' loading' : ''
        }${isActive ? ' active' : ''}`}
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
  },
);

PdfMultiViewerListItem.displayName = 'PdfMultiViewerListItem';

const PdfMultiViewerList = memo(
  ({
    activeIndex,
    files,
    i18nData,
    listVisible,
    overlayMode,
    onSelectPdf,
  }: ListProps) => (
    <ul
      className={`pdf-viewer-list${!listVisible ? ' hidden' : ''}${
        overlayMode ? ' overlay' : ''
      }`}
    >
      {files.map((file, index) => (
        <PdfMultiViewerListItem
          file={file}
          i18nData={i18nData}
          index={index}
          isActive={String(index) === String(activeIndex)}
          key={file.source}
          onSelectPdf={onSelectPdf}
        />
      ))}
    </ul>
  ),
);

PdfMultiViewerList.displayName = 'PdfMultiViewerList';

const PdfMultiViewerView = ({
  activeIndex,
  autoZoom,
  className,
  controls,
  files,
  iconStyles,
  i18nData,
  listVisible,
  overlayMode,
  pdfToShow,
  rendererIcons,
  rendererClassName,
  rendererStyle,
  viewerContainerRef,
  onRememberPosition,
  onSelectPdf,
  onToggleList,
}: Props) => (
  <div
    className={`pdfjs-multi pdf-multi-viewer${className ? ` ${className}` : ''}`}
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
    <PdfMultiViewerList
      activeIndex={activeIndex}
      files={files}
      i18nData={i18nData}
      listVisible={listVisible}
      overlayMode={overlayMode}
      onSelectPdf={onSelectPdf}
    />
    <div className="pdf-viewer-multi-renderer">
      {pdfToShow?.pdfProxy ? (
        <PdfRenderer
          activeIndex={activeIndex}
          autoZoom={autoZoom}
          className={rendererClassName}
          controls={controls}
          icons={rendererIcons}
          style={rendererStyle}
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
