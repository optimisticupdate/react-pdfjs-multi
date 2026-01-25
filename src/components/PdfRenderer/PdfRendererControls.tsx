import type { CSSProperties } from 'react';
import { Fragment } from 'react';
import ZoomSelectBox from '@/components/PdfRenderer/ZoomSelectBox';
import '@/components/PdfRenderer/PdfRendererControls.css';
import { I18nContext } from '@/contexts';

type Props = {
  autoZoom?: boolean;
  downloadBtn?: boolean;
  iconStyles?: CSSProperties;
  onDownload: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRotateRight: () => void;
  onRotateLeft: () => void;
  scale: number;
  setScale: (scale: number) => void;
};

const PdfControls = ({
  autoZoom,
  downloadBtn,
  iconStyles,
  onDownload,
  onZoomIn,
  onZoomOut,
  onRotateRight,
  onRotateLeft,
  scale,
  setScale,
}: Props) => (
  <div className="renderer-controls" style={iconStyles}>
    <div>
      <I18nContext.Consumer>
        {({ scaleDown, scaleUp }) => (
          <div className="button-group">
            <button
              className="renderer-controls-button"
              type="button"
              onClick={onZoomOut}
              aria-label={scaleDown}
            >
              <span className="zoom-out-label" aria-hidden="true" />
            </button>
            <div className="split-button-seperator" />
            <button
              className="renderer-controls-button"
              type="button"
              onClick={onZoomIn}
              aria-label={scaleUp}
            >
              <span className="zoom-in-label" aria-hidden="true" />
            </button>
          </div>
        )}
      </I18nContext.Consumer>
      <ZoomSelectBox autoZoom={autoZoom} scale={scale} setScale={setScale} />
      <I18nContext.Consumer>
        {({ rotateLeft, rotateRight, download }) => (
          <Fragment>
            <div className="button-group">
              <button
                className="renderer-controls-button"
                type="button"
                onClick={onRotateLeft}
                aria-label={rotateLeft}
              >
                <span className="rotate-left-label" aria-hidden="true" />
              </button>
              <div className="split-button-seperator" />
              <button
                className="renderer-controls-button"
                type="button"
                onClick={onRotateRight}
                aria-label={rotateRight}
              >
                <span className="rotate-right-label" aria-hidden="true" />
              </button>
            </div>
            {downloadBtn && (
              <div className="button-group">
                <button
                  className="renderer-controls-button"
                  type="button"
                  onClick={onDownload}
                  aria-label={download}
                >
                  <span className="download-label" aria-hidden="true" />
                </button>
              </div>
            )}
          </Fragment>
        )}
      </I18nContext.Consumer>
    </div>
  </div>
);

export default PdfControls;
