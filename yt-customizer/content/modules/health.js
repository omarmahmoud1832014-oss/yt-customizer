(function () {
  'use strict';
  // Structural anchors YouTube's layout must provide for the extension to work.
  // Surfaced in the popup so a layout change is visible instead of silently breaking things.
  YTX.register({
    name: 'health',
    apply() {},
    health() {
      const checks = [
        { name: 'App shell', selector: 'ytd-app' },
        { name: 'Top bar', selector: '#masthead' }
      ];
      if (location.pathname === '/') checks.push({ name: 'Home grid', selector: 'ytd-rich-grid-renderer' });
      if (location.pathname.startsWith('/watch')) checks.push({ name: 'Watch layout', selector: 'ytd-watch-flexy' });
      return checks.map((c) => ({ name: c.name, ok: !!document.querySelector(c.selector) }));
    }
  });
})();
