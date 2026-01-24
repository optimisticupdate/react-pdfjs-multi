import type { CSSProperties, RefObject } from 'react';
import PdfRendererControls from '@/components/PdfRenderer/PdfRendererControls';
import { defaultI18n, I18nContext, type I18nDataRenderer } from '@/contexts';

type Props = {
  autoZoom: boolean;
  containerRef: RefObject<HTMLDivElement>;
  controls: boolean;
  downloadBtn: boolean;
  iconStyles?: CSSProperties;
  i18nData?: I18nDataRenderer;
  isLoading: boolean;
  scale: number;
  setScale: (scale: number) => void;
  onDownload: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
};

const PdfRendererView = ({
  autoZoom,
  containerRef,
  controls,
  downloadBtn,
  iconStyles,
  i18nData,
  isLoading,
  scale,
  setScale,
  onDownload,
  onRotateLeft,
  onRotateRight,
  onZoomIn,
  onZoomOut,
}: Props) => (
  <div className="pdfjs-multi renderer-container" style={iconStyles}>
    {controls && (
      <I18nContext.Provider value={{ ...defaultI18n, ...(i18nData ?? {}) }}>
        <PdfRendererControls
          autoZoom={autoZoom}
          downloadBtn={downloadBtn}
          scale={scale}
          setScale={setScale}
          onDownload={onDownload}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onRotateRight={onRotateRight}
          onRotateLeft={onRotateLeft}
        />
      </I18nContext.Provider>
    )}
    <div className="renderer-stage">
      <div
        ref={containerRef}
        className={`renderer-target-container ${!controls ? 'no-controls' : ''} `}
      >
        <div id="viewer" className={`pdfViewer ${isLoading ? 'hidden' : ''}`} />
      </div>
    </div>
  </div>
);

export default PdfRendererView;
