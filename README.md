# vaulted-telegram-bot

A Telegram bot that checks crypto prices with `/price <coin>`. **The bot token is not in the code, the repo or a `.env` file.** The bot reads it from a [1Claw](https://1claw.co) vault when it starts.

![demo](docs/demo.gif)

![Bot answering /price btc](docs/screenshot.png)

## Why I built this

_Build log #03._

- **Goal:** A Telegram bot whose token is not in the code, the repo or .env.
- **Snag:** The CLI's agent create quietly bound the new agent to the default vault and added a policy there.
- **Fix:** The bot reads its token from 1Claw once at startup; the agent is pinned with --vault-ids and I check its policies after creating it.
- **What I learned:** Check what a new agent can reach right after you create it, not only what you asked for.

## How 1Claw is used

| Feature | File | Endpoint |
|---|---|---|
| Agent auth with a scoped `ocv_` key | `src/vault.js` | `POST /v1/auth/agent-token` (done by `@1claw/sdk`) |
| Vault discovery (if `ONECLAW_VAULT_ID` is unset) | `src/vault.js` | `GET /v1/vaults` |
| Just-in-time read of the bot token | `src/vault.js` | `GET /v1/vaults/:id/secrets/telegram/bot-token` |
| Deny by default: the agent can read only `telegram/*` | 1Claw policy (setup step 4) | `POST /v1/vaults/:id/policies` |
| Clear errors for 401 / 402 / 403 / 404, no retry on 402 | `src/vault.js` | |

The only secret on the machine is the 1Claw agent key. Revoke it in the dashboard and the bot can no longer start. Change the Telegram token in the vault and the bot picks it up on its next restart, with no code change.

## Setup

Needs Node 22.9 or newer.

1. **Create the bot.** In Telegram, talk to [@BotFather](https://t.me/BotFather), send `/newbot` and copy the token it gives you.
2. **Store the token in 1Claw.** Run `npx @1claw/cli login` and `npx @1claw/cli vault list`, and note your vault ID. Then:
   ```bash
   read -rsp "Telegram token: " T; echo
   printf %s "$T" | npx @1claw/cli secret set telegram/bot-token --vault <vault-id> --stdin; unset T
   ```
   This keeps the token out of your shell history. You can also add it in the dashboard at https://1claw.co, with the path `telegram/bot-token`.
3. **Create an agent** and copy its `ocv_` key (it is shown once):
   ```bash
   npx @1claw/cli agent create telegram-bot --vault-ids <vault-id> --token-ttl 300
   ```
4. **Give the agent read access to `telegram/*` only:**
   ```bash
   npx @1claw/cli policy create --vault <vault-id> --principal-type agent \
     --principal-id <agent-id> --path 'telegram/*' --permissions read
   ```
   Or use Dashboard → Vault → Policies.
5. **Run it:**
   ```bash
   npm install
   cp .env.example .env   # paste the ocv_ key into ONECLAW_AGENT_API_KEY and the vault ID into ONECLAW_VAULT_ID
   npm run smoke          # optional live check
   npm start
   ```
   It prints `Token loaded from 1Claw. Running as @your_bot`. Send it `/price btc`.

Optional: `npx @1claw/cli setup` lets your editor's AI agent reach the vault over MCP.

## Commands

| Command | Reply |
|---|---|
| `/price <coin>` | USD price and 24 h change from CoinGecko. Short names work: `btc`, `eth`, `sol`, `doge`, `ada`, `xrp`. Others use the CoinGecko id, for example `/price chainlink`. |
| `/help`, `/start` | What the bot does |

## Tests

```bash
npm test         # mocked, makes no network calls
npm run smoke    # live: reads the token from 1Claw and calls Telegram getMe
```

## License

MIT
