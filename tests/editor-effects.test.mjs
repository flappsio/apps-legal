import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLayer, layerSvg } from '../src/lib/crosshairEditor.ts';

test('a high-blur thick ring has room for its stroke and both effects', () => {
  const ring = {
    ...createLayer('ring', 'Ring'),
    radius: 45,
    thickness: 48,
    outlineWidth: 8,
    hasNeon: true,
    neonBlur: 64,
    hasShadow: true,
    shadowBlur: 40,
  };
  const svg = layerSvg(ring);
  const region = svg.match(/filterUnits="userSpaceOnUse"\s+x="(-?\d+)" y="(-?\d+)"\s+width="(\d+)" height="(\d+)"/);
  assert.ok(region);
  const [x, y, width, height] = region.slice(1).map(Number);
  const extent = 45 + 48 / 2 + 8 + 3 * (64 / 2 + 40 / 2);
  assert.ok(x <= -extent && y <= -extent);
  assert.ok(x + width >= extent && y + height >= extent);
});

test('a horizontal line can display an effect without requiring a two-dimensional geometric bounding box', () => {
  const line = { ...createLayer('line', 'Line'), hasNeon: true };
  assert.match(layerSvg(line), /filterUnits="userSpaceOnUse"/);
  assert.match(layerSvg(line), /<feDropShadow/);
});
