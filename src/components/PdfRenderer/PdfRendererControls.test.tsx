import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import PdfRendererControls from '@/components/PdfRenderer/PdfRendererControls';

describe('PdfRendererControls', () => {
  it('invokes callbacks when buttons are clicked', () => {
    const onDownload = vi.fn();
    const onZoomIn = vi.fn();
    const onZoomOut = vi.fn();
    const onRotateRight = vi.fn();
    const onRotateLeft = vi.fn();
    const setScale = vi.fn();

    render(
      <PdfRendererControls
        autoZoom
        downloadBtn
        onDownload={onDownload}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
        onRotateRight={onRotateRight}
        onRotateLeft={onRotateLeft}
        scale={100}
        setScale={setScale}
      />,
    );

    fireEvent.click(screen.getByLabelText('Scale down'));
    fireEvent.click(screen.getByLabelText('Scale up'));
    fireEvent.click(screen.getByLabelText('Rotate left'));
    fireEvent.click(screen.getByLabelText('Rotate right'));
    fireEvent.click(screen.getByLabelText('Download'));

    expect(onZoomOut).toHaveBeenCalledTimes(1);
    expect(onZoomIn).toHaveBeenCalledTimes(1);
    expect(onRotateLeft).toHaveBeenCalledTimes(1);
    expect(onRotateRight).toHaveBeenCalledTimes(1);
    expect(onDownload).toHaveBeenCalledTimes(1);
  });

  it('hides the download button when disabled', () => {
    render(
      <PdfRendererControls
        autoZoom
        downloadBtn={false}
        onDownload={vi.fn()}
        onZoomIn={vi.fn()}
        onZoomOut={vi.fn()}
        onRotateRight={vi.fn()}
        onRotateLeft={vi.fn()}
        scale={100}
        setScale={vi.fn()}
      />,
    );

    expect(screen.queryByLabelText('Download')).not.toBeInTheDocument();
  });
});
