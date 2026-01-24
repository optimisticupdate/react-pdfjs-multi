import type { CSSProperties } from 'react';
import type { IconConfig } from '@/types/iconConfig';

const iconVarMap = {
  zoomIn: '--pdfjs-multi-control-icon-zoom-in',
  zoomOut: '--pdfjs-multi-control-icon-zoom-out',
  rotateLeft: '--pdfjs-multi-control-icon-rotate-left',
  rotateRight: '--pdfjs-multi-control-icon-rotate-right',
  download: '--pdfjs-multi-control-icon-download',
  selectArrow: '--pdfjs-multi-select-icon',
  toggleList: '--pdfjs-multi-control-icon-toggle-list',
  texture: '--pdfjs-multi-texture',
} as const;

const toCssValue = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed === 'none') return 'none';
  if (/^[a-z-]+\(/i.test(trimmed)) return trimmed;
  return `url("${trimmed.replaceAll('"', '\\"')}")`;
};

export const buildIconStyles = (
  icons?: IconConfig,
): CSSProperties | undefined => {
  if (!icons) return undefined;

  const style: Record<string, string> = {};

  for (const [key, cssVar] of Object.entries(iconVarMap)) {
    const iconValue = icons[key as keyof IconConfig];
    if (!iconValue) continue;

    const cssValue = toCssValue(iconValue);
    if (!cssValue) continue;

    style[cssVar] = cssValue;
  }

  return Object.keys(style).length ? (style as CSSProperties) : undefined;
};
