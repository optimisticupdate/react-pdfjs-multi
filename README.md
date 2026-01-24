# react-pdfjs-multi

React wrapper for pdfjs with multiple file support.

This library uses [pdf.js][1].

> What does in development mean:
>
> 1.  **MINOR** versions represent **breaking changes**
> 1.  **PATCH** versions represent **fixes _and_ features**
> 1.  There are **no deprecation warnings** between releases

## Installation & Usage

`yarn add react-pdfjs-multi`

or

`npm i react-pdfjs-multi`

Example Usage MultiViewer:

```javascript
import React from 'react';
import { PdfMultiViewer } from 'react-pdfjs-multi';
import 'react-pdfjs-multi/dist/react-pdfjs-multi.css';

const MultiViewerExample = () => {
  const pdfFiles = [
    'pdfs/test-pdf-a.pdf',
    {
      title:
        'Trace-based Just-in-Time Type Specialization for DynamicLanguages',
      source: 'pdfs/compressed.tracemonkey-pldi-09.pdf',
    },
    'pdfs/test-pdf-b.pdf',
    'pdfs/test-pdf-c.pdf',
  ];

  return (
    <PdfMultiViewer
      pdfs={pdfFiles}
      i18nData={{
        download: 'Herunterladen',
        scaleDown: 'Verkleinern',
        scaleUp: 'Vergrößern',
        originalSize: 'Originalgröße',
        pages: 'Seiten',
        zoom: 'Automatischer Zoom',
      }}
    />
  );
};

export default MultiViewerExample;
```

Example Usage Renderer (Typescript)

```typescript
import React, { FC, useState, useEffect } from 'react';
import { PdfRenderer, PdfjsLib, PDFDocumentProxy } from 'react-pdfjs-multi';
import workerSrc from 'react-pdfjs-multi/dist/pdf.worker.min.mjs?url';

PdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const RendererExample: FC = () => {
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy>();

  useEffect(() => {
    const getPdfDoc = async () => {
      const doc = await PdfjsLib.getDocument({
        url: 'pdfs/compressed.tracemonkey-pldi-09.pdf',
      }).promise;

      setPdfDoc(doc);
    };

    getPdfDoc();
  }, []);

  if (!pdfDoc) return null;

  return <PdfRenderer pdfDoc={pdfDoc} downloadBtn={false} />;
};

export default RendererExample;
```

### Example App

A minimal workspace example lives at `apps/example`.

```bash
pnpm install
pnpm start
pnpm dev:example
```

Run `pnpm start` and `pnpm dev:example` in separate terminals during development.

### Styling

This library ships with optional default styles in
`react-pdfjs-multi/dist/react-pdfjs-multi.css`. You can:

- Use the defaults as-is.
- Skip the CSS import and provide your own styles.
- Override the defaults via CSS variables.

Example override:

```css
.pdfjs-multi {
  --pdfjs-multi-bg: #f7f7f7;
  --pdfjs-multi-text: #1f2933;
  --pdfjs-multi-surface: #ffffff;
  --pdfjs-multi-texture: none;
}
```

Available variables (non-exhaustive):

| Scope | Variable | Default | Purpose |
| --- | --- | --- | --- |
| MultiViewer | `--pdfjs-multi-bg` | `#404040` | Base background |
| MultiViewer | `--pdfjs-multi-text` | `#fff` | Text color |
| MultiViewer | `--pdfjs-multi-surface` | `#565656` | List background |
| MultiViewer | `--pdfjs-multi-surface-active` | `#474747` | Active list item |
| MultiViewer | `--pdfjs-multi-muted-text` | `#cecece` | Metadata text |
| MultiViewer | `--pdfjs-multi-divider` | `rgba(53, 52, 52, 0.81)` | List divider |
| MultiViewer | `--pdfjs-multi-list-width` | `300px` | List width |
| MultiViewer | `--pdfjs-multi-list-item-padding` | `25px 35px` | List item padding |
| MultiViewer | `--pdfjs-multi-option-bar-height` | `33px` | Option bar height |
| MultiViewer | `--pdfjs-multi-option-bar-padding` | `4px 2px 4px 10px` | Option bar padding |
| MultiViewer | `--pdfjs-multi-min-height` | `360px` | Minimum viewer height |
| Shared | `--pdfjs-multi-texture` | `url("./assets/texture.png")` | Background texture |
| Controls | `--pdfjs-multi-controls-bg` | `#474747` | Controls background |
| Controls | `--pdfjs-multi-controls-text` | `hsla(0, 0%, 100%, 0.8)` | Controls text |
| Controls | `--pdfjs-multi-control-icon-zoom-out` | `image-set(...)` | Zoom out icon |
| Controls | `--pdfjs-multi-control-icon-zoom-in` | `image-set(...)` | Zoom in icon |
| Controls | `--pdfjs-multi-control-icon-rotate-left` | `image-set(...)` | Rotate left icon |
| Controls | `--pdfjs-multi-control-icon-rotate-right` | `image-set(...)` | Rotate right icon |
| Controls | `--pdfjs-multi-control-icon-download` | `image-set(...)` | Download icon |
| Controls | `--pdfjs-multi-control-icon-toggle-list` | `image-set(...)` | Toggle list icon |
| Select | `--pdfjs-multi-select-icon` | `url("./assets/toolbarButton-menuArrows.png")` | Select icon |

### Icons

Use the `icons` prop to override the default PNGs. Values can be plain
URLs (wrapped as `url(...)`) or full CSS values (e.g. `image-set(...)` or
`url(...)`).

```tsx
import type { IconConfig } from 'react-pdfjs-multi';

const icons: IconConfig = {
  zoomIn: '/icons/zoom-in.svg',
  zoomOut: '/icons/zoom-out.svg',
  rotateLeft: '/icons/rotate-left.svg',
  rotateRight: '/icons/rotate-right.svg',
  download: '/icons/download.svg',
  toggleList: '/icons/toggle-list.svg',
  selectArrow: '/icons/select-arrow.svg',
  texture: 'none',
};
```

### PdfMultiViewer

The MultiViewer allows you to pass an array of source strings or an object definition and it lazy-loads PDFs by default, showing the renderer as soon as the active PDF is loaded.

Props:

| Name            | Required | Default | Type            | Description                                                    |
| --------------- | -------- | ------- | --------------- | -------------------------------------------------------------- |
| pdfs            | true     |         | {array}         | An array of strings or objects                                 |
| autoZoom        |          | true    | {boolean}       | enables/disables autoZoom on component mount and window resize |
| controls        |          | true    | {boolean}       | enables/disables controls to e.g. change renderer zoom         |
| icons           |          |         | {IconConfig}    | Override default icons and texture                             |
| i18nData        |          | {}\*    | {I18nData}      | An object of translated strings, default language is en        |
| startIndex      |          | 0       | {number}        | first pdf to display using array index                         |
| lazyLoad        |          | true    | {boolean}       | load only the active PDF until a list item is selected         |
| initialLoadIndex|          | startIndex | {number|string} | which PDF to prefetch on mount when lazyLoad is enabled     |
| workerSrc       |          |         | {string}        | pdf.js worker URL                                              |

### i18n

To be able to use different i18n libraries eg. i18next or react-intl you can pass an i18n object with translated strings to the component.

\*defaults:

```javascript
{
  // Viewer
  loading: 'Loading...',
  pages: 'Pages',
  // Renderer
  zoom: 'Automatic zoom',
  originalSize: 'Original size',
  rotateLeft: 'Rotate left',
  rotateRight: 'Rotate right',
  scaleUp: 'Scale up',
  scaleDown: 'Scale down',
  download: 'Download',
}
```

### PdfRenderer

If you like to implement your own custom multi renderer logic you can use the PdfRenderer component.

Props:

| Name          | Required | Default | Type               | Description                                                    |
| ------------- | -------- | ------- | ------------------ | -------------------------------------------------------------- |
| pdfDoc        | true     |         | {PDFDocumentProxy} | A proxy of the pdf document to display                         |
| autoZoom      |          | true    | {boolean}          | enables/disables autoZoom on component mount and window resize |
| controls      |          | true    | {boolean}          | enables/disables controls to e.g. change renderer zoom         |
| downloadBtn   |          | true    | {boolean}          | enables/disables download button                               |
| icons         |          |         | {IconConfig}       | Override default icons and texture                             |
| i18nData      |          | {}\*    | {I18nDataRenderer} | An object of translated strings, default language is en        |
| zoom          |          | null    | {number}           | Initial Zoom                                                   |
| rotation      |          | null    | {number}           | Initial Rotation                                               |
| scrollTop     |          | null    | {number}           | Initial ScrollTop                                              |
| scrollLeft    |          | null    | {number}           | Initial ScrollLeft                                             |
| activeIndex   |          | null    | {number}           | Is required whenn the pdfChangeHook is used                    |
| pdfChangeHook |          | null    | {func}             | Callback function which gets a position object                 |

[1]: https://mozilla.github.io/pdf.js/
