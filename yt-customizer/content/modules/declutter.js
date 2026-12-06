(function () {
  'use strict';
  const FLAGS = {
    hideShorts: 'hide-shorts',
    hideComments: 'hide-comments',
    hideRelated: 'hide-related',
    hideEndCards: 'hide-end-cards',
    hideChips: 'hide-chips',
    hideHomeFeed: 'hide-home-feed'
  };
  YTX.register({
    name: 'declutter',
    apply(s) { for (const k of Object.keys(FLAGS)) YTX.flag(FLAGS[k], s[k]); }
  });
})();
