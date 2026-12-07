import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import {
  CROSSHAIR_CATALOG,
  TOTAL_GALLERY_CROSSHAIRS,
  filterCatalogCrosshairs,
} from "../src/lib/crosshairGalleryCatalog.ts";

test("all 304 crosshairs have smaller lossless WebP previews and an original PNG", () => {
  assert.equal(CROSSHAIR_CATALOG.length, TOTAL_GALLERY_CROSSHAIRS);
  for (const [index, item] of CROSSHAIR_CATALOG.entries()) {
    assert.equal(item.src, `/assets/images/crosshairs/cros_${index}.webp`);
    assert.equal(item.pngSrc, `/assets/images/crosshairs/cros_${index}.png`);
    const preview = readFileSync(resolve("public", item.src.slice(1)));
    const pngPath = resolve("public", item.pngSrc.slice(1));
    assert.ok(existsSync(pngPath), `Missing original crosshair PNG: ${pngPath}`);
    assert.equal(preview.toString("ascii", 8, 16), "WEBPVP8L", `Crosshair ${item.code} is not lossless WebP`);
    assert.ok(preview.length < statSync(pngPath).size, `Crosshair ${item.code} preview grew`);
  }
});

test("filterCatalogCrosshairs filters by collection and number query", () => {
  assert.equal(filterCatalogCrosshairs("all", "").length, 304);
  assert.equal(filterCatalogCrosshairs("starter", "").length, 50);
  assert.equal(filterCatalogCrosshairs("tactical", "").length, 100);
  assert.equal(filterCatalogCrosshairs("pro", "").length, 100);
  assert.equal(filterCatalogCrosshairs("unique", "").length, 54);
  const byNumber = filterCatalogCrosshairs("all", "#42");
  assert.ok(byNumber.some((item) => item.id === 41));
});
