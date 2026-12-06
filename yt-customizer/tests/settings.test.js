'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../shared/settings.js');

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

test('defaults are all valid and sanitize is idempotent', () => {
  const d = S.defaults();
  for (const f of S.SCHEMA) assert.ok(S.isValid(f, d[f.key]), f.key);
  assert.deepStrictEqual(S.sanitize(d), d);
});

test('sanitize falls back to defaults for garbage input', () => {
  for (const bad of [null, undefined, 5, 'x', [], [1, 2]]) assert.deepStrictEqual(S.sanitize(bad), S.defaults());
});

test('sanitize rejects wrong types and out-of-range enums', () => {
  const s = S.sanitize({ hideShorts: 'yes', defaultSpeed: 99, gridColumns: '4', accent: 'red', speedStep: 0.3 });
  assert.strictEqual(s.hideShorts, false);
  assert.strictEqual(s.defaultSpeed, 1);
  assert.strictEqual(s.gridColumns, 0);
  assert.strictEqual(s.accent, '');
  assert.strictEqual(s.speedStep, 0.25);
});

test('sanitize keeps valid values', () => {
  const s = S.sanitize({ hideShorts: true, defaultSpeed: 1.5, gridColumns: 5, accent: '#12abEF', customLogo: PNG });
  assert.strictEqual(s.hideShorts, true);
  assert.strictEqual(s.defaultSpeed, 1.5);
  assert.strictEqual(s.gridColumns, 5);
  assert.strictEqual(s.accent, '#12abEF');
  assert.strictEqual(s.customLogo, PNG);
});

test('logo accepts only png/jpeg/webp base64 data URLs within the size cap', () => {
  const f = S.SCHEMA.find((x) => x.key === 'customLogo');
  assert.ok(S.isValid(f, 'data:image/jpeg;base64,/9j/4AAQ'));
  assert.ok(!S.isValid(f, 'data:image/svg+xml;base64,PHN2Zz4='));
  assert.ok(!S.isValid(f, 'https://example.com/logo.png'));
  assert.ok(!S.isValid(f, 'data:image/png;base64,AAAA") ; background:url(x'));
  assert.ok(!S.isValid(f, 'data:image/png;base64,' + 'A'.repeat(S.MAX_LOGO_CHARS)));
});

test('prototype pollution payloads never reach the output', () => {
  const evil = JSON.parse('{"__proto__":{"polluted":true},"constructor":{"x":1},"hideShorts":true}');
  const s = S.sanitize(evil);
  assert.strictEqual(({}).polluted, undefined);
  assert.strictEqual(s.polluted, undefined);
  assert.deepStrictEqual(Object.keys(s).sort(), S.SCHEMA.map((f) => f.key).sort());
  assert.strictEqual(s.hideShorts, true);
});

test('export/import round trip', () => {
  const original = S.sanitize({ hideComments: true, defaultSpeed: 2, customLogo: PNG });
  const r = S.parseImport(S.exportJson(original));
  assert.ok(r.ok);
  assert.deepStrictEqual(r.settings, original);
});

test('import rejects bad files', () => {
  assert.strictEqual(S.parseImport('').ok, false);
  assert.strictEqual(S.parseImport('{nope').ok, false);
  assert.strictEqual(S.parseImport('{"settings":{}}').ok, false);
  assert.strictEqual(S.parseImport('{"ytxFormat":2,"settings":{}}').ok, false);
  assert.strictEqual(S.parseImport('{"ytxFormat":1,"settings":[]}').ok, false);
  assert.strictEqual(S.parseImport('x'.repeat(500 * 1024)).ok, false);
});

test('import sanitizes hostile values instead of trusting them', () => {
  const r = S.parseImport('{"ytxFormat":1,"settings":{"accent":"url(javascript:1)","hideShorts":true,"extra":1}}');
  assert.ok(r.ok);
  assert.strictEqual(r.settings.accent, '');
  assert.strictEqual(r.settings.hideShorts, true);
  assert.strictEqual(r.settings.extra, undefined);
});
