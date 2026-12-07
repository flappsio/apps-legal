import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLayer, createProject } from '../src/lib/crosshairEditor.ts';
import { canReorderLayerSelection, getLayerStack, reorderLayerRows, reorderLayerSelection } from '../src/components/crossio/editor/layerStack.ts';

const layer = (id, groupId, locked = false) => ({ ...createLayer('dot', id), id, groupId, locked });

test('layers appear front to back with groups represented by one expandable row', () => {
  const layers = [layer('back', 'group'), layer('middle'), layer('front', 'group')];
  const [group, single] = getLayerStack(layers);
  assert.equal(group.key, 'group:group');
  assert.deepEqual(group.children.map(row => row.key), ['layer:front', 'layer:back']);
  assert.equal(single.key, 'layer:middle');
  assert.deepEqual(layers.map(item => item.id), ['back', 'middle', 'front']);
});

test('moving top-level rows preserves group membership and internal stacking', () => {
  const layers = [layer('a'), layer('b', 'group'), layer('c', 'group'), layer('d'), layer('e')];
  const project = createProject('Stack', layers);
  const next = reorderLayerRows(project, ['group:group', 'layer:d'], 'layer:a', 'after');
  assert.deepEqual(next.layers, [layers[1], layers[2], layers[3], layers[0], layers[4]]);
  assert.equal(reorderLayerRows(next, ['group:group', 'layer:d'], 'layer:a', 'after'), next);
});

test('moving a child uses its group slots, keeps it in the group, and respects locks', () => {
  const layers = [layer('a', 'group'), layer('b'), layer('c', 'group'), layer('d', 'group', true)];
  const project = createProject('Stack', layers);
  const next = reorderLayerRows(project, ['layer:a'], 'layer:c', 'before');
  assert.deepEqual(next.layers, [layers[2], layers[1], layers[0], layers[3]]);
  assert.equal(reorderLayerRows(project, ['layer:a'], 'layer:b', 'before'), project);
  assert.equal(reorderLayerRows(project, ['layer:d'], 'layer:c', 'after'), project);
  assert.equal(reorderLayerRows(project, ['group:group'], 'layer:b', 'after'), project);
});

test('position controls move whole groups across sibling rows and children within their group', () => {
  const layers = [layer('behind'), layer('bottom', 'group'), layer('top', 'group'), layer('front')];
  const project = createProject('Stack', layers);
  assert.equal(canReorderLayerSelection(layers, ['front'], 1), true);
  assert.deepEqual(reorderLayerSelection(project, ['front'], 1).layers, [layers[0], layers[3], layers[1], layers[2]]);
  assert.deepEqual(reorderLayerSelection(project, ['bottom', 'top'], -1).layers, [layers[0], layers[3], layers[1], layers[2]]);
  assert.equal(canReorderLayerSelection(layers, ['bottom'], 1), false);
  assert.deepEqual(reorderLayerSelection(project, ['bottom'], -1).layers, [layers[0], layers[2], layers[1], layers[3]]);
});
