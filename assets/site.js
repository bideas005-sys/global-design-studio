/* Global Design & Print Studio — shared site script
 * ------------------------------------------------------------
 * ONE SETTING TO CHANGE:
 *   Paste your free Web3Forms access key below (get it at https://web3forms.com
 *   using your email). Leads from every form will then land in your inbox.
 *   Your email address never appears anywhere on the website.
 *   Until the key is added, every form sends the visitor to WhatsApp with
 *   their details already typed in, so no lead is lost.
 */
const SITE_CONFIG = {
  web3formsKey: 'YOUR_WEB3FORMS_ACCESS_KEY',
  // WhatsApp number is stored encoded so it is never printed on the page.
  waEncoded: 'MzY2NjAyNjE0MzI5',
  thankYouPage: '/thank-you.html'
};

(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k, type) { try { return (type === 's' ? sessionStorage : localStorage).getItem(k); } catch (_) { return null; } },
    set(k, v, type) { try { (type === 's' ? sessionStorage : localStorage).setItem(k, v); } catch (_) {} }
  };
  const track = (name, params) => { try { if (typeof gtag === 'function') gtag('event', name, params || {}); } catch (_) {} };

  function waNumber() {
    try { return atob(SITE_CONFIG.waEncoded).split('').reverse().join(''); } catch (_) { return ''; }
  }
  function openWhatsApp(text, source) {
    const msg = text || 'Hi, I would like a quote for a project.';
    track('whatsapp_click', { source: source || 'site', page_path: location.pathname });
    window.open('https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }

  /* ---------- first-touch attribution (UTM, referrer, landing page) ---------- */
  (function captureSource() {
    const p = new URLSearchParams(location.search);
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
    const found = {};
    keys.forEach(k => { if (p.get(k)) found[k] = p.get(k); });
    if (Object.keys(found).length) store.set('gdp_utm', JSON.stringify(found), 's');
    if (!store.get('gdp_landing', 's')) {
      store.set('gdp_landing', location.pathname, 's');
      store.set('gdp_ref', document.referrer || 'direct', 's');
    }
  })();

  /* ---------- mobile menu ---------- */
  const menuBtn = $('#mobile-menu-btn');
  const drawer = $('#mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('hidden') === false;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.querySelector('i').className = open ? 'fa-solid fa-xmark text-lg' : 'fa-solid fa-bars text-lg';
    });
  }

  /* ---------- desktop dropdowns: also open on click/tap (tablets) ---------- */
  const dropdowns = $$('[data-dropdown]');
  function closeOthers(keep) {
    dropdowns.forEach(dd => {
      if (dd === keep) return;
      dd.classList.remove('is-open');
      if (dd.contains(document.activeElement)) document.activeElement.blur();
    });
  }
  dropdowns.forEach(dd => {
    const btn = dd.querySelector('[data-dropdown-btn]');
    dd.addEventListener('mouseenter', () => { dd.classList.remove('is-closed'); closeOthers(dd); });
    dd.addEventListener('focusin', () => closeOthers(dd));
    // after choosing a link, close the menu straight away
    $$('[data-dropdown-panel] a', dd).forEach(a => a.addEventListener('click', () => {
      dd.classList.remove('is-open'); dd.classList.add('is-closed'); a.blur();
    }));
    if (!btn) return;
    btn.addEventListener('click', e => {
      if (window.matchMedia('(hover: none)').matches) {
        e.preventDefault();
        const willOpen = !dd.classList.contains('is-open');
        closeOthers(dd);
        dd.classList.toggle('is-open', willOpen);
      } else {
        btn.blur();
      }
    });
  });
  document.addEventListener('click', e => {
    dropdowns.forEach(dd => { if (!dd.contains(e.target)) dd.classList.remove('is-open'); });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeOthers(null); }
  });

  /* ---------- WhatsApp buttons (no number in HTML) ---------- */
  $$('[data-wa]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      openWhatsApp(el.getAttribute('data-wa-text'), el.getAttribute('data-wa-source') || 'button');
    });
  });

  /* ---------- floating chat panel ---------- */
  const chatPanel = $('#chat-box-panel');
  const openChat = $('#open-chat-btn');
  const closeChat = $('#close-chat-btn');
  if (chatPanel && openChat) {
    openChat.addEventListener('click', () => {
      const nowOpen = chatPanel.classList.toggle('hidden') === false;
      openChat.setAttribute('aria-expanded', String(nowOpen));
      if (nowOpen) track('chat_open', { page_path: location.pathname });
    });
  }
  if (closeChat && chatPanel) closeChat.addEventListener('click', () => { chatPanel.classList.add('hidden'); openChat && openChat.setAttribute('aria-expanded', 'false'); });

  const tabWa = $('#tab-whatsapp'), tabMsg = $('#tab-message');
  const paneWa = $('#content-whatsapp'), paneMsg = $('#content-message');
  const ON = 'py-2 rounded-lg transition cursor-pointer font-semibold ';
  function showTab(which) {
    if (!tabWa || !tabMsg) return;
    const wa = which === 'wa';
    tabWa.className = ON + (wa ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white');
    tabMsg.className = ON + (!wa ? 'bg-amber-500 text-gray-900' : 'text-gray-400 hover:text-white');
    tabWa.setAttribute('aria-selected', String(wa));
    tabMsg.setAttribute('aria-selected', String(!wa));
    paneWa.classList.toggle('hidden', !wa);
    paneMsg.classList.toggle('hidden', wa);
  }
  if (tabWa) tabWa.addEventListener('click', () => showTab('wa'));
  if (tabMsg) tabMsg.addEventListener('click', () => showTab('msg'));

  const waSend = $('#send-wa-btn'), waInput = $('#wa-msg-input');
  if (waSend) waSend.addEventListener('click', () => {
    const t = (waInput && waInput.value.trim()) || 'Hi, I would like a quote for a project.';
    openWhatsApp(t + '\n\n(Sent from: ' + document.title + ')', 'chat_widget');
  });

  /* ---------- lead forms ---------- */
  function buildSummary(data) {
    const lines = ['Hi, I would like a quote.'];
    const add = (label, key) => { if (data[key]) lines.push(label + ': ' + data[key]); };
    add('Name', 'name'); add('Email', 'email'); add('Service', 'service');
    add('Deadline', 'deadline'); add('Specs', 'specs'); add('Files', 'file_link'); add('Details', 'message');
    return lines.join('\n');
  }

  function setStatus(el, html, tone) {
    if (!el) return;
    el.innerHTML = html;
    el.className = 'text-sm mt-2 ' + (tone === 'error' ? 'text-red-400' : tone === 'ok' ? 'text-green-400' : 'text-amber-400');
  }

  $$('form[data-lead-form]').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const status = form.querySelector('[data-form-status]');
      const btn = form.querySelector('button[type="submit"]');
      const fd = new FormData(form);

      // honeypot: bots fill hidden field
      if (fd.get('botcheck')) return;

      const data = {};
      fd.forEach((v, k) => { if (typeof v === 'string' && v.trim()) data[k] = v.trim(); });
      if (!data.service) data.service = form.getAttribute('data-service') || 'General';

      const label = btn ? btn.innerHTML : '';
      const reset = () => { if (btn) { btn.disabled = false; btn.innerHTML = label; } };
      if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i>Sending…'; }

      const keyReady = SITE_CONFIG.web3formsKey && SITE_CONFIG.web3formsKey.indexOf('YOUR_') !== 0;
      if (!keyReady) {
        setStatus(status, 'Opening WhatsApp with your details filled in. Just press send.', 'ok');
        openWhatsApp(buildSummary(data), 'form_' + (form.id || 'lead'));
        reset();
        return;
      }

      let utm = {};
      try { utm = JSON.parse(store.get('gdp_utm', 's') || '{}'); } catch (_) {}
      const payload = Object.assign({
        access_key: SITE_CONFIG.web3formsKey,
        subject: 'New quote request: ' + data.service + (data.name ? ' - ' + data.name : ''),
        from_name: 'Global Design & Print website',
        page: location.href,
        landing_page: store.get('gdp_landing', 's') || '',
        referrer: store.get('gdp_ref', 's') || ''
      }, utm, data);
      if (data.email) payload.replyto = data.email;

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.success !== false) {
          track('generate_lead', { form_id: form.id || 'lead_form', service: data.service, page_path: location.pathname });
          store.set('gdp_last_service', data.service, 's');
          window.location.href = SITE_CONFIG.thankYouPage;
          return;
        }
        throw new Error('send failed');
      } catch (_) {
        setStatus(status, 'That didn’t go through. <button type="button" class="underline font-semibold" data-wa-fallback>Send it on WhatsApp instead</button>.', 'error');
        const fb = status && status.querySelector('[data-wa-fallback]');
        if (fb) fb.addEventListener('click', () => openWhatsApp(buildSummary(data), 'form_fallback'));
        reset();
      }
    });
  });

  /* ---------- YouTube samples: click-to-play (fast pages, no cookies until play) ----------
     In the portfolio HTML, replace data-yt="VIDEO_ID_1" with your real YouTube video ID
     (the part after watch?v= in the link). Until then a neat placeholder is shown. */
  $$('[data-yt]').forEach(box => {
    const id = (box.getAttribute('data-yt') || '').trim();
    const title = box.getAttribute('data-yt-title') || 'Video sample';
    box.classList.add('relative', 'bg-gray-950');
    if (!id || /^VIDEO_ID/i.test(id)) {
      box.innerHTML = '<div class="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-400 text-sm font-medium">' +
        '<i class="fa-solid fa-film text-3xl text-gray-600" aria-hidden="true"></i><span>Video sample coming soon</span></div>';
      return;
    }
    const safeId = encodeURIComponent(id);
    box.innerHTML = '<button type="button" class="group absolute inset-0 w-full h-full" aria-label="Play: ' + title.replace(/"/g, '') + '">' +
      '<img src="https://i.ytimg.com/vi/' + safeId + '/hqdefault.jpg" alt="" loading="lazy" class="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition">' +
      '<span class="absolute inset-0 flex items-center justify-center"><span class="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition"><i class="fa-solid fa-play text-xl ml-1"></i></span></span></button>';
    box.querySelector('button').addEventListener('click', () => {
      track('video_play', { video_id: id, page_path: location.pathname });
      box.innerHTML = '<iframe class="w-full h-full" src="https://www.youtube-nocookie.com/embed/' + safeId + '?autoplay=1&rel=0" title="' +
        title.replace(/"/g, '') + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    });
  });

  /* ---------- cookie consent (Google Consent Mode v2) ---------- */
  const banner = $('#cookie-banner');
  const choice = store.get('gdp_consent');
  if (banner && !choice) banner.classList.remove('hidden');
  // Microsoft Clarity loads only after the visitor accepts analytics cookies.
  function loadClarity() {
    if (window.clarity) return;
    window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    const t = document.createElement('script');
    t.async = true;
    t.src = 'https://www.clarity.ms/tag/zsu3ayueea?ref=bwt';
    document.head.appendChild(t);
  }
  if (choice === 'granted') loadClarity();
  function setConsent(granted) {
    store.set('gdp_consent', granted ? 'granted' : 'denied');
    try { gtag('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied' }); } catch (_) {}
    if (granted) loadClarity();
    if (banner) banner.classList.add('hidden');
  }
  const acc = $('#cookie-accept'), dec = $('#cookie-decline');
  if (acc) acc.addEventListener('click', () => setConsent(true));
  if (dec) dec.addEventListener('click', () => setConsent(false));

  /* ---------- logo vectorization price calculator ----------
     Hours per option are [min, max]. Edit these numbers or the hourly rate to change estimates. */
  const VCALC = {
    rate: [7, 8],
    detail: { simple: [0.5, 1], medium: [1, 2], complex: [2, 4] },
    text: { none: [0, 0], font: [0, 0.25], custom: [0.5, 1.5] },
    colours: { '1': [0, 0], '3': [0, 0.25], '6': [0.25, 0.75] },
    use: { print: [0, 0], special: [0.25, 0.5] }
  };
  $$('[data-vector-calc]').forEach(box => {
    const get = k => box.querySelector('[data-calc="' + k + '"]');
    const fmtH = h => String(Math.round(h * 4) / 4);
    function update() {
      let lo = 0, hi = 0;
      ['detail', 'text', 'colours', 'use'].forEach(k => {
        const r = VCALC[k][get(k).value] || [0, 0];
        lo += r[0]; hi += r[1];
      });
      const qty = Math.min(50, Math.max(1, parseInt(get('qty').value, 10) || 1));
      lo *= qty; hi *= qty;
      const pLo = Math.max(VCALC.rate[0], Math.round(lo * VCALC.rate[0]));
      const pHi = Math.max(pLo, Math.round(hi * VCALC.rate[1]));
      box.querySelector('[data-calc-hours]').textContent = fmtH(lo) + '\u2013' + fmtH(hi) + ' hours';
      box.querySelector('[data-calc-price]').textContent = '$' + pLo + '\u2013$' + pHi;
    }
    box.querySelectorAll('[data-calc]').forEach(el => el.addEventListener('input', update));
    box.querySelectorAll('select[data-calc]').forEach(el => el.addEventListener('change', update));
    update();
  });

  /* ---------- footer year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
