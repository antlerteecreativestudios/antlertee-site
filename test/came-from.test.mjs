import { test } from "node:test";
import assert from "node:assert/strict";
import { cameFrom } from "../src/lib/leads/came-from.ts";

test("campaign tags win, then click ids, then referrer", () => {
  assert.equal(cameFrom("https://a.com/?utm_source=ig&utm_campaign=drop&fbclid=1", ""), "ig / drop");
  assert.equal(cameFrom("https://a.com/?fbclid=1", ""), "Facebook or Instagram link");
  assert.equal(cameFrom("https://a.com/x", "https://www.google.com/"), "www.google.com");
  assert.equal(cameFrom("https://a.com/x", "https://a.com/y"), "Direct or unknown");
});
