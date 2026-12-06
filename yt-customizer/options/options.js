(async function () {
  'use strict';
  const { el, renderField } = YTXUI;
  const S = YTXSettings;
  const MAX_LOGO_FILE_BYTES = 140 * 1024;
  const groupsEl = document.getElementById('groups');
  const statusEl = document.getElementById('status');

  function say(text, kind) { statusEl.textContent = text; statusEl.className = 'status' + (kind ? ' ' + kind : ''); }

  async function persist(key, value) {
    try { await S.save({ [key]: value }); say('Saved.', 'ok'); }
    catch (e) { say('Could not save: ' + (e && e.message || e), 'error'); }
  }

  function renderLogo(field, value) {
    const preview = el('img', { className: 'logo-preview', alt: 'Custom logo preview', hidden: !value });
    if (value) preview.src = value;
    const file = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
    const clear = el('button', { type: 'button', textContent: 'Remove' });
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { say('Use a PNG, JPEG or WebP image.', 'error'); return; }
      if (f.size > MAX_LOGO_FILE_BYTES) { say('Image is larger than 140 KB.', 'error'); return; }
      const r = new FileReader();
      r.onload = () => {
        if (!S.isValid(field, r.result)) { say('That image could not be used.', 'error'); return; }
        preview.src = r.result; preview.hidden = false;
        persist(field.key, r.result);
      };
      r.onerror = () => say('Could not read the file.', 'error');
      r.readAsDataURL(f);
    });
    clear.addEventListener('click', () => { preview.hidden = true; preview.removeAttribute('src'); file.value = ''; persist(field.key, ''); });
    return el('div', { className: 'row', style: 'cursor:default' }, [
      el('span', { className: 'text' }, [
        el('span', { className: 'label', textContent: field.label }), el('br'),
        el('span', { className: 'hint', textContent: field.hint })
      ]), preview, file, clear
    ]);
  }

  function render(settings) {
    groupsEl.replaceChildren();
    for (const g of S.GROUPS) {
      groupsEl.append(el('h2', { textContent: g.title }));
      for (const f of S.SCHEMA.filter((x) => x.group === g.id)) {
        const node = f.type === 'image' ? renderLogo(f, settings[f.key]) : renderField(f, settings[f.key], persist);
        if (node) groupsEl.append(node);
      }
    }
  }

  try { render(await S.load()); } catch (e) { say('Could not load settings.', 'error'); }

  document.getElementById('export').addEventListener('click', async () => {
    const blob = new Blob([S.exportJson(await S.load())], { type: 'application/json' });
    const a = el('a', { href: URL.createObjectURL(blob), download: 'yt-customizer-settings.json' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    say('Settings exported.', 'ok');
  });

  const importFile = document.getElementById('importFile');
  document.getElementById('import').addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', async () => {
    const f = importFile.files && importFile.files[0];
    importFile.value = '';
    if (!f) return;
    if (f.size > 500 * 1024) { say('The file is too large.', 'error'); return; }
    const result = S.parseImport(await f.text());
    if (!result.ok) { say(result.error, 'error'); return; }
    render(await S.replaceAll(result.settings));
    say('Settings imported.', 'ok');
  });

  document.getElementById('reset').addEventListener('click', async () => {
    if (!confirm('Reset all settings to their defaults? Export first if you want a backup.')) return;
    render(await S.reset());
    say('Settings reset.', 'ok');
  });
})();
