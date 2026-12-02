import React from 'react';

export type MinimalIconKind =
  | 'edital'
  | 'alvo'
  | 'cerebro'
  | 'livro'
  | 'escudo'
  | 'coruja';

export const BRAND_ICON_SPECS: Array<{ kind: MinimalIconKind; label: string }> = [
  { kind: 'edital', label: 'edital' },
  { kind: 'alvo', label: 'alvo' },
  { kind: 'cerebro', label: 'cérebro' },
  { kind: 'livro', label: 'livro' },
  { kind: 'escudo', label: 'escudo' },
  { kind: 'coruja', label: 'coruja' },
];

interface MinimalBrandIconProps {
  kind: MinimalIconKind;
  size?: number;
  color?: string;
  accentColor?: string;
  strokeWidth?: number;
}

export const MinimalBrandIcon: React.FC<MinimalBrandIconProps> = ({
  kind,
  size = 96,
  color = '#F9FAFB',
  accentColor = '#38BDF8',
  strokeWidth = 1.7,
}) => {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (kind) {
    case 'edital':
      return (
        <svg {...shared}>
          <path d="M14 2.5H7.5A2 2 0 0 0 5.5 4.5v15a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7Z" />
          <path d="M14 2.5v4.5h4.5" stroke={accentColor} />
          <path d="M9 11.5h6" />
          <path d="M9 15h4" stroke={accentColor} />
          <path d="M9 18h2.5" />
        </svg>
      );
    case 'alvo':
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="8.75" />
          <circle cx="12" cy="12" r="5" stroke={accentColor} />
          <circle cx="12" cy="12" r="1.4" fill={accentColor} stroke="none" />
          <path d="M12 2.2v2.2M12 19.6v2.2M2.2 12h2.2M19.6 12h2.2" />
        </svg>
      );
    case 'cerebro':
      return (
        <svg {...shared}>
          <path d="M9.5 4.5a3 3 0 0 0-5.2 2.1 2.8 2.8 0 0 0-.8 4.9 3 3 0 0 0 1 5.1 2.8 2.8 0 0 0 5 1.4V4.5Z" />
          <path d="M14.5 4.5a3 3 0 0 1 5.2 2.1 2.8 2.8 0 0 1 .8 4.9 3 3 0 0 1-1 5.1 2.8 2.8 0 0 1-5 1.4V4.5Z" />
          <path d="M9.5 9.5h-2M9.5 14h-2.5M14.5 9.5h2M14.5 14h2.5" stroke={accentColor} />
        </svg>
      );
    case 'livro':
      return (
        <svg {...shared}>
          <path d="M12 6.2c-2-1.5-4.7-2-7.5-1.4A1.5 1.5 0 0 0 3.2 6.3v11.6a1.2 1.2 0 0 0 1.5 1.2c2.5-.5 5.2 0 7.3 1.4" />
          <path d="M12 6.2c2-1.5 4.7-2 7.5-1.4a1.5 1.5 0 0 1 1.3 1.5v11.6a1.2 1.2 0 0 1-1.5 1.2c-2.5-.5-5.2 0-7.3 1.4" />
          <path d="M12 6.2v14.3" stroke={accentColor} />
        </svg>
      );
    case 'escudo':
      return (
        <svg {...shared}>
          <path d="M12 3 4.5 6v5.8c0 4.6 3.2 8.4 7.5 9.7 4.3-1.3 7.5-5.1 7.5-9.7V6L12 3Z" />
          <path d="M12 8.2 14.2 12 12 15.8 9.8 12 12 8.2Z" stroke={accentColor} />
        </svg>
      );
    case 'coruja':
      return (
        <svg {...shared}>
          <path d="M6.5 6.2 4.5 4l3.5.7A7 7 0 0 1 12 4a7 7 0 0 1 4 .7L19.5 4l-2 2.2c.9 1.3 1.5 3 1.5 5 0 4.6-2.9 8.2-7 8.8-4.1-.6-7-4.2-7-8.8 0-2 .6-3.7 1.5-5Z" />
          <circle cx="9.2" cy="10.4" r="1.75" stroke={accentColor} />
          <circle cx="14.8" cy="10.4" r="1.75" stroke={accentColor} />
          <path d="m12 12-1.3 2.1L12 16.2l1.3-2.1L12 12Z" fill={accentColor} stroke="none" />
        </svg>
      );
  }
};
