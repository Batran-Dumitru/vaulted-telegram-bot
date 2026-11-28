import { createClient } from "@1claw/sdk";

// Fetches the Telegram bot token from 1Claw. The value is returned, never logged.
export async function getBotToken(env = process.env, makeClient = createClient) {
  const apiKey = env.ONECLAW_AGENT_API_KEY;
  if (!apiKey) throw new Error("ONECLAW_AGENT_API_KEY is not set (see .env.example)");
  const client = makeClient({ baseUrl: env.ONECLAW_BASE_URL || "https://api.1claw.co", apiKey });

  let vaultId = env.ONECLAW_VAULT_ID;
  if (!vaultId) {
    const res = await client.vault.list();
    check(res, "list vaults");
    vaultId = res.data.vaults[0]?.id;
    if (!vaultId) throw new Error("1Claw: this agent can see no vault. Set ONECLAW_VAULT_ID or grant access.");
  }

  const path = env.BOT_TOKEN_PATH || "telegram/bot-token";
  const res = await client.secrets.get(vaultId, path);
  check(res, `read secret "${path}"`);
  return res.data.value;
}

function check({ error, meta }, what) {
  if (!error) return;
  const status = meta?.status;
  const hint = {
    401: "agent key is wrong or revoked",
    402: "quota or payment needed; check `1claw billing usage`. Not retrying.",
    403: "no policy grants this agent read on that path",
    404: "secret or vault not found",
  }[status] ?? (error.detail || error.message);
  throw new Error(`1Claw: could not ${what} (HTTP ${status}): ${hint}`);
}
