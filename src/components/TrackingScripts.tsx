'use client';

import React, { useEffect, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

declare global {
  interface Window {
    fbq?: any;
    _fbq?: any;
    gtag?: any;
    dataLayer?: any[];
  }
}

interface ConsentState {
  analytics: boolean;
  marketing: boolean;
}

const META_PIXEL_ID_REGEX = /^\d{5,25}$/;
const GA_ID_REGEX = /^(G|AW|GT)-[A-Z0-9]+$/i;
const GTM_ID_REGEX = /^GTM-[A-Z0-9]+$/i;
const POSTHOG_KEY_REGEX = /^phc_[A-Za-z0-9_-]{8,140}$/;

function sanitizePostHogHost(rawHost?: string): string {
  const fallback = 'https://us.i.posthog.com';
  if (!rawHost) return fallback;
  try {
    const parsed = new URL(rawHost.trim());
    if (parsed.protocol !== 'https:') return fallback;
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return fallback;
  }
}

function getPostHogAssetsHost(apiHost: string): string {
  if (apiHost.includes('eu.i.posthog.com')) {
    return 'https://eu-assets.i.posthog.com';
  }
  return 'https://us-assets.i.posthog.com';
}

function readStoredConsent(): ConsentState {
  if (typeof window === 'undefined') {
    return { analytics: true, marketing: true };
  }
  try {
    const raw = localStorage.getItem('argus_cookie_consent');
    if (!raw) return { analytics: true, marketing: true };
    const parsed = JSON.parse(raw);
    return {
      analytics: parsed?.analytics !== false,
      marketing: parsed?.marketing !== false,
    };
  } catch {
    return { analytics: true, marketing: true };
  }
}

export const TrackingScripts: React.FC = () => {
  const pathname = usePathname();
  const [consent, setConsent] = useState<ConsentState>({ analytics: true, marketing: true });

  const rawMetaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim();
  const rawPosthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();

  const metaPixelId = rawMetaPixelId && META_PIXEL_ID_REGEX.test(rawMetaPixelId) ? rawMetaPixelId : undefined;
  const gaMeasurementId = rawGaId && GA_ID_REGEX.test(rawGaId) ? rawGaId : undefined;
  const gtmId = rawGtmId && GTM_ID_REGEX.test(rawGtmId) ? rawGtmId : undefined;
  const posthogKey = rawPosthogKey && POSTHOG_KEY_REGEX.test(rawPosthogKey) ? rawPosthogKey : undefined;
  const posthogHost = sanitizePostHogHost(process.env.NEXT_PUBLIC_POSTHOG_HOST);
  const posthogAssetsHost = getPostHogAssetsHost(posthogHost);

  useEffect(() => {
    setConsent(readStoredConsent());
    const handleConsentUpdate = () => setConsent(readStoredConsent());
    window.addEventListener('argus-consent-updated', handleConsentUpdate);
    return () => window.removeEventListener('argus-consent-updated', handleConsentUpdate);
  }, []);

  // Disparo automático de PageView a cada navegação de página com salvaguardas estritas de privacidade (LGPD)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Bloqueio preventivo e absoluto de gravação de sessões / keystroke logging (LGPD Art. 6º, III e Art. 14)
      (window as any).__disableSessionReplay = true;
      (window as any).__disableKeystrokeLogging = true;
      (window as any).clarity = function () {
        /* Bloqueado preventivamente por conformidade LGPD */
      };
      (window as any).hj = function () {
        /* Bloqueado preventivamente por conformidade LGPD */
      };

      const search = window.location.search || '';
      const fullPath = pathname + search;

      // Suporte a código de evento de teste do Meta Events Manager (?test_event_code=TESTxxxxx)
      try {
        const urlParams = new URLSearchParams(search);
        const testCode = urlParams.get('test_event_code');
        if (testCode && window.fbq && consent.marketing) {
          window.fbq('set', 'testEventCode', testCode);
        }
      } catch {}

      // 1. Meta Pixel PageView
      if (consent.marketing && metaPixelId && window.fbq) {
        window.fbq('track', 'PageView');
      }

      // 2. Google Analytics 4 PageView com IP Anonimizado e Proteção de Dados
      if (consent.analytics && window.gtag && gaMeasurementId) {
        window.gtag('config', gaMeasurementId, {
          page_path: fullPath,
          anonymize_ip: true,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
          restricted_data_processing: true,
        });
      }

      // 3. Google Tag Manager dataLayer page_view
      if (consent.analytics && gtmId) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'argus_page_view',
          page_path: fullPath,
        });
      }

      // 4. PostHog PageView (sem session replay / sem autocapture invasivo)
      if (consent.analytics && posthogKey && window.posthog?.capture) {
        window.posthog.capture('$pageview', {
          $current_url: window.location.href,
          page_path: fullPath,
        });
      }
    }
  }, [pathname, gaMeasurementId, metaPixelId, gtmId, posthogKey, consent.analytics, consent.marketing]);

  const shouldLoadMeta = Boolean(metaPixelId && consent.marketing);
  const shouldLoadGa = Boolean(gaMeasurementId && consent.analytics);
  const shouldLoadGtm = Boolean(gtmId && consent.analytics);
  const shouldLoadPosthog = Boolean(posthogKey && consent.analytics);

  if (!shouldLoadMeta && !shouldLoadGa && !shouldLoadGtm && !shouldLoadPosthog) {
    return null;
  }

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. META PIXEL (FACEBOOK / INSTAGRAM ADS)                                  */}
      {/* ========================================================================= */}
      {shouldLoadMeta && metaPixelId && (
        <>
          <Script
            id="meta-pixel-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('dataProcessingOptions', ['LDU'], 0, 0);
                fbq('init', '${metaPixelId}');
                fbq('track', 'PageView');
              `,
            }}
          />
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}

      {/* ========================================================================= */}
      {/* 2. GOOGLE TAG MANAGER (GTM)                                               */}
      {/* ========================================================================= */}
      {shouldLoadGtm && gtmId && (
        <>
          <Script
            id="google-tag-manager-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${gtmId}');
              `,
            }}
          />
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
              title="Google Tag Manager"
            />
          </noscript>
        </>
      )}

      {/* ========================================================================= */}
      {/* 3. GOOGLE ANALYTICS 4 / GOOGLE ADS TAG                                    */}
      {/* ========================================================================= */}
      {shouldLoadGa && gaMeasurementId && (
        <>
          <Script
            id="google-analytics-loader"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
          />
          <Script
            id="google-analytics-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaMeasurementId}', {
                  page_path: window.location.pathname,
                  anonymize_ip: true,
                  allow_google_signals: false,
                  allow_ad_personalization_signals: false,
                  restricted_data_processing: true,
                });
              `,
            }}
          />
        </>
      )}

      {/* ========================================================================= */}
      {/* 4. POSTHOG PRODUCT ANALYTICS (LGPD-COMPLIANT, SEM SESSION REPLAY)         */}
      {/* ========================================================================= */}
      {shouldLoadPosthog && posthogKey && (
        <Script
          id="posthog-analytics-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src="${posthogAssetsHost}/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify alias reset opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
              window.posthog.init('${posthogKey}', {
                api_host: '${posthogHost}',
                person_profiles: 'identified_only',
                capture_pageview: false,
                autocapture: false,
                disable_session_recording: true,
                mask_all_text: true,
                respect_dnt: true
              });
            `,
          }}
        />
      )}
    </>
  );
};

/**
 * Funções utilitárias para disparos de conversão em tempo real (Meta Pixel, GA4, GTM e PostHog)
 */
export const trackConversion = {
  /**
   * Captura de Lead (Ex: Quando o usuário informa email para verticalizar edital)
   */
  lead: (data?: { email?: string; edital?: string }) => {
    if (typeof window !== 'undefined') {
      if (window.fbq) {
        window.fbq('track', 'Lead', {
          content_name: data?.edital || 'Edital Verticalizado',
          currency: 'BRL',
          value: 0.0,
        });
      }
      if (window.gtag) {
        window.gtag('event', 'generate_lead', {
          event_category: 'Lead Magnet',
          event_label: data?.edital || 'Edital',
        });
      }
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: 'generate_lead',
          edital: data?.edital || 'Edital Verticalizado',
        });
      }
      if (window.posthog?.capture) {
        window.posthog.capture('generate_lead', {
          edital: data?.edital || 'Edital Verticalizado',
        });
      }
    }
  },

  /**
   * Início do Checkout (Quando o usuário abre o modal de compra ou seleciona plano)
   */
  initiateCheckout: (planId: string, amount: number) => {
    if (typeof window !== 'undefined') {
      if (window.fbq) {
        window.fbq('track', 'InitiateCheckout', {
          content_name: `Plano ${planId.toUpperCase()}`,
          value: amount,
          currency: 'BRL',
        });
      }
      if (window.gtag) {
        window.gtag('event', 'begin_checkout', {
          value: amount,
          currency: 'BRL',
          items: [{ item_name: `Plano ${planId}`, price: amount }],
        });
      }
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: 'begin_checkout',
          plan_id: planId,
          value: amount,
          currency: 'BRL',
        });
      }
      if (window.posthog?.capture) {
        window.posthog.capture('begin_checkout', {
          plan_id: planId,
          value: amount,
          currency: 'BRL',
        });
      }
    }
  },

  /**
   * Compra Confirmada (Quando o Pix é pago ou cartão aprovado)
   */
  purchase: (transactionId: string, amount: number, planId: string) => {
    if (typeof window !== 'undefined') {
      if (window.fbq) {
        window.fbq('track', 'Purchase', {
          value: amount,
          currency: 'BRL',
          content_name: `Plano ${planId.toUpperCase()}`,
          order_id: transactionId,
        });
      }
      if (window.gtag) {
        window.gtag('event', 'purchase', {
          transaction_id: transactionId,
          value: amount,
          currency: 'BRL',
          items: [{ item_name: `Plano ${planId}`, price: amount }],
        });
      }
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: 'purchase',
          transaction_id: transactionId,
          plan_id: planId,
          value: amount,
          currency: 'BRL',
        });
      }
      if (window.posthog?.capture) {
        window.posthog.capture('purchase', {
          transaction_id: transactionId,
          plan_id: planId,
          value: amount,
          currency: 'BRL',
        });
      }
    }
  },
};
