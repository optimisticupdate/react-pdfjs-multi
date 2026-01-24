import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

if (!globalThis.requestAnimationFrame) {
  globalThis.requestAnimationFrame = (callback: FrameRequestCallback) =>
    setTimeout(callback, 0);
}

class FakePDFViewer {
  _pages = [{ viewport: { width: 1000 }, scale: 1 }];
  pagesRotation = 0;
  currentScaleValue = 1;
  firstPagePromise = Promise.resolve();
  container: HTMLElement;
  eventBus: unknown;
  document: unknown;
  setDocument: ReturnType<typeof vi.fn>;

  constructor({
    container,
    eventBus,
  }: { container: HTMLElement; eventBus: unknown }) {
    this.container = container;
    this.eventBus = eventBus;
    this.setDocument = vi.fn((doc: unknown) => {
      this.document = doc;
    });
  }
}

class FakeDownloadManager {
  download = vi.fn();
  downloadUrl = vi.fn();
}

class FakeEventBus {}

(globalThis as { __pdfjsViewer?: unknown }).__pdfjsViewer = {
  PDFViewer: FakePDFViewer,
  DownloadManager: FakeDownloadManager,
  EventBus: FakeEventBus,
};
