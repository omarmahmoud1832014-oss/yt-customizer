(async function () {
  'use strict';
  const { el, renderField } = YTXUI;
  const quick = document.getElementById('quick');
  const health = document.getElementById('health');

  document.getElementById('more').addEventListener('click', () => chrome.runtime.openOptionsPage());

  try {
    const settings = await YTXSettings.load();
    for (const f of YTXSettings.SCHEMA.filter((x) => x.quick)) {
      quick.append(renderField(f, settings[f.key], (k, v) => YTXSettings.save({ [k]: v })));
    }
  } catch (e) {
    quick.append(el('div', { className: 'status error', textContent: 'Could not load settings.' }));
  }

  function pill(ok, text) { return el('span', { className: 'pill ' + (ok ? 'ok' : 'bad'), textContent: text }); }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url || !tab.url.startsWith('https://www.youtube.com/')) {
      health.textContent = 'Open a YouTube tab to see layout status.';
    } else {
      const report = await chrome.tabs.sendMessage(tab.id, { type: 'ytx:health' });
      const bad = report.checks.filter((c) => !c.ok);
      const errs = Object.keys(report.moduleErrors);
      health.append(bad.length === 0 && errs.length === 0
        ? pill(true, 'Layout OK')
        : pill(false, 'Layout issue: ' + bad.map((c) => c.name).concat(errs).join(', ')));
    }
  } catch (e) {
    health.textContent = 'Reload the YouTube tab to activate the extension.';
  }
})();
