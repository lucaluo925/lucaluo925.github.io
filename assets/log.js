(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- language ---------- */
  var LK = 'luca.lang';
  function setLang(v) {
    root.setAttribute('data-lang', v);
    root.setAttribute('lang', v === 'zh' ? 'zh-Hans' : 'en');
    try { localStorage.setItem(LK, v); } catch (e) {}
  }
  try {
    var savedL = localStorage.getItem(LK);
    if (savedL === 'zh' || savedL === 'en') setLang(savedL);
    else if (!savedL && /^zh\b/i.test(navigator.language || '')) setLang('zh');
  } catch (e) {}

  var langBtn = document.getElementById('lang');
  if (langBtn) langBtn.addEventListener('click', function () {
    setLang(root.getAttribute('data-lang') === 'zh' ? 'en' : 'zh');
  });

  /* ---------- theme ---------- */
  var TK = 'luca.theme';
  try {
    var savedT = localStorage.getItem(TK);
    if (savedT === 'dark' || savedT === 'light') root.setAttribute('data-theme', savedT);
  } catch (e) {}

  var themeBtn = document.getElementById('theme');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var cur = root.getAttribute('data-theme');
    if (!cur) {
      cur = window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
    }
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(TK, next); } catch (e) {}
  });

  /* ---------- entry filter ---------- */
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.btn.f'));
  var entries = Array.prototype.slice.call(document.querySelectorAll('#entries .entry'));
  var empty = document.getElementById('empty');

  if (buttons.length && entries.length) {
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        buttons.forEach(function (o) {
          o.setAttribute('aria-pressed', String(o === b));
        });
        var shown = 0;
        entries.forEach(function (el) {
          var keys = (el.getAttribute('data-k') || '').split(/\s+/);
          var on = f === 'all' || keys.indexOf(f) !== -1;
          el.hidden = !on;
          if (on) shown++;
        });
        if (empty) empty.hidden = shown !== 0;
      });
    });
  }
})();
