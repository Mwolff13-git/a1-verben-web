import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MAX_BACKUP_BYTES, attachBackup, createBackup, readBackup} from '../modules/v18-backup.js';

const example = {
  completed: ['lernen:3'], attempts: [{id: 'conj:3', correct: true}],
  cursors: {lernen: 7, ueben: 4}, snapshots: [{mode: 'gap', index: 2, answer: 'möchte'}],
};
const at = new Date('2026-12-19T03:04:05.000Z');
function validate(data) {
  const keys = Object.keys(data).sort().join(',');
  if (keys !== 'attempts,completed,cursors,snapshots' ||
      ![data.attempts, data.completed, data.snapshots].every(Array.isArray) ||
      !data.cursors || Object.keys(data.cursors).sort().join(',') !== 'lernen,ueben') throw Error('host schema');
  return {
    state: structuredClone(data),
    summary: {completed: data.completed.length, attempts: data.attempts.length,
      cursors: Object.keys(data.cursors).length, snapshots: data.snapshots.length},
  };
}
const backup = () => createBackup(example, validate, at);
const json = () => backup().json;

test('round trip both cursor positions, attempts, and mid-round snapshot', () => {
  assert.equal(backup().filename, 'a1-verben-lernstand-2026-12-19.json');
  assert.deepEqual(readBackup('\uFEFF' + json(), validate), {
    state: example, exportedAt: at.toISOString(), summary: {completed: 1, attempts: 1, cursors: 2, snapshots: 1},
  });
});
test('reject invalid envelope/date/version and UTF-8 limit', () => {
  for (const patch of [{format: 'other'}, {version: 2}, {exportedAt: '2026-02-31T00:00:00.000Z'},
    {extra: {}}, {payload: null}, {payload: []}]) {
    assert.throws(() => readBackup(JSON.stringify({...JSON.parse(json()), ...patch}), validate));
  }
  assert.throws(() => readBackup('{', validate));
  assert.throws(() => readBackup('中'.repeat(Math.ceil(MAX_BACKUP_BYTES / 3)), validate), /too large/);
});
test('block dangerous keys before host callback; enforce exact host fields', () => {
  let called = 0;
  for (const key of ['__proto__', 'constructor', 'prototype']) {
    const injected = json().replace('"correct":true', '"correct":true,"' + key + '":{}');
    assert.throws(() => readBackup(injected, () => { called++; }));
  }
  assert.equal(called, 0);
  assert.equal(Object.prototype.polluted, undefined);
  assert.throws(() => createBackup({...example, random: 'x'}, validate), /host schema/);
  assert.throws(() => readBackup(json(), () => ({state: example, summary: {completed: 1}})), /summary/);
});

// Narrow DOM double: event order and state only, not a Safari rendering/download claim.
function fixture({reject = false, afterError = false} = {}) {
  const seen = {applied: [], after: 0, downloads: []};
  const configure = {defaultView: {
    URL: {createObjectURL: () => 'blob:sample', revokeObjectURL() {}},
    setTimeout() {},
  }};
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.ownerDocument = configure; this.style = {}; }
    appendChild(el) { this.children.push(el); el.parent = this; }
    setAttribute() {}
    set textContent(s) { this.text = s; this.children = []; }
    get textContent() { return (this.text || '') + this.children.map(el => el.textContent).join(''); }
    addEventListener(name, fn) { this.events[name] = fn; }
    click() { if (this.tag === 'a') seen.downloads.push(this.download); return this.events.click?.(); }
    focus() { configure.focused = this; }
    remove() { this.parent.children = this.parent.children.filter(el => el !== this); }
  }
  configure.createElement = tag => new Element(tag);
  const mount = new Element('div');
  const options = {mount, read: () => example, validate,
    apply: state => { if (reject) throw Error('storage'); seen.applied.push(state); },
    after: () => { seen.after++; if (afterError) throw Error('render'); }};
  const handle = attachBackup(options);
  assert.equal(attachBackup(options), handle);
  const box = mount.children[0];
  const [row, status, preview] = box.children;
  const [save, choose, input] = row.children;
  const [cancel, accept] = preview.children.at(-1).children;
  function select(text = json, size = 123) {
    input.files = [{size, text}];
    return input.events.change();
  }
  return {handle, box, status, preview, save, choose, select, cancel, accept, seen};
}
test('export, preview, cancellation, confirmed import, and no double import', async () => {
  const f = fixture();
  assert.equal(f.preview.hidden, true);
  f.save.click();
  assert.match(f.seen.downloads[0], /^a1-verben-lernstand-\d{4}-\d\d-\d\d\.json$/);
  await f.select();
  assert.equal(f.preview.hidden, false);
  assert.match(f.preview.textContent, /Gespeicherte Positionen: 2/);
  assert.match(f.preview.textContent, /两份进度不会合并/);
  assert.equal(f.seen.applied.length, 0);
  f.cancel.click();
  f.accept.click();
  assert.equal(f.seen.applied.length, 0);
  await f.select();
  f.accept.click();
  f.accept.click();
  assert.deepEqual(f.seen.applied, [example]);
  assert.equal(f.seen.after, 1);
});
test('invalid/oversize/superseded selection cannot mutate; storage and render failures differ', async () => {
  const f = fixture();
  await f.select(() => '{');
  assert.equal(f.preview.hidden, true);
  f.accept.click();
  let read = false;
  await f.select(() => { read = true; return json(); }, MAX_BACKUP_BYTES + 1);
  assert.equal(read, false);
  let resolve;
  const pending = f.select(() => new Promise(r => { resolve = r; }));
  f.choose.click();
  await f.select(() => '{');
  resolve(json());
  await pending;
  assert.equal(f.preview.hidden, true);
  assert.deepEqual(f.seen.applied, []);
  const rejected = fixture({reject: true});
  await rejected.select();
  rejected.accept.click();
  assert.match(rejected.status.textContent, /Speichern fehlgeschlagen/);
  assert.equal(rejected.seen.after, 0);
  const saved = fixture({afterError: true});
  await saved.select();
  saved.accept.click();
  assert.match(saved.status.textContent, /Lernstand gespeichert/);
  assert.deepEqual(saved.seen.applied, [example]);
});
