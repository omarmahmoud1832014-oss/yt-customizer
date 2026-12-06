(function () {
  'use strict';
  const KEY = YTXSettings.STORAGE_KEY;

  YTXSettings.load()
    .then((s) => YTX.runAll(s))
    .catch((e) => console.warn('[YTX] could not load settings', e));

  // Live updates: no page reload needed when settings change.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[KEY]) YTX.runAll(YTXSettings.sanitize(changes[KEY].newValue));
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (sender.id !== chrome.runtime.id) return; // only our own extension pages
    if (msg && msg.type === 'ytx:health') sendResponse(YTX.health());
  });
})();
