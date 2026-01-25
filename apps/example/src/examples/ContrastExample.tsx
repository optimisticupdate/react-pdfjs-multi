import {
  ChevronDown,
  Download,
  PanelLeft,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { createElement, useMemo } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PdfMultiViewer, type PdfSource } from 'react-pdfjs-multi';
import './ContrastExample.css';

type Props = {
  pdfs: PdfSource[];
  workerSrc: string;
};

const ContrastExample = ({ pdfs, workerSrc }: Props) => {
  const contrastIcons = useMemo(() => {
    const toDataUrl = (
      Icon: typeof ZoomIn,
      color: string,
      size = 18,
      strokeWidth = 2,
    ) => {
      const svg = renderToStaticMarkup(
        createElement(Icon, {
          color,
          size,
          strokeWidth,
          absoluteStrokeWidth: true,
        }),
      );
      const encoded = encodeURIComponent(svg)
        .replace(/'/g, '%27')
        .replace(/"/g, '%22');
      return `data:image/svg+xml,${encoded}`;
    };

    const iconColor = '#f8fafc';
    const accentColor = '#38bdf8';
    const accentAlt = '#22d3ee';

    return {
      zoomIn: toDataUrl(ZoomIn, accentColor),
      zoomOut: toDataUrl(ZoomOut, accentColor),
      rotateRight: toDataUrl(RotateCw, accentAlt),
      rotateLeft: toDataUrl(RotateCcw, accentAlt),
      download: toDataUrl(Download, accentAlt),
      toggleList: toDataUrl(PanelLeft, accentAlt),
      selectArrow: toDataUrl(ChevronDown, iconColor, 20, 2.2),
    };
  }, []);

  const viewerStyle = useMemo(
    () =>
      ({
        '--pdfjs-multi-bg': '#0a0f1c',
        '--pdfjs-multi-texture': 'none',
        '--pdfjs-multi-text': '#e2e8f0',
        '--pdfjs-multi-surface': 'rgba(15, 23, 42, 0.9)',
        '--pdfjs-multi-surface-active': 'rgba(30, 41, 59, 0.92)',
        '--pdfjs-multi-muted-text': '#94a3b8',
        '--pdfjs-multi-divider': 'rgba(148, 163, 184, 0.18)',
        '--pdfjs-multi-list-width': '300px',
        '--pdfjs-multi-list-item-padding': '20px 24px',
        '--pdfjs-multi-option-bar-height': '46px',
        '--pdfjs-multi-option-bar-padding': '10px 14px',
        '--pdfjs-multi-toolbar-button-color': '#e2e8f0',
      }) as const,
    [],
  );

  const rendererStyle = useMemo(
    () =>
      ({
        '--pdfjs-multi-bg': '#0a0f1c',
        '--pdfjs-multi-texture': 'none',
        '--pdfjs-multi-controls-bg': '#0f172a',
        '--pdfjs-multi-controls-text': '#f8fafc',
        '--pdfjs-multi-controls-shadow': '0 12px 24px rgba(15, 23, 42, 0.45)',
        '--pdfjs-multi-control-icon-size': '18px',
        '--pdfjs-multi-select-text': '#f8fafc',
        '--pdfjs-multi-select-bg': 'rgba(15, 23, 42, 0.9)',
        '--pdfjs-multi-select-option-bg': '#0b1120',
        '--pdfjs-multi-select-shadow': '0 8px 16px rgba(15, 23, 42, 0.4)',
      }) as const,
    [],
  );

  return (
    <section className="viewer-shell theme-contrast" data-example="contrast">
      <PdfMultiViewer
        pdfs={pdfs}
        workerSrc={workerSrc}
        icons={contrastIcons}
        rendererIcons={contrastIcons}
        style={viewerStyle}
        rendererStyle={rendererStyle}
      />
    </section>
  );
};

export default ContrastExample;
