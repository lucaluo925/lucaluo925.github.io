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

/* ---------- titles resolve out of noise on load ---------- */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var GL = 'abcdefghijklmnopqrstuvwxyz0123456789';
  function run(el, delay) {
    var fin = el.textContent, n = fin.length, t0 = null, dur = 520 + Math.min(n, 40) * 9;
    if (!n || /[\u4e00-\u9fff]/.test(fin)) return;          // leave CJK alone
    function step(ts) {
      if (t0 === null) t0 = ts + delay;
      var p = (ts - t0) / dur;
      if (p < 0) { requestAnimationFrame(step); return; }
      if (p >= 1) { el.textContent = fin; return; }
      var keep = Math.floor(p * n), out = fin.slice(0, keep);
      for (var i = keep; i < n; i++) {
        var c = fin.charAt(i);
        out += (c === ' ' || i > keep + 7) ? c : GL.charAt((Math.random() * GL.length) | 0);
      }
      el.textContent = out;
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var lang = document.documentElement.getAttribute('data-lang') || 'en';
  var nodes = document.querySelectorAll('.rw .t [lang="' + lang + '"], .rw .t:not(:has([lang]))');
  Array.prototype.forEach.call(nodes, function (el, i) { run(el, i * 55); });
})();

/* ---------- the record: flip between side A and side B ---------- */
(function () {
  var rec = document.querySelector('.rec');
  if (!rec) return;
  var disc = rec.querySelector('.disc');
  function set(side) { rec.setAttribute('data-side', side); try { history.replaceState(null, '', side === 'b' ? '#b' : '#a'); } catch (e) {} }
  function flip() {
    var next = rec.getAttribute('data-side') === 'a' ? 'b' : 'a';
    if (!disc || (window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches)) { set(next); return; }
    disc.classList.remove('turn'); void disc.offsetWidth; disc.classList.add('turn');
    setTimeout(function () { set(next); }, 260);
  }
  if (location.hash === '#b') rec.setAttribute('data-side', 'b');
  Array.prototype.forEach.call(rec.querySelectorAll('[data-flip]'), function (el) { el.addEventListener('click', flip); });
})();
