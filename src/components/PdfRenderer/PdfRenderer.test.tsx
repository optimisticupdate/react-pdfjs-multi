import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { createRef } from 'react';
import { vi } from 'vitest';
import PdfRenderer, {
  type PdfRendererHandle,
} from '@/components/PdfRenderer/PdfRenderer';

vi.mock('@/lib/pdfjsLib', () => ({
  PdfjsLib: {},
}));

describe('PdfRenderer', () => {
  afterEach(() => {
    delete (
      globalThis as {
        __pdfjsViewer?: typeof import('pdfjs-dist/web/pdf_viewer.mjs');
      }
    ).__pdfjsViewer;
  });

  it('creates a viewer and sets the document', async () => {
    const pdfDoc = {
      getData: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
    } as unknown as PDFDocumentProxy;
    const ref = createRef<PdfRendererHandle>();

    const { container } = render(
      <PdfRenderer ref={ref} pdfDoc={pdfDoc} controls={false} />,
    );

    expect(container.querySelector('.renderer-controls')).toBeNull();

    await waitFor(() => {
      expect(ref.current?.pdfViewer).not.toBeNull();
    });

    const pdfViewer = ref.current?.pdfViewer as
      | { setDocument: ReturnType<typeof vi.fn> }
      | undefined;
    expect(pdfViewer?.setDocument).toHaveBeenCalledWith(pdfDoc);
  });

  it('downloads when no URL is available', async () => {
    const downloadSpy = vi.fn();
    const downloadUrlSpy = vi.fn();

    class EventBus {}

    class DownloadManager {
      download(data: unknown, url: string, filename: string) {
        downloadSpy(data, url, filename);
      }

      downloadUrl(downloadUrl: string, downloadFilename: string) {
        downloadUrlSpy(downloadUrl, downloadFilename);
      }
    }

    class PDFViewer {
      pagesRotation = 0;
      currentScaleValue = '1';
      firstPagePromise = Promise.resolve();
      setDocument = vi.fn();
    }

    (
      globalThis as {
        __pdfjsViewer?: typeof import('pdfjs-dist/web/pdf_viewer.mjs');
      }
    ).__pdfjsViewer = {
      PDFViewer,
      DownloadManager,
      EventBus,
    } as unknown as typeof import('pdfjs-dist/web/pdf_viewer.mjs');

    const pdfDoc = {
      getData: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
      getMetadata: vi.fn().mockResolvedValue({
        info: {},
        metadata: null,
      }),
    } as unknown as PDFDocumentProxy;

    const ref = createRef<PdfRendererHandle>();

    render(
      <PdfRenderer ref={ref} pdfDoc={pdfDoc} autoZoom={false} downloadBtn />,
    );

    await waitFor(() => {
      expect(ref.current?.pdfViewer).not.toBeNull();
    });

    fireEvent.click(screen.getByLabelText('Download'));

    await waitFor(() => {
      expect(downloadSpy).toHaveBeenCalledTimes(1);
    });

    expect(downloadUrlSpy).not.toHaveBeenCalled();
    expect(downloadSpy.mock.calls[0]?.[2]).toBe('document.pdf');
  });

  it('uses the content-disposition filename when available', async () => {
    const downloadSpy = vi.fn();

    class EventBus {}

    class DownloadManager {
      download(data: unknown, url: string, filename: string) {
        downloadSpy(data, url, filename);
      }
    }

    class PDFViewer {
      pagesRotation = 0;
      currentScaleValue = '1';
      firstPagePromise = Promise.resolve();
      setDocument = vi.fn();
    }

    (
      globalThis as {
        __pdfjsViewer?: typeof import('pdfjs-dist/web/pdf_viewer.mjs');
      }
    ).__pdfjsViewer = {
      PDFViewer,
      DownloadManager,
      EventBus,
    } as unknown as typeof import('pdfjs-dist/web/pdf_viewer.mjs');

    const pdfDoc = {
      getData: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
      getMetadata: vi.fn().mockResolvedValue({
        info: {},
        metadata: null,
        contentDispositionFilename: 'original-name.pdf',
      }),
    } as unknown as PDFDocumentProxy;

    const ref = createRef<PdfRendererHandle>();

    render(<PdfRenderer ref={ref} pdfDoc={pdfDoc} autoZoom={false} />);

    await waitFor(() => {
      expect(ref.current?.pdfViewer).not.toBeNull();
    });

    fireEvent.click(screen.getByLabelText('Download'));

    await waitFor(() => {
      expect(downloadSpy).toHaveBeenCalledTimes(1);
    });

    expect(downloadSpy.mock.calls[0]?.[2]).toBe('original-name.pdf');
  });
});
