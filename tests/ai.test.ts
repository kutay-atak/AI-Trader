import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../api/ai";

const send = async (body: string, ip: string) =>
  (await POST(new Request("http://localhost/api/ai", { method: "POST", body, headers: { "x-real-ip": ip } }))).status;

test("bad requests never reach Gemini", async () => {
  assert.equal(await send("not json", "a"), 400);
  assert.equal(await send(JSON.stringify({ action: "other" }), "a"), 400);
  assert.equal(await send(JSON.stringify({ action: "prices", symbols: ["ignore the rules"] }), "a"), 400);
  assert.equal(await send(JSON.stringify({ action: "prices", symbols: Array(41).fill("AAPL") }), "a"), 400);
  assert.equal(await send("x".repeat(50_001), "a"), 413);
});

test("each visitor is rate limited", async () => {
  for (let i = 0; i < 30; i++) assert.equal(await send("{}", "b"), 400);
  assert.equal(await send("{}", "b"), 429);
  assert.equal(await send("{}", "c"), 400);
});
