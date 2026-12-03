import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createLayer, createProject, parseProject } from '../src/lib/crosshairEditor.ts';
import { buildCrossioAppLink, CROSSIO_APP_IMPORT_URL } from '../src/lib/crosshairAppLink.ts';

function fromBase64Url(encoded) {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (encoded.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

test('encodes mobile-import fixture into a compact gzip App Link', async () => {
  const fixture = parseProject(
    JSON.parse(readFileSync(new URL('./fixtures/mobile-import.crossio.json', import.meta.url), 'utf8')),
  );

  const urlString = await buildCrossioAppLink(fixture);
  assert.ok(urlString.startsWith(`${CROSSIO_APP_IMPORT_URL}?v=1&`));

  const parsedUrl = new URL(urlString);
  const z = parsedUrl.searchParams.get('z');
  const d = parsedUrl.searchParams.get('d');
  assert.ok(z || d, 'App Link should contain z or d payload parameter');

  const jsonBuffer = z ? gunzipSync(fromBase64Url(z)) : fromBase64Url(d);
  const decoded = JSON.parse(jsonBuffer.toString('utf8'));

  assert.equal(decoded.version, 1);
  assert.equal(decoded.name, 'Crossio mobile import fixture');
  assert.equal(decoded.layers.length, 3);
  assert.deepEqual(
    { x: decoded.layers[0].x, y: decoded.layers[0].y, rotation: decoded.layers[0].rotation, length: decoded.layers[0].length },
    { x: -21, y: 12, rotation: 30, length: 32 },
  );
  assert.equal(decoded.layers[1].radius, 18);
  assert.equal(decoded.layers[2].radius, 3);
});

test('omits hidden layers and rejects projects with no visible layers', async () => {
  const visible = createLayer('dot', 'Visible dot');
  const hidden = { ...createLayer('ring', 'Hidden ring'), visible: false };
  const project = createProject('Mixed', [visible, hidden]);

  const url = new URL(await buildCrossioAppLink(project));
  const z = url.searchParams.get('z');
  const d = url.searchParams.get('d');
  const decoded = JSON.parse((z ? gunzipSync(fromBase64Url(z)) : fromBase64Url(d)).toString('utf8'));
  assert.equal(decoded.layers.length, 1);
  assert.equal(decoded.layers[0].type, 'dot');

  const allHidden = createProject('Hidden only', [hidden]);
  await assert.rejects(() => buildCrossioAppLink(allHidden), /No visible layers/);
});
