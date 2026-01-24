import { useContext } from 'react';
import '@/lib/resizeAutoZoomEvent';
import '@/components/PdfRenderer/ZoomSelectBox.css';
import { I18nContext, type I18nDataRenderer } from '@/contexts';

type Props = {
  autoZoom?: boolean;
  scale: number;
  setScale: (scale: number) => void;
};

const createSelectOptions = ({ originalSize, zoom }: I18nDataRenderer) => [
  {
    id: 'automated',
    text: `${zoom}`,
  },
  {
    id: '50-percent',
    text: '50%',
    value: 50,
  },
  {
    id: '75-percent',
    text: '75%',
    value: 75,
  },
  {
    id: 'original',
    text: `${originalSize} (100%)`,
    value: 100,
  },
  {
    id: '125-percent',
    text: '125%',
    value: 125,
  },
  {
    id: '150-percent',
    text: '150%',
    value: 150,
  },
  {
    id: '200-percent',
    text: '200%',
    value: 200,
  },
  {
    id: '300-percent',
    text: '300%',
    value: 300,
  },
  {
    id: '400-percent',
    text: '400%',
    value: 400,
  },
  {
    id: 'calculated',
  },
];

const showCalculatedScale = (scale: number, i18nData: I18nDataRenderer) => {
  return createSelectOptions(i18nData).filter(
    (option) => option.value === scale,
  ).length === 0 && scale % 10 === 0
    ? scale
    : 0;
};

const ZoomSelectBox = ({ autoZoom, scale, setScale }: Props) => {
  const i18nData = useContext(I18nContext);

  return (
    <div className="dropdown-toolbar-container">
      <span className="dropdown-toolbar">
        <select
          value={scale}
          onChange={(e) => {
            setScale(parseInt(e.target.value, 10));
          }}
        >
          {createSelectOptions(i18nData).map(({ id, text, value }) => {
            switch (id) {
              case 'calculated':
                return (
                  <option
                    key={`${id}-${scale}`}
                    value={showCalculatedScale(scale, i18nData)}
                    hidden={true}
                    disabled={true}
                  >
                    {`${scale}%`}
                  </option>
                );
              case 'automated':
                return (
                  autoZoom && (
                    <option key={`${id}-${scale}`} value={-1}>
                      {text}
                    </option>
                  )
                );
              default:
                return (
                  <option key={id} value={value}>
                    {text}
                  </option>
                );
            }
          })}
        </select>
      </span>
    </div>
  );
};

export default ZoomSelectBox;
