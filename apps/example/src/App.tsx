import { PdfMultiViewer } from 'react-pdfjs-multi';
import workerSrc from 'react-pdfjs-multi/dist/pdf.worker.min.mjs?url';

const pdfs = [
  '/pdfs/sample-a.pdf',
  '/pdfs/sample-b.pdf',
];

const App = () => (
  <div className="app">
    <header className="app-header">
      <div>
        <h1>react-pdfjs-multi</h1>
        <p>Example viewer with custom theming overrides.</p>
      </div>
    </header>
    <section className="viewer-shell">
      <PdfMultiViewer pdfs={pdfs} workerSrc={workerSrc} />
    </section>
  </div>
);

export default App;
