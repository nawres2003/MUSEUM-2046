import test from "node:test";
import assert from "node:assert/strict";
import { fitImage } from "./imageLayout.js";

test("fits a landscape illustration inside a frame without stretching", () => {
  const size = fitImage(1600, 900, 2.8, 2.5);
  assert.ok(Math.abs(size.width / size.height - 1600 / 900) < 1e-10);
  assert.ok(size.width <= 2.8 && size.height <= 2.5);
  assert.ok(Math.abs(size.width - 2.8) < 1e-10);
});

test("fits a square illustration inside the same frame", () => {
  const size = fitImage(1000, 1000, 2.8, 2.5);
  assert.deepEqual(size, { width: 2.5, height: 2.5 });
});

test("rejects invalid image and frame dimensions", () => {
  assert.throws(() => fitImage(0, 900, 2.8, 2.5), /positive/);
  assert.throws(() => fitImage(1600, 900, 0, 2.5), /positive/);
});
