(() => {
  const arabic = document.documentElement.lang.split('-')[0] === 'ar';
  const marketingKey = 'loopmint_marketing_choice';
  const analyticsKey = 'loopmint_analytics_choice';
  const measurementId = 'G-BSNXB0B4Z6';
  const analyticsEvents = new Set([
    'trial_open', 'pricing_view', 'checkout_open',
    'trial_whatsapp_click', 'checkout_whatsapp_click', 'whatsapp_contact_click'
  ]);
  const planNames = new Set(['1 Month', '3 Months', '6 Months', '1 Year', '2 Years', '3 Years']);
  const pixelId = document.querySelector('meta[name="loopmint-meta-pixel"]')?.content;
  const privacyUrl = new URL('privacy.html', document.currentScript.src).href;
  const embeddedTrial = document.documentElement.classList.contains('trial-popup-embed');
  let banner;
  let pixelStarted = false;
  let analyticsStarted = false;

  const readChoice = key => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const writeChoice = (key, value) => {
    try { localStorage.setItem(key, value); } catch { /* Keep the current page choice. */ }
  };
  let marketingChoice = readChoice(marketingKey);
  let analyticsChoice = readChoice(analyticsKey);

  function startPixel() {
    if (!pixelId || pixelStarted || embeddedTrial) return;
    pixelStarted = true;
    !function(f,b,e,v,n,t,s) {
      if (f.fbq) return;
      n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if (!f._fbq) f._fbq=n;
      n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
      t=b.createElement(e);t.async=true;t.src=v;
      s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s);
    }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init',pixelId);
    fbq('track','PageView');
  }


  function startAnalytics() {
    if (!measurementId || analyticsChoice !== 'accepted' || analyticsStarted || embeddedTrial) return;
    analyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function() { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    const referrer = document.referrer && new URL(document.referrer);
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: referrer ? (referrer.origin === location.origin ? referrer.origin + referrer.pathname : referrer.origin) : ''
    });

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.append(tag);

    const prices = document.querySelectorAll('#vip-plans .current-price, #pricing .plan strong');
    if (prices.length && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some(entry => entry.intersectionRatio >= 0.5) &&
          window.trackLoopMintAnalytics('pricing_view')) observer.disconnect();
      }, { threshold: 0.5 });
      prices.forEach(price => observer.observe(price));
    }
  }

  window.trackLoopMintAnalytics = (eventName, planName, currency, destination) => {
    if (!analyticsStarted || analyticsChoice !== 'accepted' || !analyticsEvents.has(eventName)) return false;
    const parameters = { send_to: measurementId };
    if (planNames.has(planName)) parameters.plan_term = planName;
    if (currency === 'EUR' || currency === 'USD') parameters.currency = currency;
    if (destination === 'sales' || destination === 'support') parameters.contact_route = destination;
    window.gtag('event', eventName, parameters);
    return true;
  };


  window.trackLoopMintWhatsAppContact = (destination, funnel, planName, currency) => {
    const route = destination === 'support' ? 'support' : 'sales';
    const eventName = funnel === 'trial' ? 'trial_whatsapp_click'
      : funnel === 'checkout' ? 'checkout_whatsapp_click' : 'whatsapp_contact_click';
    window.trackLoopMintAnalytics(eventName, planName, currency, route);
    if (marketingChoice !== 'accepted' || !pixelStarted || typeof fbq !== 'function') return;
    fbq('track','Contact',{content_name:'WhatsApp',contact_route:route});
  };

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href*="wa.me/"]');
    if (!link || link.matches('.whatsapp-float')) return;
    const destination = link.dataset.whatsappDestination || 'sales';
    window.trackLoopMintWhatsAppContact(destination);
  }, true);

  function closeBanner() {
    banner?.remove();
    banner = null;
  }

  function choose(marketing, analytics) {
    marketingChoice = marketing;
    analyticsChoice = analytics;
    if (!arabic) writeChoice(marketingKey, marketing);
    if (measurementId) writeChoice(analyticsKey, analytics);
    closeBanner();

    if (analyticsStarted && analytics !== 'accepted') window['ga-disable-' + measurementId] = true;
    if ((marketing !== 'accepted' && pixelStarted) || (analytics !== 'accepted' && analyticsStarted)) {
      location.reload();
      return;
    }
    if (marketing === 'accepted') startPixel();
    startAnalytics();
  }

  function showBanner() {
    if (embeddedTrial || banner) return;
    if (arabic) {
      banner = document.createElement('section');
      banner.className = 'lm-consent-banner';
      banner.setAttribute('aria-label', 'إعدادات الخصوصية');
      banner.innerHTML = `
        <div class="lm-consent-copy">
          <strong>إحصاءات الزيارات</strong>
          <p>هل تسمح باستخدام Google Analytics لمعرفة الصفحات التي تزورها والأزرار التي تضغط عليها؟
          <a href="${privacyUrl}">سياسة الخصوصية بالإنجليزية</a></p>
        </div>
        <div class="lm-consent-actions">
          <button type="button" data-choice="declined">رفض</button>
          <button type="button" data-choice="accepted">سماح</button>
        </div>`;
      banner.addEventListener('click', event => {
        const button = event.target.closest('button[data-choice]');
        if (button) choose(marketingChoice, button.dataset.choice);
      });
      document.body.append(banner);
      return;
    }
    banner = document.createElement('aside');
    banner.className = 'lm-consent-banner';
    banner.setAttribute('aria-label', 'Optional tracking choices');
    const description = measurementId
      ? 'Choose whether to allow Google Analytics for site usage and Meta Pixel for advertising measurement.'
      : 'We use Meta Pixel to measure visits and WhatsApp contact actions only if you agree.';
    const options = measurementId ? `<p><label><input type="checkbox" name="analytics" ${analyticsChoice === 'accepted' ? 'checked' : ''}> Google Analytics</label></p><p><label><input type="checkbox" name="marketing" ${marketingChoice === 'accepted' ? 'checked' : ''}> Meta Pixel</label></p>` : '';
    const save = measurementId ? '<button type="button" data-choice="custom">Save selected choices</button>' : '';
    banner.innerHTML = `<div class="lm-consent-copy"><strong>Optional tracking</strong><p>${description} <a href="${privacyUrl}">Read our privacy notice</a>.</p>${options}</div><div class="lm-consent-actions"><button type="button" data-choice="declined">Reject optional tracking</button>${save}<button type="button" data-choice="accepted">Accept optional tracking</button></div>`;
    banner.addEventListener('click', (event) => {
      const choice = event.target.closest('button[data-choice]')?.dataset.choice;
      if (choice === 'custom') {
        const marketing = banner.querySelector('[name="marketing"]').checked ? 'accepted' : 'declined';
        const analytics = banner.querySelector('[name="analytics"]').checked ? 'accepted' : 'declined';
        choose(marketing, analytics);
      } else if (choice) {
        choose(choice, choice);
      }
    });
    document.body.append(banner);
  }

  window.showLoopMintPrivacyChoices = showBanner;
  document.addEventListener('click', (event) => {
    if (!event.target.closest('a[href="#privacy-choices"], button[data-privacy-choices]')) return;
    event.preventDefault();
    showBanner();
  });

  if (embeddedTrial) return;
  if (marketingChoice === 'declined' && !analyticsChoice) {
    analyticsChoice = 'declined';
  }
  if (marketingChoice === 'accepted') startPixel();
  startAnalytics();
  if ((!arabic && !marketingChoice) || (measurementId && !analyticsChoice)) showBanner();
})();
