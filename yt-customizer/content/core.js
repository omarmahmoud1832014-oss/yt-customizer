/* Content-script core: module registry with per-module error isolation.
 * Lives in the extension's isolated world, so it never touches page globals. */
(function () {
  'use strict';
  const modules = [];
  const errors = {};
  let current = null;

  const YTX = {
    register(mod) { modules.push(mod); },
    get settings() { return current; },
    errors,
    runAll(settings) {
      current = settings;
      for (const m of modules) {
        try {
          m.apply(settings);
          delete errors[m.name];
        } catch (e) {
          errors[m.name] = String((e && e.message) || e);
          console.warn('[YTX] module failed:', m.name, e);
        }
      }
    },
    health() {
      const h = { page: location.pathname, checks: [], moduleErrors: Object.assign({}, errors) };
      for (const m of modules) {
        if (typeof m.health === 'function') {
          try { h.checks.push(...m.health(current)); } catch (e) { h.moduleErrors[m.name] = String(e && e.message || e); }
        }
      }
      return h;
    },
    // Helper: toggle a data attribute on <html> (CSS in content.css keys off these).
    flag(name, on) { document.documentElement.toggleAttribute('data-ytx-' + name, !!on); }
  };
  globalThis.YTX = YTX;
})();
