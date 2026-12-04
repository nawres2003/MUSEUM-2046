import test from "node:test";
import assert from "node:assert/strict";
import { getPortalApproach, PORTALS } from "./navigation.js";

test("creates one portal for each room", () => {
  assert.equal(PORTALS.length, 8);
  assert.deepEqual(PORTALS.map(({ side, z }) => [side, z]), [
    [-1, -6], [1, -6], [-1, -17], [1, -17],
    [-1, -28], [1, -28], [-1, -39], [1, -39],
  ]);
});

test("places visitors in front of the portal artwork and within enter range", () => {
  for (const side of [-1, 1]) {
    const p = { side, z: -6 };
    const view = getPortalApproach(p);
    assert.equal(view.x, side * 3.5);
    assert.equal(view.z, -4.3);
    assert.equal(view.yaw, side < 0 ? Math.PI / 2 : -Math.PI / 2);
    assert.ok(Math.hypot(view.x - side * 7.2, view.z - p.z) < 4.4);
  }
});
