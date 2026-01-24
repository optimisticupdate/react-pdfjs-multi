import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { vi } from 'vitest';
import PdfMultiViewer from '@/components/PdfMultiViewer/PdfMultiViewer';

const getDocumentMock = vi.hoisted(() => vi.fn());

vi.mock('@/lib/pdfjsLib', () => ({
  PdfjsLib: {
    getDocument: getDocumentMock,
    GlobalWorkerOptions: { workerSrc: '' },
  },
}));

vi.mock('@/components/PdfRenderer/PdfRenderer', () => ({
  default: ({ activeIndex }: { activeIndex: string }) => (
    <div data-testid="pdf-renderer" data-active={activeIndex} />
  ),
}));

describe('PdfMultiViewer', () => {
  beforeEach(() => {
    getDocumentMock.mockReset();
  });

  it('renders list items and loads pdf documents', async () => {
    const pdfDoc = { numPages: 3 } as unknown as PDFDocumentProxy;

    getDocumentMock.mockReturnValue({
      promise: Promise.resolve(pdfDoc),
    });

    render(
      <PdfMultiViewer
        pdfs={['/first.pdf', { title: 'Report', source: '/second.pdf' }]}
        lazyLoad={false}
      />,
    );

    expect(screen.getByText('/first.pdf')).toBeInTheDocument();
    expect(screen.getByText('Report')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText('Pages: 3')).toHaveLength(2);
    });

    expect(screen.getByTestId('pdf-renderer')).toBeInTheDocument();
  });

  it('lazy loads documents when selected', async () => {
    const pdfDoc = { numPages: 2 } as unknown as PDFDocumentProxy;

    getDocumentMock.mockReturnValue({
      promise: Promise.resolve(pdfDoc),
    });

    render(<PdfMultiViewer pdfs={['/first.pdf', '/second.pdf']} />);

    await waitFor(() => {
      expect(screen.getByText('Pages: 2')).toBeInTheDocument();
    });

    expect(screen.queryAllByText('Pages: 2')).toHaveLength(1);

    fireEvent.click(screen.getByText('/second.pdf'));

    await waitFor(() => {
      expect(screen.queryAllByText('Pages: 2')).toHaveLength(2);
    });
  });

  it('preloads the initialLoadIndex document', async () => {
    const pdfDoc = { numPages: 4 } as unknown as PDFDocumentProxy;

    getDocumentMock.mockReturnValue({
      promise: Promise.resolve(pdfDoc),
    });

    render(
      <PdfMultiViewer
        pdfs={['/first.pdf', '/second.pdf']}
        startIndex="1"
        initialLoadIndex="0"
      />,
    );

    await waitFor(() => {
      expect(getDocumentMock).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/first.pdf' }),
      );
      expect(getDocumentMock).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/second.pdf' }),
      );
    });
  });

  it('toggles the list visibility', async () => {
    getDocumentMock.mockReturnValue({
      promise: Promise.resolve({ numPages: 1 } as unknown as PDFDocumentProxy),
    });

    const { container } = render(<PdfMultiViewer pdfs={['/first.pdf']} />);

    const list = container.querySelector('.pdf-viewer-list');
    expect(list).toBeInTheDocument();
    expect(list).not.toHaveClass('hidden');

    await waitFor(() => {
      expect(screen.getByText('Pages: 1')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText('Toggle list'));

    expect(list).toHaveClass('hidden');
  });
});
