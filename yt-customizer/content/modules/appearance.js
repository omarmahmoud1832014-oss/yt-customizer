(function () {
  'use strict';
  const root = () => document.documentElement;
  YTX.register({
    name: 'appearance',
    apply(s) {
      YTX.flag('square-thumbs', s.squareThumbs);

      if (s.accent) { root().style.setProperty('--ytx-accent', s.accent); YTX.flag('accent', true); }
      else { root().style.removeProperty('--ytx-accent'); YTX.flag('accent', false); }

      if (s.gridColumns) { root().style.setProperty('--ytx-cols', String(s.gridColumns)); YTX.flag('cols', true); }
      else { root().style.removeProperty('--ytx-cols'); YTX.flag('cols', false); }

      // customLogo is validated as a png/jpeg/webp base64 data URL by YTXSettings.sanitize.
      if (s.customLogo) { root().style.setProperty('--ytx-logo', 'url("' + s.customLogo + '")'); YTX.flag('logo', true); }
      else { root().style.removeProperty('--ytx-logo'); YTX.flag('logo', false); }
    },
    health(s) {
      return s.customLogo ? [{ name: 'Logo slot', selector: 'ytd-topbar-logo-renderer a#logo' }]
        .map((c) => ({ name: c.name, ok: !!document.querySelector(c.selector) })) : [];
    }
  });
})();
