import { useState } from 'react';
import workerSrc from 'react-pdfjs-multi/dist/pdf.worker.min.mjs?url';
import { ContrastExample, DefaultExample } from './examples';

const baseUrl = import.meta.env.BASE_URL ?? '/';
const pdfs = [
  { title: 'Sample PDF A', source: `${baseUrl}pdfs/sample-a.pdf` },
  `${baseUrl}pdfs/sample-b.pdf`,
];

const examples = [
  {
    id: 'default',
    label: 'Default',
    description: 'Baseline styling with the stock texture and palette.',
    Component: DefaultExample,
  },
  {
    id: 'contrast',
    label: 'Custom Styles',
    description: 'Customized example of the Multiviewer',
    Component: ContrastExample,
  },
];

const App = () => {
  const [activeExample, setActiveExample] = useState(examples[0].id);
  const selectedExample =
    examples.find((example) => example.id === activeExample) ?? examples[0];
  const ExampleComponent = selectedExample.Component;

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>react-pdfjs-multi</h1>
          <p>Example Multi-Viewer (Vite App)</p>
        </div>
        <div className="example-switcher" role="tablist" aria-label="Examples">
          {examples.map((example) => (
            <button
              className={`example-switcher-button${
                example.id === activeExample ? ' active' : ''
              }`}
              key={example.id}
              onClick={() => setActiveExample(example.id)}
              type="button"
              role="tab"
              aria-selected={example.id === activeExample}
            >
              {example.label}
            </button>
          ))}
        </div>
      </header>
      <section className="example-meta" aria-live="polite">
        <span className="example-meta-title">{selectedExample.label}</span>
        <span className="example-meta-description">
          {selectedExample.description}
        </span>
      </section>
      <ExampleComponent pdfs={pdfs} workerSrc={workerSrc} />
    </div>
  );
};

export default App;
