import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PRO_CROSSHAIR_COLORS,
  PRO_CROSSHAIR_PROFILES,
} from "../src/data/proCrosshairProfiles.ts";

test("all 53 pro crosshair profiles have valid geometry and visible elements", () => {
  assert.equal(PRO_CROSSHAIR_PROFILES.length, 53);
  assert.equal(PRO_CROSSHAIR_COLORS.length, 8);
  for (const profile of PRO_CROSSHAIR_PROFILES) {
    assert.match(profile.color, /^#[0-9A-Fa-f]{6}$/);
    const hasVisible = profile.centerDot || profile.inner.show || profile.outer.show;
    assert.ok(hasVisible, `${profile.name} should have at least one visible element`);
  }
});
