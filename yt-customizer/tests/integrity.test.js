'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../shared/settings.js');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('manifest is MV3 with minimal permissions', () => {
  assert.strictEqual(manifest.manifest_version, 3);
  assert.deepStrictEqual(manifest.permissions, ['storage']);
  assert.deepStrictEqual(manifest.host_permissions, ['https://www.youtube.com/*']);
});

test('every file referenced by the manifest exists', () => {
  const files = [manifest.background.service_worker, manifest.action.default_popup, manifest.options_ui.page,
    ...Object.values(manifest.icons)];
  for (const cs of manifest.content_scripts) files.push(...cs.js, ...cs.css);
  for (const f of files) assert.ok(fs.existsSync(path.join(root, f)), 'missing ' + f);
});

test('HTML pages reference existing scripts and styles', () => {
  for (const page of ['popup/popup.html', 'options/options.html']) {
    const html = read(page);
    for (const m of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
      assert.ok(fs.existsSync(path.join(root, path.dirname(page), m[1])), page + ' -> ' + m[1]);
    }
  }
});

test('no dead settings: every schema key is consumed by a content module', () => {
  const code = ['declutter', 'appearance', 'playback', 'shortcuts']
    .map((m) => read('content/modules/' + m + '.js')).join('\n');
  for (const f of S.SCHEMA) assert.ok(code.includes(f.key), 'unused setting: ' + f.key);
});

test('every data-ytx flag set by modules has a matching CSS rule', () => {
  const css = read('content/content.css');
  const code = ['declutter', 'appearance'].map((m) => read('content/modules/' + m + '.js')).join('\n');
  const flags = new Set([...code.matchAll(/'((?:hide-|square-|accent|cols|logo)[a-z-]*)'/g)].map((m) => m[1]));
  assert.ok(flags.size >= 9);
  for (const flag of flags) assert.ok(css.includes('data-ytx-' + flag), 'no CSS for ' + flag);
});

test('no unsafe code patterns in extension sources', () => {
  const dirs = ['shared', 'content', 'content/modules', 'ui', 'popup', 'options'];
  for (const d of dirs) for (const f of fs.readdirSync(path.join(root, d))) {
    if (!f.endsWith('.js')) continue;
    const src = read(d + '/' + f);
    assert.ok(!/\beval\s*\(|new Function\s*\(|\.innerHTML\s*=|document\.write\s*\(/.test(src), 'unsafe pattern in ' + d + '/' + f);
  }
});
