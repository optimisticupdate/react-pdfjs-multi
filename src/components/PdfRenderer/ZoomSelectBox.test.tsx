import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import ZoomSelectBox from '@/components/PdfRenderer/ZoomSelectBox';

describe('ZoomSelectBox', () => {
  it('calls setScale when the selection changes', () => {
    const setScale = vi.fn();

    render(<ZoomSelectBox autoZoom scale={100} setScale={setScale} />);

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: '150' },
    });

    expect(setScale).toHaveBeenCalledWith(150);
  });

  it('omits the automatic zoom option when autoZoom is false', () => {
    render(<ZoomSelectBox autoZoom={false} scale={100} setScale={vi.fn()} />);

    expect(screen.queryByText('Automatic zoom')).not.toBeInTheDocument();
  });
});
