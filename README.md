# vaulted-telegram-bot

A Telegram bot that checks crypto prices with `/price <coin>`. **The bot token is not in the code, the repo or a `.env` file.** The bot reads it from a [1Claw](https://1claw.co) vault when it starts.

![Bot answering /price btc](docs/screenshot.png)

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
2. **Store the token in 1Claw.** Run `npx @1claw/cli login`, then:
   ```bash
   npx @1claw/cli secret set telegram/bot-token
   ```
   Paste the token when it asks. Don't put it on the command line, where it lands in your shell history.
   You can also add it in the dashboard at https://1claw.co.
3. **Create an agent** in the dashboard (or `npx @1claw/cli agent create`) and copy its `ocv_` key.
4. **Give the agent read access** to `telegram/*` only (Dashboard → Vault → Policies, or `npx @1claw/cli policy create`).
5. **Run it:**
   ```bash
   npm install
   cp .env.example .env   # paste the ocv_ key into ONECLAW_AGENT_API_KEY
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
