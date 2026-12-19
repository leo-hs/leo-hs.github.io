// Count visible entries without browser identifiers. Detailed tags require opt-in.
(() => {
  'use strict';
  if (location.hostname !== 'leo-hs.github.io' || window.top !== window.self) return;
  // A separate write-only endpoint keeps just one total per Pacific date.
  // This signal is independent of the visitor's optional analytics choice.
  function countEntry() {
    const nav = performance.getEntriesByType?.('navigation')?.[0];
    if (nav && nav.type !== 'navigate') return;
    if (!nav && performance.navigation?.type > 0) return;
    function onVisible() {
      if (document.visibilityState !== 'visible' || document.prerendering) return;
      document.removeEventListener('visibilitychange', onVisible);
      document.removeEventListener('prerenderingchange', onVisible);
      fetch('https://script.google.com/macros/s/AKfycbybD9ImOC1npuWHP6TCbHuLmrI6KzjD_haAl1WHApjznGFd9QjVoXho1ri3lSA6EQwo/exec', {
        method: 'POST', mode: 'no-cors', credentials: 'omit',
        referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'manual',
        keepalive: true, body: 'portfolio-entry-v1'
      }).catch(() => {});
    }
    document.addEventListener('visibilitychange', onVisible);
    document.addEventListener('prerenderingchange', onVisible);
    onVisible();
  }
  try { countEntry(); } catch { /* Keep consent controls available if counting fails. */ }

  const { ga: GA, clarity: CLARITY } = document.currentScript.dataset;
  const measure = /^G-[A-Z0-9]+$/.test(GA || '');
  const replay = /^[a-z0-9]+$/.test(CLARITY || '');
  if (!measure && !replay) return;
  const key = measure ? (replay ? 'hs.analytics.v1' : 'hs.ga.v1') : 'hs.clarity.v1';
  const projects = ['ktown', 'hesse', 'analytics', 'octomatic', 'gru']
    .map(id => document.getElementById(id)).filter(Boolean);
  const footer = document.querySelector('footer .foot-in');
  if (!footer) return;

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.textContent = 'Privacy settings';
  settings.className = 'mono';
  settings.style.cssText = 'font:12px var(--mono);color:var(--ink-soft);background:none;border:0;cursor:pointer;text-decoration:underline';
  footer.append(settings);
  const panel = document.createElement('aside');
  panel.setAttribute('aria-label', 'Privacy settings');
  panel.style.cssText = 'position:fixed;z-index:10000;bottom:16px;right:16px;width:min(410px,calc(100vw - 32px));padding:18px;background:white;color:#181818;border:1px solid #ddd;border-radius:14px;box-shadow:0 6px 28px #0001;font:14px/1.5 var(--body);max-height:80vh;overflow:auto';
  panel.innerHTML = `<strong style="font:600 17px var(--display)">Privacy settings</strong>
    <p style="margin:8px 0 14px">I count visits without cookies or visitor IDs. May I also use cookies for detailed analytics? ${measure ? '<a style="text-decoration:underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google Analytics</a> measures visits, time and clicks. ' : ''}${replay ? '<a style="text-decoration:underline" href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">Microsoft Clarity</a> records interactions for heatmaps and session replay. ' : ''}Change your choice in the footer.</p>
    <details style="margin-bottom:12px"><summary style="cursor:pointer">Privacy notice</summary>
      <p style="margin:6px 0">Each new visit sends the same short message to Google Apps Script without cookies, referring URLs or project details. Google processes the network request. My counter saves only the daily total. If you allow detailed analytics, ${measure && replay ? 'Google and Microsoft' : measure ? 'Google' : 'Microsoft'} can receive your page URL, referral source, device and browser information, IP address and cookie identifiers.${replay ? ' Microsoft also receives page content, clicks and scrolling to reconstruct visits.' : ''} I disable advertising storage. Your choice is stored in this browser. Declining blocks detailed analytics and replay. The daily count continues. It does not remove past reports.</p>
      <p>Embedded YouTube videos and external links have their own privacy practices. Questions? <a style="text-decoration:underline" href="mailto:haesung.lee.810@gmail.com">Contact Haesung</a>.</p>
    </details>
    <div style="display:flex;gap:10px"><button type="button" value="no">Decline optional</button><button type="button" value="yes">Allow analytics</button></div>`;
  document.body.append(panel);
  let choice = null;
  try { choice = localStorage.getItem(key); } catch {}
  if (navigator.globalPrivacyControl) choice = 'no';
  panel.hidden = choice === 'yes' || choice === 'no';
  const buttons = panel.querySelectorAll('button');
  settings.onclick = () => {
    panel.hidden = false;
    buttons[0].focus();
  };
  if (navigator.globalPrivacyControl) {
    panel.querySelector('p').textContent = 'Global Privacy Control is on. Detailed analytics and replay are off. Only visits are counted, without cookies or visitor IDs.';
    buttons[1].hidden = true;
    buttons[0].textContent = 'Close';
  }
  let enabled = false;
  for (const button of buttons) {
    button.style.cssText = 'border:1px solid #333;flex:1;background:#fff;color:#111;border-radius:8px;min-height:42px;font:500 13px var(--body);cursor:pointer';
    button.onclick = () => {
      panel.hidden = true;
      if (navigator.globalPrivacyControl) return;
      choice = button.value;
      try { localStorage.setItem(key, choice); } catch {}
      if (choice === 'yes') start();
      else if (enabled) stop();
    };
  }
  addEventListener('storage', e => {
    if ((e.key === key || e.key === null) && e.newValue !== 'yes' && enabled) stop();
  });
  function consent(state) {
    if (measure) window.gtag('consent', 'update', { analytics_storage: state });
    if (replay) window.clarity('consentv2', { analytics_Storage: state, ad_Storage: 'denied' });
  }
  function stop() {
    enabled = false;
    if (measure) window['ga-disable-' + GA] = true;
    consent('denied');
    const cookies = measure ? ['_ga', '_ga_' + GA.slice(2)] : [];
    if (replay) cookies.push('_clck', '_clsk');
    for (const name of cookies) {
      document.cookie = name + '=; Max-Age=0; Path=/';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
    }
    location.reload();
  }
  function load(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }
  function start() {
    if (enabled || navigator.globalPrivacyControl) return;
    enabled = true;
    if (measure) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
    }
    if (replay) window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    if (measure) window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    consent('granted');
    if (measure) {
      window.gtag('js', new Date());
      window.gtag('config', GA, { allow_google_signals: false, allow_ad_personalization_signals: false });
      load('https://www.googletagmanager.com/gtag/js?id=' + GA);
    }
    if (replay) load('https://www.clarity.ms/tag/' + CLARITY);

    let current = null, last = 'none', since = 0, frame = 0;
    const seen = new Set();
    function emit(name, fields) {
      if (!enabled) return;
      if (measure) window.gtag('event', name, fields);
      if (!replay) return;
      if (name === 'project_view') window.clarity('event', 'view_' + fields.project_id);
      if (name === 'contact_click') {
        window.clarity('set', 'project_before_contact', fields.project_id);
        window.clarity('event', 'contact_' + fields.contact_method);
      }
    }
    function transition(next) {
      if (next === current) return;
      const now = performance.now();
      if (current) {
        const seconds = Math.round((now - since) / 100) / 10;
        if (seconds >= 1) {
          last = current;
          if (!seen.has(current)) {
            seen.add(current);
            emit('project_view', { project_id: current });
          }
          emit('project_time', { project_id: current, project_seconds: seconds });
        }
      }
      current = next;
      since = now;
    }
    function update() {
      frame = 0;
      const middle = innerHeight / 2;
      const focused = !document.hidden && document.hasFocus();
      const section = focused && projects.find(el => {
        const box = el.getBoundingClientRect();
        return box.top <= middle && box.bottom > middle;
      });
      transition(section ? section.id : null);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    addEventListener('blur', () => transition(null));
    addEventListener('focus', update);
    addEventListener('pageshow', update);
    addEventListener('pagehide', () => transition(null));
    document.addEventListener('visibilitychange', update);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || panel.contains(a)) return;
      const method = a.protocol === 'mailto:' ? 'email' :
        /(^|\.)linkedin\.com$/i.test(a.hostname) ? 'linkedin' : null;
      if (method) emit('contact_click', {
        contact_method: method,
        project_id: current && performance.now() - since >= 1000 ? current : last
      });
    }, true);
    update();
  }
  if (choice === 'yes') start();
})();
