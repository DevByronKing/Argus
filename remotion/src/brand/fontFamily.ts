import { loadFont as loadPlusJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';

const plusJakarta = loadPlusJakarta('normal', {
  weights: ['400', '500', '700', '800'],
  subsets: ['latin'],
  ignoreTooManyRequestsWarning: true,
});

const jetBrainsMono = loadJetBrainsMono('normal', {
  weights: ['500', '700'],
  subsets: ['latin'],
  ignoreTooManyRequestsWarning: true,
});

export const FONT_SANS = `${plusJakarta.fontFamily}, 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif`;
export const FONT_MONO = `${jetBrainsMono.fontFamily}, 'JetBrains Mono', monospace`;
