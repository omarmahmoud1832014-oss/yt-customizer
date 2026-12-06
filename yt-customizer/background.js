'use strict';
importScripts('shared/settings.js');

// First install and upgrades: make sure stored settings match the schema.
chrome.runtime.onInstalled.addListener(async () => {
  try {
    const r = await chrome.storage.local.get(YTXSettings.STORAGE_KEY);
    await chrome.storage.local.set({ [YTXSettings.STORAGE_KEY]: YTXSettings.sanitize(r[YTXSettings.STORAGE_KEY]) });
  } catch (e) {
    console.warn('[YTX] could not initialise settings', e);
  }
});
