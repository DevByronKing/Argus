import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import '../styles/globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { TrackingScripts } from '@/components/TrackingScripts';
import { getPublicAppUrl } from '@/lib/appUrl';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-plus-jakarta',
});

const APP_BASE_URL = getPublicAppUrl();

export const metadata: Metadata = {
  metadataBase: new URL(APP_BASE_URL),
  applicationName: 'Argus',
  title: {
    default: 'Argus — Preparação Inteligente para Concursos Públicos e OAB',
    template: '%s | Argus',
  },
  description: 'Organize seu edital por ordem de importância, resolva questões comentadas das 8 maiores bancas, entenda cada pegadinha na hora e revise automaticamente antes de esquecer.',
  keywords: ['Argus', 'concursos públicos', 'Exame de Ordem', 'OAB', 'primeira fase OAB', 'peças práticas OAB', 'edital verticalizado', 'questões comentadas concursos', 'simulador de questões', 'caderno de erros', 'Cebraspe', 'FGV', 'Vunesp', 'FCC'],
  authors: [{ name: 'Argus Team', url: APP_BASE_URL }],
  manifest: '/manifest.webmanifest',
  verification: {
    google: 'uW-woPuYHE0OGXRGLjvuNAOnDTHKDPCxwWDsY3UPqZc',
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=argus_logo10', sizes: 'any' },
      { url: '/favicon-32x32.png?v=argus_logo10', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png?v=argus_logo10', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.svg?v=argus_logo10', type: 'image/svg+xml' },
      { url: '/app-icon.png?v=argus_logo10', sizes: '192x192', type: 'image/png' },
      { url: '/logo-512.png?v=argus_logo10', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png?v=argus_logo10', sizes: '180x180', type: 'image/png' },
      { url: '/app-icon.png?v=argus_logo10', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico?v=argus_logo10',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: APP_BASE_URL,
    siteName: 'Argus',
    title: 'Argus — Pare de errar na prova matérias que você já estudou',
    description: 'Edital organizado por peso, 2.400+ questões comentadas das 8 maiores bancas, caderno de erros e revisão automática para Concursos e OAB.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Argus — Preparação Inteligente para Concursos e OAB',
    description: 'Treine nas questões e artigos mais cobrados pela sua banca examinadora.',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Argus',
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'application-name': 'Argus',
  },
};

const jsonLdSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${APP_BASE_URL}#website`,
      name: 'Argus',
      alternateName: ['Argus Concursos', 'Argus Inteligência Cognitiva', 'Argus Copiloto Cognitivo'],
      url: APP_BASE_URL,
      description: 'Copiloto Cognitivo de Alta Performance para Concursos Públicos, OAB e Carreiras Jurídicas.',
      publisher: {
        '@type': 'Organization',
        name: 'Argus',
        logo: {
          '@type': 'ImageObject',
          url: `${APP_BASE_URL}/logo-512.png`,
          width: 512,
          height: 512,
        },
      },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Argus',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      url: APP_BASE_URL,
      description: 'Copiloto Cognitivo de Alta Performance para Concursos Públicos, OAB e Carreiras Jurídicas com a Inteligência do Argus.',
      offers: {
        '@type': 'Offer',
        price: '97.00',
        priceCurrency: 'BRL',
        availability: 'https://schema.org/InStock',
      },
    },
  ],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#080C14' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" data-theme="light" className={plusJakartaSans.variable} suppressHydrationWarning>
      <head>
        <meta name="google-site-verification" content="uW-woPuYHE0OGXRGLjvuNAOnDTHKDPCxwWDsY3UPqZc" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=argus2026_v4" />
        <link rel="icon" type="image/png" sizes="192x192" href="/app-icon.png?v=argus2026_v4" />
        <link rel="icon" type="image/png" sizes="512x512" href="/logo-512.png?v=argus2026_v4" />
        <link rel="shortcut icon" href="/favicon.svg?v=argus2026_v4" />
        <link rel="apple-touch-icon" href="/logo-512.png?v=argus2026_v4" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var savedTheme = localStorage.getItem('argus_theme') || localStorage.getItem('learning_ai_theme') || 'light';
                  document.documentElement.classList.remove('light', 'dark');
                  document.documentElement.classList.add(savedTheme);
                  document.documentElement.setAttribute('data-theme', savedTheme);
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-blue-500/20 selection:text-blue-800 dark:selection:bg-blue-500/30 dark:selection:text-blue-200 font-sans" suppressHydrationWarning>
        <TrackingScripts />
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
