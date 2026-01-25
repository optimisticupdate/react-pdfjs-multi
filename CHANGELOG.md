# Changelog

## v1.0.0-rc.5 - 2026-01-25

- Add custom styling hooks to `PdfMultiViewer`/`PdfRenderer` (className, style, renderer icons/styles).
- Improve lazy-load selection so the active document switches after the PDF finishes loading.
- Allow optional custom titles in `PdfMultiViewer` pdf sources.
- Update the example app with a contrast-themed viewer and richer UI styling.
- Refresh README usage, theming recipe, and `pdfs` prop docs (`{ source, title? }`).

## v1.0.0-rc.1 - 2026-01-24

### Breaking changes
- Requires Node.js 20+ and React 18 peer dependencies.
- `PdfMultiViewer` now lazy-loads PDFs by default; set `lazyLoad={false}` to preload all documents.
- The package now ships `dist/react-pdfjs-multi.css` and `dist/pdf.worker.min.mjs`; update your CSS import and pdf.js worker setup accordingly.
- Removed the custom-event polyfill; legacy browsers may need their own polyfill.

### Added
- `icons` prop for `PdfMultiViewer` and `PdfRenderer` to override control icons/texture via CSS variables.
- `workerSrc` prop for `PdfMultiViewer` to provide a custom pdf.js worker URL.
- `initialLoadIndex` to prefetch a specific PDF when lazy-loading.
- A Vite-based example app under `apps/example` with new dev/build scripts.

### Updated
- Modernized build/test toolchain (tsdown, Vitest, Biome) and package exports (ESM/CJS via `exports`).
- Upgraded pdf.js to v5 and aligned the renderer integration with the ESM build.

## Unreleased (compared to main)

### Breaking changes
- Requires Node.js 20+ and React 18 peer dependencies.
- `PdfMultiViewer` now lazy-loads PDFs by default; set `lazyLoad={false}` to preload all documents.
- The package now ships `dist/react-pdfjs-multi.css` and `dist/pdf.worker.min.mjs`; update your CSS import and pdf.js worker setup accordingly.
- Removed the custom-event polyfill; legacy browsers may need their own polyfill.

### Added
- `icons` prop for `PdfMultiViewer` and `PdfRenderer` to override control icons/texture via CSS variables.
- `workerSrc` prop for `PdfMultiViewer` to provide a custom pdf.js worker URL.
- `initialLoadIndex` to prefetch a specific PDF when lazy-loading.
- A Vite-based example app under `apps/example` with new dev/build scripts.

### Updated
- Modernized build/test toolchain (tsdown, Vitest, Biome) and package exports (ESM/CJS via `exports`).
- Upgraded pdf.js to v5 and aligned the renderer integration with the ESM build.
