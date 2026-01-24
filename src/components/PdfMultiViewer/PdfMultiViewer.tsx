import '@/components/PdfMultiViewer/PdfMultiViewer.css';
import PdfMultiViewerView from '@/components/PdfMultiViewer/PdfMultiViewerView';
import {
  type I18nData,
  type PdfSource,
  usePdfMultiViewer,
} from '@/components/PdfMultiViewer/usePdfMultiViewer';

type DefaultProps = {
  autoZoom?: boolean;
  controls?: boolean;
  startIndex?: string;
  i18nData?: I18nData;
  workerSrc?: string;
};

type Props = {
  pdfs: PdfSource[];
} & Partial<DefaultProps>;

const PdfMultiViewer = ({
  pdfs,
  autoZoom = true,
  controls = true,
  startIndex = '0',
  i18nData = { pages: 'Pages' },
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
    workerSrc,
  });

  return (
    <PdfMultiViewerView
      activeIndex={activeIndex}
      autoZoom={autoZoom}
      controls={controls}
      files={files}
      i18nData={i18nData}
      listVisible={listVisible}
      onRememberPosition={rememberPosition}
      onSelectPdf={selectPdf}
      onToggleList={toggleList}
      overlayMode={overlayMode}
      pdfToShow={pdfToShow}
      viewerContainerRef={viewerContainerRef}
    />
  );
};

export default PdfMultiViewer;

export type { I18nData };
