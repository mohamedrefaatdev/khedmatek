/* Shared Arabic/English layer for Mohamed's sites.
   - Picks the language on first visit from the browser, remembers the visitor's
     own choice in localStorage, and shows a switch in the header.
   - Arabic text stays the source in the markup and in the app code; English
     comes from window.MR_DICT (Arabic -> English). Text nodes, placeholders,
     aria-labels, titles, image alts and WhatsApp prefilled messages are all
     translated, including anything the app renders later. */
(function () {
  'use strict';
  var KEY = 'mr-lang';
  var DICT = {};
  var keys = [];
  /* Composite labels the app builds at render time (amounts, durations, status
     chips). They carry numbers, so they live here rather than in the static
     dictionary. */
  var EXTRA = {
    "الإجمالي": "Total",
    "لم تُدفع": "Not paid",
    "بانتظار الموافقة": "Awaiting approval",
    "راجعها قبل ما يبدأ.": "Review it before work starts.",
    "قدّر": "set",
    "بـ": "at"
  };
  function loadDict() {
    DICT = window.MR_DICT || {};
    for (var x in EXTRA) { if (!Object.prototype.hasOwnProperty.call(DICT, x)) DICT[x] = EXTRA[x]; }
    keys = Object.keys(DICT).filter(function (k) { return k.length > 1; })
      .sort(function (a, b) { return b.length - a.length; })
      .map(function (k) {
        var esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        /* Word boundaries only where the key itself starts or ends with an Arabic
           letter, so phrases that begin after Arabic text or with punctuation
           (\u060C, spaces) still match mid-sentence. */
        var left = /^[\u0621-\u064A]/.test(k) ? '(?<![\u0621-\u064A0-9])' : '';
        var right = /[\u0621-\u064A]$/.test(k) ? '(?![\u0621-\u064A])' : '';
        var re;
        try {
          re = new RegExp(left + esc + right, 'g');
        } catch (e) { re = null; }
        return { k: k, v: DICT[k], re: re };
      });
  }
  var html = document.documentElement;
  var lang = 'ar';
  var applying = false;
  var origText = new WeakMap();
  var origAttr = new WeakMap();
  var dirNodes = [];

  function hasArabic(s) { return /[\u0600-\u06FF]/.test(s); }

  function translate(s) {
    var core = s.trim();
    if (!core) return s;
    var lead = s.slice(0, s.indexOf(core));
    var trail = s.slice(s.indexOf(core) + core.length);
    if (Object.prototype.hasOwnProperty.call(DICT, core)) return lead + DICT[core] + trail;
    var flat = core.replace(/\s+/g, ' ');
    if (flat !== core && Object.prototype.hasOwnProperty.call(DICT, flat)) return lead + DICT[flat] + trail;
    if (!hasArabic(core)) return s;
    var out = core;
    /* Composite strings built at render time: durations, amounts and the
       technician's cost note. These carry numbers, so a plain dictionary entry
       cannot match them; translate the shape before the word-level pass. */
    out = out
      .replace(/\u0645\u0646 (\d+) \u0633\u0627\u0639\u0629/g, '$1 hours ago')
      .replace(/\u0645\u0646 (\d+) \u064A\u0648\u0645/g, '$1 days ago')
      .replace(/\u0645\u0646 (\d+) \u062F\u0642\u064A\u0642\u0629/g, '$1 minutes ago')
      .replace(/(?:الفني|Technician)[\s\u00A0]*قد[ّ]?ر[\s\u00A0]*(?:تكلفة الإصلاح|Repair cost)[\s\u00A0]*ب[ـ\s\u00A0]*([\d,]+)[\s\u00A0]*ج\.م\.?[\s\u00A0]*راجعها[\s\u00A0]*قبل[\s\u00A0]*ما[\s\u00A0]*يبدأ\.?/g, 'The technician set the repair cost at $1 EGP. Review it before work starts.')
      .replace(/([\d,]+)\s*\u062C\.\u0645/g, '$1 EGP');
    /* The cost note can arrive as a fragment when the amount sits in its own
       element, so translate the opening phrase on its own as well. */
    out = out.replace(/(?:الفني|Technician)[\s\u00A0]*قد[ّ]?ر[\s\u00A0]*(?:تكلفة الإصلاح|Repair cost)[\s\u00A0]*ب[ـ\s\u00A0]*/g, 'The technician set the repair cost at ');
    /* Status chips and buttons built from a status value can reach the walker
       already half-translated; settle the phrase here. */
    out = out
      .replace(/^(?:\u0627\u0644)?\u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 \u0627\u0644\u062A\u0643\u0644\u0641\u0629$/g, 'Approve the cost')
      .replace(/\u0639\u0644\u0649 \u0627\u0644\u062A\u0643\u0644\u0641\u0629/g, 'the cost');
    for (var i = 0; i < keys.length; i++) {
      var e = keys[i];
      if (out.indexOf(e.k) !== -1 && e.re) out = out.replace(e.re, e.v);
    }
    out = out.replace(/(\d{1,2}:\d{2})\s*ص/g, '$1 AM').replace(/(\d{1,2}:\d{2})\s*م/g, '$1 PM');
    return lead + out + trail;
  }

  function nodeOk(n) {
    var p = n.parentNode;
    if (!p || p.nodeType !== 1) return false;
    var tag = p.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') return false;
    if (p.closest && p.closest('[data-no-i18n]')) return false;
    return true;
  }

  function textNode(n) {
    var v = n.nodeValue;
    if (!v || !hasArabic(v)) return;
    if (!origText.has(n)) origText.set(n, v);
    var out = translate(v);
    if (out !== v) n.nodeValue = out;
  }

  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  function attrNode(el) {
    var store = origAttr.get(el);
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var v = el.getAttribute(a);
      if (v === null || !hasArabic(v)) continue;
      if (!store) { store = {}; origAttr.set(el, store); }
      if (store[a] === undefined) store[a] = v;
      var tv = translate(v);
      if (tv !== v) el.setAttribute(a, tv);
    }
    var href = el.getAttribute('href');
    if (href && href.indexOf('wa.me') !== -1 && href.indexOf('text=') !== -1) {
      var i2 = href.indexOf('text=');
      var head = href.slice(0, i2 + 5);
      var tail = href.slice(i2 + 5).split('&')[0];
      var rest = href.slice(i2 + 5 + tail.length);
      try {
        var msg = decodeURIComponent(tail);
        if (hasArabic(msg)) {
          if (!store) { store = {}; origAttr.set(el, store); }
          if (store.href === undefined) store.href = href;
          var nh = head + encodeURIComponent(translate(msg)) + rest;
          if (nh !== href) el.setAttribute('href', nh);
        }
      } catch (e) {}
    }
  }

  function walk(root, fn) {
    if (!root) return;
    if (root.nodeType === 3) { if (nodeOk(root)) fn(root); return; }
    if (root.nodeType !== 1) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n = tw.nextNode();
    while (n) {
      if (n.nodeType === 3) { if (nodeOk(n)) textNode(n); }
      else attrNode(n);
      n = tw.nextNode();
    }
    if (root.nodeType === 1) attrNode(root);
  }

  function restore() {
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n = tw.nextNode();
    while (n) {
      if (origText.has(n)) { n.nodeValue = origText.get(n); origText.delete(n); }
      n = tw.nextNode();
    }
    var els = document.body.querySelectorAll('[placeholder],[title],[aria-label],[alt],a[href*="wa.me"]');
    for (var i = 0; i < els.length; i++) {
      var st = origAttr.get(els[i]);
      if (!st) continue;
      for (var k in st) {
        if (k === 'href') els[i].setAttribute('href', st.href);
        else els[i].setAttribute(k, st[k]);
      }
      origAttr.delete(els[i]);
    }
  }

  function btn() { return document.getElementById('mr-lang-btn'); }

  function paintBtn() {
    var b = btn();
    if (!b) return;
    var ar = lang !== 'en';
    var label = ar ? 'EN' : 'ع';
    if (b.textContent !== label) b.textContent = label;
    var al = ar ? 'English' : 'العربية';
    if (b.getAttribute('aria-label') !== al) b.setAttribute('aria-label', al);
    var bl = ar ? 'en' : 'ar';
    if (b.getAttribute('lang') !== bl) b.setAttribute('lang', bl);
    var tt = ar ? 'Switch to English' : 'التبديل إلى العربية';
    if (b.title !== tt) b.title = tt;
  }

  function mount() {
    var slot = document.querySelector('[data-mr-lang-slot]');
    var b = btn();
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.id = 'mr-lang-btn';
      b.className = 'mr-lang';
      b.addEventListener('click', function () { apply(lang === 'ar' ? 'en' : 'ar', true); });
    }
    if (slot) {
      if (b.parentNode !== slot) { slot.appendChild(b); b.classList.remove('mr-lang--fixed'); }
    } else if (!b.parentNode) {
      document.body.appendChild(b);
      b.classList.add('mr-lang--fixed');
    }
    paintBtn();
  }

  function apply(next, fromUser) {
    lang = next === 'en' ? 'en' : 'ar';
    var ar = lang !== 'en';
    applying = true;
    if (!ar) {
      html.setAttribute('lang', 'en');
      html.setAttribute('dir', 'ltr');
    } else {
      html.setAttribute('lang', 'ar');
      html.setAttribute('dir', 'rtl');
    }
    for (var i = 0; i < dirNodes.length; i++) dirNodes[i].setAttribute('dir', ar ? 'rtl' : 'ltr');
    if (ar) {
      restore();
    } else {
      walk(document.body);
      var t = document.title;
      if (t && hasArabic(t)) {
        if (!window.MR_TITLE_AR) window.MR_TITLE_AR = t;
        document.title = translate(t);
      }
    }
    if (ar && window.MR_TITLE_AR) document.title = window.MR_TITLE_AR;
    html.removeAttribute('data-mr-pending');
    setTimeout(function () { applying = false; }, 0);
    paintBtn();
    if (fromUser) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
    try {
      document.dispatchEvent(new CustomEvent('mrlangchange', { detail: { lang: lang, en: !ar } }));
    } catch (e) {}
  }

  function api() {
    return {
      current: function () { return lang; },
      set: function (l) { apply(l, true); },
      t: function (ar, en) { return lang === 'en' ? en : ar; },
      refresh: function () { if (lang === 'en') { applying = true; walk(document.body); applying = false; } }
    };
  }

  function start() {
    loadDict();
    var nodes = document.querySelectorAll('[dir="rtl"]');
    for (var i = 0; i < nodes.length; i++) dirNodes.push(nodes[i]);
    mount();
    var obs = new MutationObserver(function (muts) {
      if (applying || lang === 'ar') return;
      applying = true;
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.target && m.target.nodeType === 1 && m.target.closest && m.target.closest('#mr-lang-btn')) continue;
        if (m.target && m.target.parentNode && m.target.parentNode.id === 'mr-lang-btn') continue;
        if (m.type === 'characterData') { if (nodeOk(m.target)) textNode(m.target); }
        else if (m.type === 'attributes') { if (m.target.nodeType === 1) attrNode(m.target); }
        else {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var a = m.addedNodes[j];
            if (a.nodeType === 3) { if (nodeOk(a)) textNode(a); }
            else if (a.nodeType === 1) walk(a);
          }
        }
      }
      applying = false;
      mount();
    });
    obs.observe(document.body, {
      subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label', 'alt']
    });
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    var q = '';
    try { q = new URLSearchParams(location.search).get('lang') || ''; } catch (e) {}
    if (q === 'en' || q === 'ar') { apply(q, false); window.MRLang = api(); return; }
    if (!saved) {
      var nav = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
      var isAr = false;
      for (var k = 0; k < nav.length; k++) { if (String(nav[k]).toLowerCase().indexOf('ar') === 0) { isAr = true; break; } }
      saved = isAr ? 'ar' : 'en';
    }
    apply(saved, false);
    window.MRLang = api();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
