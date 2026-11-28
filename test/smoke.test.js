// Opt-in live check: costs 1Claw API calls. Run with `npm run smoke`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { getBotToken } from "../src/vault.js";

test("token from 1Claw is accepted by Telegram", { skip: process.env.ONECLAW_SMOKE !== "1" }, async () => {
  const token = await getBotToken();
  const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
  const json = await res.json();
  assert.equal(json.ok, true, "Telegram rejected the token");
  console.log(`OK: @${json.result.username}`);
});
