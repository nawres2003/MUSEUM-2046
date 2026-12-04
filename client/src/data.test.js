import test from "node:test";
import assert from "node:assert/strict";
import { getTimelineMilestone, INVENTIONS } from "./data.js";

test("selects the invention matching the selected year", () => {
  const milestone = getTimelineMilestone(2022);
  assert.equal(milestone.name, "ChatGPT");
});

test("selects the earlier invention when two milestones are equally close", () => {
  const milestone = getTimelineMilestone(2026);
  assert.equal(milestone.year, 2022);
  assert.ok(INVENTIONS.includes(milestone));
});
