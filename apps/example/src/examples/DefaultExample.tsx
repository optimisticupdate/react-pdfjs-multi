import { PdfMultiViewer } from 'react-pdfjs-multi';

type Props = {
  pdfs: string[];
  workerSrc: string;
};

const DefaultExample = ({ pdfs, workerSrc }: Props) => (
  <section className="viewer-shell" data-example="default">
    <PdfMultiViewer pdfs={pdfs} workerSrc={workerSrc} />
  </section>
);

export default DefaultExample;
