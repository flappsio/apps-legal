import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrangeLayers, createLayer, createProject, updateLayers } from '../src/lib/crosshairEditor.ts';
import { createHistory, editorHistoryReducer } from '../src/components/crossio/editor/editorHistory.ts';

test('batch edits all selected unlocked layers in one undo step', () => {
  const line = createLayer('line', 'Line');
  const dot = createLayer('dot', 'Dot');
  const locked = { ...createLayer('ring', 'Locked ring'), locked: true };
  const other = createLayer('rectangle', 'Unselected');
  const project = createProject('Batch edit', [line, dot, locked, other]);
  const edit = editorHistoryReducer(createHistory(project), {
    type: 'edit',
    value: current => updateLayers(current, [line.id, dot.id, locked.id], { color: '#ffffff', opacity: 0.5 }),
  });

  assert.deepEqual(edit.present.layers, [
    { ...line, color: '#ffffff', opacity: 0.5 },
    { ...dot, color: '#ffffff', opacity: 0.5 },
    locked,
    other,
  ]);
  assert.equal(edit.past.length, 1);
  assert.equal(editorHistoryReducer(edit, { type: 'undo' }).present, project);
});

test('batch layer ordering preserves the selected layers’ relative order', () => {
  const a = createLayer('line', 'A');
  const b = createLayer('dot', 'B');
  const c = createLayer('ring', 'C');
  const d = { ...createLayer('dot', 'D'), locked: true };
  const e = createLayer('line', 'E');
  const project = createProject('Ordering', [a, b, c, d, e]);
  const selected = [d.id, b.id, a.id];

  assert.deepEqual(arrangeLayers(project, selected, 1).layers, [c, a, b, d, e]);
  assert.deepEqual(arrangeLayers(project, selected, 'front').layers, [c, d, e, a, b]);
  const fromFront = arrangeLayers(project, selected, 'front');
  assert.deepEqual(arrangeLayers(fromFront, selected, -1).layers, [c, d, a, b, e]);
  assert.deepEqual(arrangeLayers(fromFront, selected, 'back').layers, [a, b, c, d, e]);
});
