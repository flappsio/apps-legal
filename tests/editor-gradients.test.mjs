import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CROSSHAIR_GRADIENT_IDS } from '../src/lib/crosshairGradients.ts';
import { createLayer, parseProject, projectSvg } from '../src/lib/crosshairEditor.ts';

const projectWith = (layer) => ({
  version: 1, id: 'test', name: 'Gradient test', width: 256, height: 256, layers: [layer],
});

test('free Android gradients round-trip and render on a horizontal line', () => {
  assert.equal(CROSSHAIR_GRADIENT_IDS.length, 8);
  for (const gradient of CROSSHAIR_GRADIENT_IDS) {
    const layer = { ...createLayer('line', 'Line'), id: 'test-layer', gradient };
    const parsed = parseProject(JSON.parse(JSON.stringify(projectWith(layer))));
    assert.equal(parsed.layers[0].gradient, gradient);
    const svg = projectSvg(parsed);
    assert.match(svg, /<linearGradient id="([^"]+)" gradientUnits="userSpaceOnUse"/);
    const id = svg.match(/<linearGradient id="([^"]+)"/)[1];
    assert.ok(svg.includes(`stroke="url(#${id})"`));
  }
});

test('solid projects still render and unknown gradient identifiers are rejected', () => {
  const layer = createLayer('dot', 'Dot');
  assert.doesNotMatch(projectSvg(parseProject(projectWith(layer))), /linearGradient/);
  assert.throws(() => parseProject(projectWith({ ...layer, gradient: 'constructor' })), /Invalid gradient/);
});
