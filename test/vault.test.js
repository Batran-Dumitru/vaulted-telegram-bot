import { test } from "node:test";
import assert from "node:assert/strict";
import { getBotToken } from "../src/vault.js";

const fakeClient = (secretRes, vaults = [{ id: "v1" }]) => () => ({
  vault: { list: async () => ({ data: { vaults }, error: null }) },
  secrets: { get: async (vaultId, path) => secretRes(vaultId, path) },
});
const env = { ONECLAW_AGENT_API_KEY: "test-key" };

test("reads the token from the discovered vault at the default path", async () => {
  const token = await getBotToken(env, fakeClient((v, p) => ({ data: { value: `${v}:${p}` }, error: null })));
  assert.equal(token, "v1:telegram/bot-token");
});

test("uses ONECLAW_VAULT_ID and BOT_TOKEN_PATH when set", async () => {
  const token = await getBotToken(
    { ...env, ONECLAW_VAULT_ID: "v9", BOT_TOKEN_PATH: "x/y" },
    fakeClient((v, p) => ({ data: { value: `${v}:${p}` }, error: null })),
  );
  assert.equal(token, "v9:x/y");
});

test("fails without an agent key", async () => {
  await assert.rejects(getBotToken({}, fakeClient(() => ({}))), /ONECLAW_AGENT_API_KEY/);
});

test("explains 403 and 402 without leaking anything", async () => {
  for (const [status, re] of [[403, /no policy/], [402, /Not retrying/]]) {
    const client = fakeClient(() => ({ data: null, error: { message: "x" }, meta: { status } }));
    await assert.rejects(getBotToken(env, client), re);
  }
});

test("fails when the agent sees no vault", async () => {
  await assert.rejects(getBotToken(env, fakeClient(() => ({}), [])), /no vault/);
});
