(function () {
  'use strict';
  let attached = false;
  let toast = null;
  let toastTimer = 0;

  function showToast(text) {
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'ytx-toast';
      toast.setAttribute('role', 'status');
      document.documentElement.appendChild(toast);
    }
    toast.textContent = text;
    toast.setAttribute('data-show', '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.removeAttribute('data-show'), 1200);
  }

  function isTyping(t) {
    if (!(t instanceof Element)) return false;
    return t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
  }

  function onKeyDown(e) {
    const s = YTX.settings;
    if (!s || !s.shortcuts || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
    if (e.key !== ']' && e.key !== '[' && e.key !== '\\') return;
    const v = document.querySelector('#movie_player video');
    if (!v) return;
    let rate = v.playbackRate;
    if (e.key === ']') rate += s.speedStep;
    else if (e.key === '[') rate -= s.speedStep;
    else rate = s.defaultSpeed;
    rate = Math.min(4, Math.max(0.25, Math.round(rate * 100) / 100));
    v.playbackRate = rate;
    showToast(rate + '×');
  }

  YTX.register({
    name: 'shortcuts',
    apply(s) {
      if (s.shortcuts && !attached) { document.addEventListener('keydown', onKeyDown, true); attached = true; }
      if (!s.shortcuts && attached) { document.removeEventListener('keydown', onKeyDown, true); attached = false; }
    }
  });
})();
