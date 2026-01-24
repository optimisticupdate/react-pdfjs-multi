import { render, waitFor } from '@testing-library/react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { createRef } from 'react';
import { vi } from 'vitest';
import PdfRenderer from './PdfRenderer';

vi.mock('./pdfjsLib', () => ({
  PdfjsLib: {},
}));

describe('PdfRenderer', () => {
  it('creates a viewer and sets the document', async () => {
    const pdfDoc = {
      getData: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
    } as unknown as PDFDocumentProxy;
    const ref = createRef<PdfRenderer>();

    const { container } = render(
      <PdfRenderer ref={ref} pdfDoc={pdfDoc} controls={false} />,
    );

    expect(container.querySelector('.renderer-controls')).toBeNull();

    await waitFor(() => {
      expect(ref.current?.pdfViewer).not.toBeNull();
    });

    expect((ref.current?.pdfViewer as any).setDocument).toHaveBeenCalledWith(
      pdfDoc,
    );
  });
});
