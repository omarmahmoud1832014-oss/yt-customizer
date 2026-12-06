/* Settings schema, validation and storage. Works in content scripts, pages,
 * the service worker (importScripts) and Node (tests). */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'ytxSettings';
  const EXPORT_FORMAT = 1;
  const MAX_LOGO_CHARS = 200 * 1024;
  const MAX_IMPORT_CHARS = 400 * 1024;

  const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3].map((v) => ({ value: v, label: v + '×' }));

  const GROUPS = [
    { id: 'declutter', title: 'Declutter' },
    { id: 'appearance', title: 'Appearance' },
    { id: 'playback', title: 'Playback & keyboard' }
  ];

  // Single source of truth: every control in the popup/options is generated
  // from this list, and every key must be consumed by a content module.
  const SCHEMA = [
    { key: 'hideShorts', group: 'declutter', type: 'boolean', default: false, quick: true,
      label: 'Hide Shorts', hint: 'Shelves, sidebar entry, and Shorts inside feeds and search.' },
    { key: 'hideComments', group: 'declutter', type: 'boolean', default: false, quick: true,
      label: 'Hide comments', hint: 'Removes the comments section on watch pages.' },
    { key: 'hideRelated', group: 'declutter', type: 'boolean', default: false, quick: true,
      label: 'Hide suggested videos', hint: 'Removes the “up next” list beside the player.' },
    { key: 'hideEndCards', group: 'declutter', type: 'boolean', default: false,
      label: 'Hide end cards', hint: 'Hides player cards and end-screen suggestions.' },
    { key: 'hideChips', group: 'declutter', type: 'boolean', default: false,
      label: 'Hide filter chips', hint: 'Hides the topic chips bar above feeds.' },
    { key: 'hideHomeFeed', group: 'declutter', type: 'boolean', default: false,
      label: 'Hide home feed', hint: 'Leaves the home page empty (search still works).' },

    { key: 'accent', group: 'appearance', type: 'color', default: '',
      label: 'Accent color', hint: 'Replaces the red of the progress bar and resume markers.' },
    { key: 'squareThumbs', group: 'appearance', type: 'boolean', default: false,
      label: 'Square thumbnails', hint: 'Removes rounded corners from thumbnails (best effort).' },
    { key: 'gridColumns', group: 'appearance', type: 'enum', default: 0,
      options: [{ value: 0, label: 'Automatic' }, { value: 3, label: '3' }, { value: 4, label: '4' },
                { value: 5, label: '5' }, { value: 6, label: '6' }],
      label: 'Videos per row', hint: 'Home and subscriptions grid.' },
    { key: 'customLogo', group: 'appearance', type: 'image', default: '', optionsOnly: true,
      label: 'Custom logo', hint: 'PNG, JPEG or WebP up to 140 KB. Stored locally only.' },

    { key: 'defaultSpeed', group: 'playback', type: 'enum', default: 1, quick: true, options: SPEEDS,
      label: 'Default speed', hint: 'Applied when a video loads.' },
    { key: 'speedStep', group: 'playback', type: 'enum', default: 0.25,
      options: [{ value: 0.05, label: '0.05×' }, { value: 0.1, label: '0.1×' }, { value: 0.25, label: '0.25×' }],
      label: 'Shortcut speed step', hint: 'Step used by the ] and [ keys.' },
    { key: 'shortcuts', group: 'playback', type: 'boolean', default: true,
      label: 'Keyboard shortcuts', hint: ']  faster,  [  slower,  \\  reset to default speed.' }
  ];

  function isValid(field, v) {
    switch (field.type) {
      case 'boolean': return typeof v === 'boolean';
      case 'enum': return field.options.some((o) => o.value === v);
      case 'color': return typeof v === 'string' && (v === '' || /^#[0-9a-fA-F]{6}$/.test(v));
      case 'image':
        return typeof v === 'string' && (v === '' ||
          (v.length <= MAX_LOGO_CHARS && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v)));
      default: return false;
    }
  }

  function defaults() {
    const out = {};
    for (const f of SCHEMA) out[f.key] = f.default;
    return out;
  }

  // Builds a fresh object from the schema only: unknown keys (including
  // __proto__/constructor) can never be copied through.
  function sanitize(raw) {
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const out = {};
    for (const f of SCHEMA) {
      const has = Object.prototype.hasOwnProperty.call(src, f.key);
      out[f.key] = has && isValid(f, src[f.key]) ? src[f.key] : f.default;
    }
    return out;
  }

  function exportJson(settings) {
    return JSON.stringify({ ytxFormat: EXPORT_FORMAT, settings: sanitize(settings) }, null, 2);
  }

  function parseImport(text) {
    if (typeof text !== 'string' || text.length === 0) return { ok: false, error: 'The file is empty.' };
    if (text.length > MAX_IMPORT_CHARS) return { ok: false, error: 'The file is too large.' };
    let data;
    try { data = JSON.parse(text); } catch (e) { return { ok: false, error: 'The file is not valid JSON.' }; }
    if (!data || typeof data !== 'object' || data.ytxFormat !== EXPORT_FORMAT ||
        !data.settings || typeof data.settings !== 'object' || Array.isArray(data.settings)) {
      return { ok: false, error: 'This is not a YT Customizer settings file.' };
    }
    return { ok: true, settings: sanitize(data.settings) };
  }

  // ---- storage (browser only) ----
  async function load() {
    const r = await chrome.storage.local.get(STORAGE_KEY);
    return sanitize(r[STORAGE_KEY]);
  }
  async function save(partial) {
    const merged = sanitize(Object.assign({}, await load(), partial));
    await chrome.storage.local.set({ [STORAGE_KEY]: merged });
    return merged;
  }
  async function replaceAll(settings) {
    const clean = sanitize(settings);
    await chrome.storage.local.set({ [STORAGE_KEY]: clean });
    return clean;
  }
  async function reset() { return replaceAll(defaults()); }

  const api = { STORAGE_KEY, EXPORT_FORMAT, MAX_LOGO_CHARS, GROUPS, SCHEMA, defaults, sanitize, isValid,
                exportJson, parseImport, load, save, replaceAll, reset };
  root.YTXSettings = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
