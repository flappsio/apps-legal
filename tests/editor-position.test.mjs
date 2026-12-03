import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { moveLayerPositions, parseProject, projectSvg } from '../src/lib/crosshairEditor.ts';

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
