(function () {
  const root = document.documentElement;
  const KEY = 'luca.lang';
  const toggle = document.getElementById('lang');
  let lang = 'en';
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'zh' || saved === 'en') lang = saved;
  } catch (e) { /* storage blocked: stay on English */ }

  function setLang(next, save) {
    lang = next;
    root.setAttribute('data-lang', next);
    root.lang = next === 'zh' ? 'zh-Hans' : 'en';
    const title = root.getAttribute('data-title-' + next);
    if (title) document.title = title;
    if (toggle) toggle.textContent = next === 'zh' ? 'English' : '中文';
    if (save) {
      try { localStorage.setItem(KEY, next); } catch (e) { /* storage blocked */ }
    }
  }

  if (toggle) {
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      setLang(lang === 'zh' ? 'en' : 'zh', true);
    });
  }
  setLang(lang, false);
})();
