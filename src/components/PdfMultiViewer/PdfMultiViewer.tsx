import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import '@/components/PdfMultiViewer/PdfMultiViewer.css';
import PdfMultiViewerView from '@/components/PdfMultiViewer/PdfMultiViewerView';
import {
  type I18nData,
  type PdfSource,
  usePdfMultiViewer,
} from '@/components/PdfMultiViewer/usePdfMultiViewer';
import { buildIconStyles } from '@/lib/iconStyles';
import type { IconConfig } from '@/types/iconConfig';

type DefaultProps = {
  autoZoom?: boolean;
  className?: string;
  controls?: boolean;
  icons?: IconConfig;
  lazyLoad?: boolean;
  initialLoadIndex?: string | number;
  rendererIcons?: IconConfig;
  rendererClassName?: string;
  rendererStyle?: CSSProperties;
  style?: CSSProperties;
  startIndex?: string;
  i18nData?: I18nData;
  workerSrc?: string;
};

type Props = {
  pdfs: PdfSource[];
} & Partial<DefaultProps>;

const DEFAULT_I18N_DATA: I18nData = { loading: 'Loading...', pages: 'Pages' };

const PdfMultiViewer = ({
  pdfs,
  autoZoom = true,
  className,
  controls = true,
  icons,
  lazyLoad = true,
  initialLoadIndex,
  rendererIcons,
  rendererClassName,
  rendererStyle,
  style,
  startIndex = '0',
  i18nData = DEFAULT_I18N_DATA,
  workerSrc,
}: Props) => {
  const {
    activeIndex,
    files,
    listVisible,
    overlayMode,
    pdfToShow,
    rememberPosition,
    selectPdf,
    toggleList,
    viewerContainerRef,
  } = usePdfMultiViewer({
    i18nData,
    pdfs,
    startIndex,
    lazyLoad,
    initialLoadIndex,
    workerSrc,
  });

  const iconStyles = useMemo(() => buildIconStyles(icons), [icons]);
  const mergedStyles = useMemo(() => {
    if (!iconStyles && !style) return undefined;
    return { ...(iconStyles ?? {}), ...(style ?? {}) };
  }, [iconStyles, style]);

  return (
    <PdfMultiViewerView
      activeIndex={activeIndex}
      autoZoom={autoZoom}
      className={className}
      controls={controls}
      files={files}
      iconStyles={mergedStyles}
      i18nData={i18nData}
      listVisible={listVisible}
      onRememberPosition={rememberPosition}
      onSelectPdf={selectPdf}
      onToggleList={toggleList}
      overlayMode={overlayMode}
      pdfToShow={pdfToShow}
      rendererIcons={rendererIcons}
      rendererClassName={rendererClassName}
      rendererStyle={rendererStyle}
      viewerContainerRef={viewerContainerRef}
    />
  );
};

export default PdfMultiViewer;

export type { I18nData };
