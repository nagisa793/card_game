import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { inventory } from '../scripts/files.mjs';

test('the desktop build preserves every original game source, artwork and sound', async () => {
  const original = await inventory('dist'), output = await inventory('www');
  const baseline = JSON.parse(await readFile('VERIFY-SHA256.json', 'utf8')).files;
  for (const [file, hash] of Object.entries(original)) {
    assert.equal(hash, baseline['dist/' + file], file);
    if (file !== 'index.html') assert.equal(output[file], hash, file);
  }
  const html = await readFile('www/index.html', 'utf8');
  assert.match(html, /desktop\/render-bootstrap\.js/);
  assert.doesNotMatch(html, /<iframe|app\/mobile\.js|app\/viewport\.js|landscape\.css/);
});

test('menus retain original handlers and close before a game-start handler stops propagation', async () => {
  const dom = new JSDOM('<body><div class="top-bar"><div><button id="start">観戦</button><button id="undo" disabled>戻る</button></div></div><div id="battleStage"><nav class="boardDock"><button id="history">履歴</button></nav></div></body>', { url: 'https://test.invalid', runScripts: 'outside-only' });
  const w = dom.window, d = w.document;
  try {
    const start = d.getElementById('start'), history = d.getElementById('history');
    let starts = 0, histories = 0;
    start.addEventListener('click', event => { starts++; event.stopImmediatePropagation(); }, { capture: true });
    history.addEventListener('click', () => histories++);
    w.eval(await readFile('desktop/compact-controls.js', 'utf8'));
    const top = d.getElementById('desktopTopMenu'), bottom = d.getElementById('desktopBottomMenu');
    d.getElementById('desktopTopMenuToggle').click();
    d.getElementById('undo').click();
    assert.equal(top.hidden, false, 'disabled buttons must not close their panel');
    start.click();
    assert.equal(starts, 1);
    assert.equal(top.hidden, true);
    assert.equal(d.getElementById('start'), start);
    d.getElementById('desktopTopMenuToggle').click();
    d.getElementById('desktopBottomMenuToggle').click();
    assert.equal(top.hidden, true);
    assert.equal(bottom.hidden, false);
    history.click();
    assert.equal(histories, 1);
    assert.equal(bottom.hidden, true);
    assert.equal(d.getElementById('history'), history);
    d.getElementById('desktopTopMenuToggle').click();
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }));
    assert.equal(top.hidden, true);
    assert.equal(d.activeElement, d.getElementById('desktopTopMenuToggle'));
  } finally { w.close(); }
});
