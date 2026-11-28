import { getBotToken } from "./vault.js";
import { priceReply } from "./price.js";

const HELP = "I check crypto prices.\n/price <coin>  e.g. /price btc\nMy token lives in a 1Claw vault, not in my code.";

export async function replyTo(text, fetchFn = fetch) {
  const [cmd, arg] = text.trim().split(/\s+/, 2);
  switch (cmd.split("@")[0]) {
    case "/start":
    case "/help": return HELP;
    case "/price": return priceReply(arg, fetchFn);
    default: return null;
  }
}

async function main() {
  const token = await getBotToken(); // fetched once at startup, kept only in this closure
  const tg = async (method, body) => {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!json.ok) throw new Error(`Telegram ${method} failed: ${json.description}`);
    return json.result;
  };

  const me = await tg("getMe", {});
  console.log(`Token loaded from 1Claw. Running as @${me.username}`);

  let offset = 0;
  for (;;) {
    try {
      // Long polling against Telegram (not 1Claw): one request waits up to 30 s for messages.
      const updates = await tg("getUpdates", { offset, timeout: 30, allowed_updates: ["message"] });
      for (const u of updates) {
        offset = u.update_id + 1;
        const text = u.message?.text;
        if (!text) continue;
        const reply = await replyTo(text).catch(() => "Something went wrong, try again.");
        if (reply) await tg("sendMessage", { chat_id: u.message.chat.id, text: reply });
      }
    } catch (err) {
      console.error(`Polling error: ${err.message}. Retrying in 5 s.`);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
