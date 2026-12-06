(function () {
  'use strict';
  const MAIN_VIDEO = '#movie_player video';
  let listening = false;

  function onLoadedMetadata(e) {
    const v = e.target;
    const s = YTX.settings;
    if (!s || !(v instanceof HTMLVideoElement) || !v.closest('#movie_player')) return; // ignore hover previews
    if (s.defaultSpeed !== 1) v.playbackRate = s.defaultSpeed;
  }

  YTX.register({
    name: 'playback',
    apply(s) {
      if (!listening) {
        // Media events don't bubble; capture on document catches player replacement for free.
        document.addEventListener('loadedmetadata', onLoadedMetadata, true);
        listening = true;
      }
      const v = document.querySelector(MAIN_VIDEO);
      if (v && s.defaultSpeed !== 1) v.playbackRate = s.defaultSpeed; // live feedback when changed
    },
    health() {
      if (!location.pathname.startsWith('/watch')) return [];
      return [{ name: 'Video player', ok: !!document.querySelector(MAIN_VIDEO) }];
    }
  });
})();
