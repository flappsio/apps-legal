import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHistory, editorHistoryReducer as reduce } from '../src/components/crossio/editor/editorHistory.ts';

const project = { version: 1, id: 'test', name: 'Draft', width: 256, height: 256, layers: [{ id: 'shape', x: 0, y: 0 }] };
const move = (x, commit) => ({ type: 'edit', value: p => ({ ...p, layers: p.layers.map(layer => ({ ...layer, x })) }), commit });

test('drag is one undo step even when pointer-up repeats the last coordinates', () => {
  let history = createHistory(project);
  for (let x = 1; x <= 20; x++) history = reduce(history, move(x, false));
  history = reduce(history, move(20, true));
  assert.equal(history.past.length, 1);
  history = reduce(history, { type: 'undo' });
  assert.equal(history.present.layers[0].x, 0);
  history = reduce(history, { type: 'redo' });
  assert.equal(history.present.layers[0].x, 20);
});

test('cancelled pointer capture commits the last visible position', () => {
  let history = reduce(createHistory(project), move(12, false));
  history = reduce(history, { type: 'edit', value: p => p, commit: true });
  assert.equal(reduce(history, { type: 'undo' }).present.layers[0].x, 0);
  assert.equal(history.present.layers[0].x, 12);
});

test('history stays valid after more than 50 changes', () => {
  let history = createHistory(project);
  for (let x = 1; x <= 75; x++) history = reduce(history, move(x));
  assert.equal(history.past.length, 50);
  for (let i = 0; i < 50; i++) history = reduce(history, { type: 'undo' });
  assert.equal(history.present.layers[0].x, 25);
  for (let i = 0; i < 50; i++) history = reduce(history, { type: 'redo' });
  assert.equal(history.present.layers[0].x, 75);
});

test('a new edit after undo discards the old redo branch', () => {
  let history = reduce(reduce(createHistory(project), move(1)), move(2));
  history = reduce(history, { type: 'undo' });
  history = reduce(history, move(3));
  assert.equal(history.future.length, 0);
  assert.equal(reduce(history, { type: 'redo' }).present.layers[0].x, 3);
});

test('a drag returning to its start preserves redo without adding an undo step', () => {
  let history = reduce(createHistory(project), move(10));
  history = reduce(history, { type: 'undo' });
  history = reduce(history, move(5, false));
  history = reduce(history, move(0, true));
  assert.equal(history.past.length, 0);
  assert.equal(reduce(history, { type: 'redo' }).present.layers[0].x, 10);
});

test('opening another design clears history without changing the previous object', () => {
  let history = reduce(createHistory(project), move(10));
  const next = { ...project, id: 'other', name: 'Other design' };
  history = reduce(history, { type: 'reset', project: next });
  assert.deepEqual(history.past, []);
  assert.deepEqual(history.future, []);
  assert.equal(reduce(history, { type: 'undo' }).present.id, 'other');
  assert.equal(project.layers[0].x, 0);
});
