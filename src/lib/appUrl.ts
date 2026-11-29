const PRODUCTION_FALLBACK_URL = 'https://argus-edu.vercel.app';

export function getPublicAppUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/+$/, '');
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(raw);

  if (raw && !(isProd && isLocalhost)) {
    return raw;
  }

  const vercelProd = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim();
  if (vercelProd && !/localhost|127\.0\.0\.1/i.test(vercelProd)) {
    return vercelProd.startsWith('http') ? vercelProd : `https://${vercelProd}`;
  }

  return PRODUCTION_FALLBACK_URL;
}
