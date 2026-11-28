import { test } from "node:test";
import assert from "node:assert/strict";
import { replyTo } from "../src/bot.js";

const fakeFetch = (status, body, seen = []) => async (url) => {
  seen.push(url);
  return { ok: status === 200, status, json: async () => body };
};

test("/price btc maps the alias and formats the reply", async () => {
  const seen = [];
  const reply = await replyTo("/price BTC", fakeFetch(200, { bitcoin: { usd: 97123.5, usd_24h_change: -1.234 } }, seen));
  assert.equal(reply, "bitcoin: $97,123.5 (-1.23% 24h)");
  assert.match(seen[0], /ids=bitcoin&/);
});

test("/price@BotName works in groups", async () => {
  const reply = await replyTo("/price@my_bot eth", fakeFetch(200, { ethereum: { usd: 3000, usd_24h_change: 2 } }));
  assert.equal(reply, "ethereum: $3,000 (+2.00% 24h)");
});

test("rejects bad input without calling the API", async () => {
  const seen = [];
  for (const text of ["/price", "/price ../../x", "/price a&b=c"]) {
    assert.match(await replyTo(text, fakeFetch(200, {}, seen)), /Usage/);
  }
  assert.equal(seen.length, 0);
});

test("unknown coin, rate limit and other text", async () => {
  assert.match(await replyTo("/price nope", fakeFetch(200, {})), /Unknown coin/);
  assert.match(await replyTo("/price btc", fakeFetch(429, {})), /busy/);
  assert.match(await replyTo("/help"), /1Claw/);
  assert.equal(await replyTo("hello"), null);
});
