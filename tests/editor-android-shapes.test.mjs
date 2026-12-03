import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANDROID_CROSSHAIR_SHAPES, androidCrosshairPath } from '../src/lib/androidCrosshairShapes.ts';
import { createLayer, layerBounds, parseProject, projectSvg } from '../src/lib/crosshairEditor.ts';

test('Android palette shapes survive project import and render to export SVG', () => {
  const types = Object.keys(ANDROID_CROSSHAIR_SHAPES);
  assert.equal(types.length, 18);
  for (const type of types) {
    const layer = createLayer(type, type);
    const project = parseProject({
      version: 1, id: 'test', name: 'Android shape', width: 256, height: 256, layers: [layer],
    });
    assert.deepEqual(project.layers[0], { ...layer, groupId: undefined }, type);
    assert.ok(layerBounds(layer).width >= layer.size * 2, type);
    const svg = projectSvg(project);
    assert.match(svg, /<path d="M [^"]+"/, type);
    assert.doesNotMatch(svg, /NaN|Infinity/, type);
  }
});

test('arc sweep handles zero and a full circle', () => {
  assert.equal(androidCrosshairPath('arc', 20, 0), '');
  assert.match(androidCrosshairPath('arc', 20, 100), /A 20 20 .*A 20 20 .* Z/);
});
