(() => {
  const GA_ID = 'G-SX6KW8X8PZ';
  const STORAGE_KEY = 'airen_cookie_consent';

  function loadAnalytics() {
    if (window.__airenGaLoaded) return;
    window.__airenGaLoaded = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
  }

  function getConsent() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function setConsent(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch (e) {}
  }

  function hideBanner() {
    const banner = document.getElementById('cookieBanner');
    if (!banner) return;
    banner.classList.remove('is-visible');
    setTimeout(() => banner.remove(), 400);
  }

  function showBanner() {
    if (document.getElementById('cookieBanner')) return;
    const banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.id = 'cookieBanner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.innerHTML =
      '<p class="cookie-banner__text">Usamos cookies propias necesarias y, si lo aceptas, cookies de análisis de Google Analytics para entender cómo se usa la web y mejorarla. Puedes aceptarlas o rechazarlas; si las rechazas, solo usaremos las técnicas necesarias. Más información en nuestra <a href="/privacidad" target="_blank" rel="noopener">política de privacidad</a>.</p>' +
      '<div class="cookie-banner__actions">' +
        '<button type="button" class="btn btn--outline" id="cookieRejectBtn">Rechazar</button>' +
        '<button type="button" class="btn btn--primary" id="cookieAcceptBtn">Aceptar</button>' +
      '</div>';
    document.body.appendChild(banner);
    requestAnimationFrame(() => banner.classList.add('is-visible'));

    banner.querySelector('#cookieAcceptBtn').addEventListener('click', () => {
      setConsent('accepted');
      loadAnalytics();
      hideBanner();
    });
    banner.querySelector('#cookieRejectBtn').addEventListener('click', () => {
      setConsent('rejected');
      hideBanner();
    });
  }

  const consent = getConsent();
  if (consent === 'accepted') {
    loadAnalytics();
  } else if (consent !== 'rejected') {
    showBanner();
  }

  document.querySelectorAll('[data-cookie-prefs]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showBanner();
    });
  });
})();
