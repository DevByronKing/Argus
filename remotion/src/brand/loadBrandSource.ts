import '../../../src/styles/tokens.css';
import tokensCssRaw from '../../../src/styles/tokens.css?raw';
import brandLogoRaw from '../../../src/components/BrandLogo.tsx?raw';
import manifestoMdRaw from '../../../docs/BRAND_AND_VOICE_MANIFESTO.md?raw';
import { BrandLogo } from '../../../src/components/BrandLogo';

export { BrandLogo };

function extractBlock(css: string, selectorRegex: RegExp): string {
  const match = css.match(selectorRegex);
  return match ? match[0] : '';
}

function readCssVar(block: string, varName: string, fallback: string): string {
  const escaped = varName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = block.match(new RegExp(`${escaped}\\s*:\\s*([^;]+);`));
  return match ? match[1].trim() : fallback;
}

const lightBlock = extractBlock(
  tokensCssRaw,
  /:root,\s*\n?\[data-theme="light"\],\s*\n?html\.light\s*\{[\s\S]*?\n\}/
);
const darkBlock = extractBlock(
  tokensCssRaw,
  /\[data-theme="dark"\],\s*\n?html\.dark\s*\{[\s\S]*?\n\}/
);
const sharedRootBlock = extractBlock(
  tokensCssRaw,
  /\/\*\s*={5,}[\s\S]*?CONSTANTES GEOMÉTRICAS[\s\S]*?:root\s*\{[\s\S]*?\n\}/
);

export const ARGUS_TOKENS = {
  light: {
    brandPrimary: readCssVar(lightBlock, '--brand-primary', '#4338CA'),
    brandPrimaryHover: readCssVar(lightBlock, '--brand-primary-hover', '#3730A3'),
    brandAccent: readCssVar(lightBlock, '--brand-accent', '#047857'),
    surfaceBg: readCssVar(lightBlock, '--surface-bg', '#F8FAFC'),
    surfaceCard: readCssVar(lightBlock, '--surface-card', '#FFFFFF'),
    surfaceElevated: readCssVar(lightBlock, '--surface-elevated', '#F1F5F9'),
    borderSubtle: readCssVar(lightBlock, '--border-subtle', '#E2E8F0'),
    textPrimary: readCssVar(lightBlock, '--text-primary', '#0F172A'),
    textMuted: readCssVar(lightBlock, '--text-muted', '#475569'),
  },
  dark: {
    brandPrimary: readCssVar(darkBlock, '--brand-primary', '#818CF8'),
    brandPrimaryHover: readCssVar(darkBlock, '--brand-primary-hover', '#A5B4FC'),
    brandAccent: readCssVar(darkBlock, '--brand-accent', '#34D399'),
    surfaceBg: readCssVar(darkBlock, '--surface-bg', '#090D16'),
    surfaceCard: readCssVar(darkBlock, '--surface-card', '#111827'),
    surfaceElevated: readCssVar(darkBlock, '--surface-elevated', '#1E293B'),
    borderSubtle: readCssVar(darkBlock, '--border-subtle', '#1F2937'),
    textPrimary: readCssVar(darkBlock, '--text-primary', '#F9FAFB'),
    textSecondary: readCssVar(darkBlock, '--text-secondary', '#E2E8F0'),
    textMuted: readCssVar(darkBlock, '--text-muted', '#94A3B8'),
    textOnBrand: readCssVar(darkBlock, '--text-on-brand', '#090D16'),
  },
  typography: {
    fontFamilyRaw: readCssVar(
      sharedRootBlock,
      '--font-family-sans',
      "'Plus Jakarta Sans', -apple-system, sans-serif"
    ),
    weightRegular: Number(readCssVar(sharedRootBlock, '--font-weight-regular', '400')),
    weightMedium: Number(readCssVar(sharedRootBlock, '--font-weight-medium', '500')),
    weightBold: Number(readCssVar(sharedRootBlock, '--font-weight-bold', '700')),
    weightBlack: Number(readCssVar(sharedRootBlock, '--font-weight-black', '800')),
    trackingTight: readCssVar(sharedRootBlock, '--letter-spacing-tight', '-0.02em'),
  },
} as const;

function parseBrandLogoSvg() {
  const pathMatches = Array.from(brandLogoRaw.matchAll(/d="([^"]+)"/g)).map((m) => m[1]);
  const fillMatches = Array.from(brandLogoRaw.matchAll(/fill="(#[0-9A-Fa-f]{6})"/g)).map(
    (m) => m[1]
  );
  const strokeMatch = brandLogoRaw.match(/stroke="(#[0-9A-Fa-f]{6})"/);
  const rxMatch = brandLogoRaw.match(/rx="(\d+)"/);

  return {
    squircleFill: fillMatches[0] || '#080C14',
    squircleStroke: strokeMatch?.[1] || '#334155',
    squircleRx: Number(rxMatch?.[1] || '24'),
    wingPath:
      pathMatches[0] ||
      'M50 18 L83 76 L56.2 63.2 L59.8 56.5 L61.5 59.5 L69 63.5 L50 31 L31 63.5 L38.5 59.5 L40.2 56.5 L43.8 63.2 L17 76 Z',
    wingFill: fillMatches[1] || '#FFFFFF',
    diamondPath: pathMatches[1] || 'M50 38.5 L58 53 L50 67.5 L42 53 Z',
    diamondFill: fillMatches[2] || '#38BDF8',
  };
}

export const BRAND_LOGO_VECTOR = parseBrandLogoSvg();

function extractManifestoQuote(md: string): string {
  const match = md.match(/> \*\*Posicionamento Central:\*\*\s*\n>\s*"([^"]+)"/);
  return (
    match?.[1] || 'O algoritmo que descobre o que você vai errar antes do dia da prova.'
  );
}

export const BRAND_MANIFESTO = {
  positioningQuote: extractManifestoQuote(manifestoMdRaw),
  typographyPhraseTop: 'estudar sem ruído',
  typographyPhraseBottom: 'o edital decide o foco',
  closingSignature: 'Argus — A aprovação se reconhece pela clareza',
  instagramHandle: '@argus',
} as const;

export interface PaletteBandToken {
  id: string;
  label: string;
  hex: string;
  secondaryHex: string;
  tokenName: string;
  descriptor: string;
  textColor: string;
}

export const MANIFESTO_PALETTE_BANDS: PaletteBandToken[] = [
  {
    id: 'vigilia',
    label: 'a vigília',
    hex: ARGUS_TOKENS.dark.surfaceBg,
    secondaryHex: BRAND_LOGO_VECTOR.squircleFill,
    tokenName: '--surface-bg (dark)',
    descriptor: 'Obsidian Deep Focus',
    textColor: ARGUS_TOKENS.dark.textPrimary,
  },
  {
    id: 'edital',
    label: 'o edital',
    hex: ARGUS_TOKENS.light.brandPrimary,
    secondaryHex: ARGUS_TOKENS.dark.surfaceCard,
    tokenName: '--brand-primary (light)',
    descriptor: 'Índigo Autoridade',
    textColor: '#FFFFFF',
  },
  {
    id: 'precisao',
    label: 'a precisão',
    hex: ARGUS_TOKENS.dark.brandPrimary,
    secondaryHex: BRAND_LOGO_VECTOR.diamondFill,
    tokenName: '--brand-primary (dark)',
    descriptor: 'Índigo Luminoso & Ciano',
    textColor: ARGUS_TOKENS.dark.textOnBrand,
  },
  {
    id: 'aprovacao',
    label: 'a aprovação',
    hex: ARGUS_TOKENS.light.brandAccent,
    secondaryHex: ARGUS_TOKENS.dark.brandAccent,
    tokenName: '--brand-accent',
    descriptor: 'Esmeralda Pedagógico',
    textColor: '#FFFFFF',
  },
];
