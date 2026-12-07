import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLayer, moveLayerPositions, parseProject, projectSvg, snapLayerDrag } from '../src/lib/crosshairEditor.ts';

test('group movement preserves fractional relative positions when snapping', () => {
  const layers = [{ id: 'a', x: 0.25, y: 4.5 }, { id: 'b', x: 0.75, y: 8.25 }];
  assert.deepEqual(moveLayerPositions(layers, 1.8, -2.2, true), [
    { id: 'a', x: 2.25, y: 2.5 }, { id: 'b', x: 2.75, y: 6.25 },
  ]);
});

test('group movement stops at the edge without compressing the selection', () => {
  const layers = [{ id: 'a', x: 100, y: -126 }, { id: 'b', x: 120, y: -110 }];
  assert.deepEqual(moveLayerPositions(layers, 30, -40, false), [
    { id: 'a', x: 108, y: -128 }, { id: 'b', x: 128, y: -112 },
  ]);
});

test('mobile import fixture keeps its centered coordinates and rotation in SVG', () => {
  const project = parseProject(JSON.parse(readFileSync(new URL('./fixtures/mobile-import.crossio.json', import.meta.url), 'utf8')));
  assert.match(projectSvg(project), /viewBox="-128 -128 256 256"/);
  assert.match(projectSvg(project), /translate\(-21 12\) rotate\(30\)/);
});

test('smart snap locks onto canvas center and emits full-axis center guides', () => {
  const dot = { ...createLayer('dot', 'Dot'), x: 10, y: -10 };
  const result = snapLayerDrag([dot], [], -8, 12, true, 4);
  assert.deepEqual(result.moves, [{ id: dot.id, x: 0, y: 0 }]);
  assert.equal(result.guides.length, 2);
  assert.deepEqual(result.guides[0], { axis: 'x', position: 0, from: -128, to: 128, kind: 'center' });
  assert.deepEqual(result.guides[1], { axis: 'y', position: 0, from: -128, to: 128, kind: 'center' });
});

test('smart snap aligns to other visible layers and ignores hidden layers', () => {
  const dot = { ...createLayer('dot', 'Dot'), x: 0, y: 0 };
  const visibleTarget = { ...createLayer('ring', 'Ring'), x: 40, y: 30 };
  const hiddenTarget = { ...createLayer('dot', 'Hidden'), x: 20, y: 20, visible: false };

  const snapped = snapLayerDrag([dot], [visibleTarget, hiddenTarget], 38, -25, true, 4);
  assert.deepEqual(snapped.moves, [{ id: dot.id, x: 40, y: -25 }]);
  assert.equal(snapped.guides.length, 1);
  assert.equal(snapped.guides[0].axis, 'x');
  assert.equal(snapped.guides[0].position, 40);
  assert.equal(snapped.guides[0].kind, 'layer');

  const free = snapLayerDrag([dot], [visibleTarget], 38.25, -25.4, false, 4);
  assert.deepEqual(free.moves, [{ id: dot.id, x: 38.25, y: -25.4 }]);
  assert.deepEqual(free.guides, []);
});
