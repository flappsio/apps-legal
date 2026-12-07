import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createLayer, createProject, layerSvg, parseProject } from '../src/lib/crosshairEditor.ts';
import {
  buildCrossioAppLink,
  buildCrossioWebShareLink,
  CROSSIO_APP_IMPORT_URL,
  CROSSIO_WEB_EDITOR_URL,
  MAX_APP_LINK_ENCODED_CHARS,
  parseCrossioImportUrl,
  parseCrossioShareLink,
} from '../src/lib/crosshairAppLink.ts';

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
    {
      x: decoded.layers[0].x,
      y: decoded.layers[0].y,
      rotation: decoded.layers[0].rotation,
      length: decoded.layers[0].length,
      outlineWidth: decoded.layers[0].outlineWidth,
      outlineColor: decoded.layers[0].outlineColor,
    },
    { x: -21, y: 12, rotation: 30, length: 32, outlineWidth: 1, outlineColor: '#000000' },
  );
  assert.equal(decoded.layers[1].radius, 18);
  assert.equal(decoded.layers[1].outlineWidth, 1);
  assert.equal(decoded.layers[2].radius, 3);
  assert.equal(decoded.layers[2].outlineWidth, 1);
});

test('omits hidden layers and rejects projects with no visible layers', async () => {
  const visible = { ...createLayer('dot', 'Visible dot'), outlineWidth: 0 };
  const hidden = { ...createLayer('ring', 'Hidden ring'), visible: false };
  const project = createProject('Mixed', [visible, hidden]);

  const url = new URL(await buildCrossioAppLink(project));
  const z = url.searchParams.get('z');
  const d = url.searchParams.get('d');
  const decoded = JSON.parse((z ? gunzipSync(fromBase64Url(z)) : fromBase64Url(d)).toString('utf8'));
  assert.equal(decoded.layers.length, 1);
  assert.equal(decoded.layers[0].type, 'dot');
  assert.equal(decoded.layers[0].outlineWidth, undefined);
  assert.equal(decoded.layers[0].outlineColor, undefined);

  const allHidden = createProject('Hidden only', [hidden]);
  await assert.rejects(() => buildCrossioAppLink(allHidden), /No visible layers/);
});

test('round-trips a web share link and rejects corrupt or oversized payloads', async () => {
  const fixture = parseProject(
    JSON.parse(readFileSync(new URL('./fixtures/mobile-import.crossio.json', import.meta.url), 'utf8')),
  );

  const shareUrl = await buildCrossioWebShareLink(fixture);
  assert.ok(shareUrl.startsWith(`${CROSSIO_WEB_EDITOR_URL}?v=1&`));

  const parsed = await parseCrossioShareLink(new URL(shareUrl).search);
  assert.ok(parsed);
  assert.equal(parsed.name, fixture.name);
  assert.equal(parsed.layers.length, 3);
  assert.equal(parsed.layers[0].x, -21);
  assert.equal(parsed.layers[0].rotation, 30);

  assert.equal(await parseCrossioShareLink('?lang=en'), null);
  await assert.rejects(() => parseCrossioShareLink('?v=1&d=%%%invalid%%%'));
  await assert.rejects(
    () => parseCrossioShareLink(`?v=1&d=${'a'.repeat(MAX_APP_LINK_ENCODED_CHARS + 1)}`),
    /too large/,
  );
});

test('resolves a short link to a mobile design with no saved name', async () => {
  const payload = Buffer.from(JSON.stringify({
    version: 1,
    layers: [{ type: 'dot', x: 0, y: 0, rotation: 0, color: '#ffffff', opacity: 1, radius: 3 }],
  })).toString('base64url');
  const resolve = async (code) => {
    assert.equal(code, 'AbCdEfGh12_-');
    return new URLSearchParams({ d: payload });
  };
  const project = await parseCrossioShareLink('?s=AbCdEfGh12_-', resolve);
  assert.equal(project.name, 'Shared crosshair');
  assert.equal(project.layers[0].type, 'dot');
  assert.equal(project.layers[0].radius, 3);
  await assert.rejects(() => parseCrossioShareLink('?s=bad/code', resolve), /Invalid crosshair share code/);
});

test('imports web and mobile share URLs and rejects other sites and routes', async () => {
  const project = createProject('From another editor', [createLayer('dot', 'Dot')]);
  const origin = 'http://localhost:3000';
  const editorLink = await buildCrossioWebShareLink(project);
  const appLink = new URL(await buildCrossioAppLink(project));
  appLink.hash = appLink.search.slice(1);
  appLink.search = '';

  for (const url of [editorLink, appLink.href, editorLink.replace('https://flappsio.com', origin)]) {
    const imported = await parseCrossioImportUrl(url, origin);
    assert.equal(imported.name, project.name);
    assert.equal(imported.layers[0].type, 'dot');
  }
  await assert.rejects(() => parseCrossioImportUrl(editorLink.replace('flappsio.com', 'example.com'), origin));
  await assert.rejects(() => parseCrossioImportUrl(editorLink.replace('/editor?', '/gallery?'), origin));
  await assert.rejects(() => parseCrossioImportUrl(CROSSIO_WEB_EDITOR_URL, origin));
});

test('shares editable Android shape geometry and converts flat caps to the wire format', async () => {
  const project = createProject('Custom geometry', [
    { ...createLayer('rectangle'), width: 68, height: 31 },
    { ...createLayer('brackets'), width: 80, height: 36, cornerLength: 9, cap: 'butt' },
    { ...createLayer('star'), radius: 22, innerRadius: 8, points: 7 },
    { ...createLayer('arc'), size: 26, gap: 75, cap: 'square' },
  ]);
  const appUrl = new URL(await buildCrossioAppLink(project));
  const z = appUrl.searchParams.get('z');
  const d = appUrl.searchParams.get('d');
  const payload = JSON.parse((z ? gunzipSync(fromBase64Url(z)) : fromBase64Url(d)).toString('utf8'));
  assert.equal(payload.layers[1].cap, 'flat');
  assert.equal(payload.layers[3].cap, 'square');

  const webUrl = new URL(await buildCrossioWebShareLink(project));
  const { layers: [rectangle, brackets, star, arc] } = await parseCrossioShareLink(webUrl.search);
  assert.deepEqual([rectangle.width, rectangle.height], [68, 31]);
  assert.deepEqual([brackets.width, brackets.height, brackets.cornerLength, brackets.cap], [80, 36, 9, 'butt']);
  assert.deepEqual([star.radius, star.innerRadius, star.points], [22, 8, 7]);
  assert.deepEqual([arc.size, arc.gap, arc.cap], [26, 75, 'square']);
  assert.match(layerSvg(brackets), /M -31 -18 H -40 V -9/);
  assert.match(layerSvg(brackets), /stroke-linecap="butt"/);
  assert.match(layerSvg(arc), /stroke-linecap="square"/);
  assert.match(layerSvg(createLayer('brackets')), /stroke-linecap="butt"/);
});
