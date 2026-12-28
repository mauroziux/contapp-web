/**
 * Píxel de Meta y Google Analytics 4. Solo se llama a `iniciar` cuando la
 * persona aceptó (ver consentimiento.ts); antes de eso, `contacto` no hace nada.
 *
 * El registro lo mide la aplicación, que es quien sabe si la cuenta se creó.
 */
type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; loaded: boolean; version: string; push: unknown };
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq; dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

const cargar = (src: string) => {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.append(s);
};

export function iniciar({ meta, ga4 }: { meta: string; ga4: string }): void {
  if (meta && !window.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    Object.assign(fbq, { queue: [], loaded: true, version: '2.0', push: fbq });
    window.fbq = window._fbq = fbq;
    cargar('https://connect.facebook.net/es_LA/fbevents.js');
    // Solo lo que se envía aquí: sin esto Meta recoge por su cuenta los botones
    // que se tocan y los datos de la página ("Automatic Configuration").
    fbq('set', 'autoConfig', false, meta);
    fbq('init', meta);
    fbq('track', 'PageView');
  }
  if (ga4 && !window.gtag) {
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = function () {
      // gtag.js exige el objeto `arguments`, no un arreglo.
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', ga4, { allow_google_signals: false, allow_ad_personalization_signals: false });
    cargar(`https://www.googletagmanager.com/gtag/js?id=${ga4}`);
  }
}

/** La persona abrió WhatsApp o el correo de ventas. */
export function contacto(medio: 'whatsapp' | 'correo'): void {
  window.fbq?.('track', 'Contact', { content_name: medio });
  window.gtag?.('event', 'generate_lead', { method: medio });
}
