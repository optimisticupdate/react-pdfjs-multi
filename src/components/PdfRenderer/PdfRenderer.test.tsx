import { render, waitFor } from '@testing-library/react';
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
});
