const ALIASES = { btc: "bitcoin", eth: "ethereum", sol: "solana", doge: "dogecoin", ada: "cardano", xrp: "ripple" };

// Turns "/price BTC" into a reply string. Input comes from any Telegram user, so it is validated.
export async function priceReply(arg, fetchFn = fetch) {
  const raw = (arg ?? "").trim().toLowerCase();
  if (!/^[a-z0-9-]{1,50}$/.test(raw)) return "Usage: /price <coin>, for example /price btc or /price ethereum";
  const id = ALIASES[raw] ?? raw;

  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd&include_24hr_change=true`;
  const res = await fetchFn(url, { signal: AbortSignal.timeout(10_000) });
  if (res.status === 429) return "Price service is busy, try again in a minute.";
  if (!res.ok) return "Price service error, try again later.";
  const coin = (await res.json())[id];
  if (!coin?.usd) return `Unknown coin "${raw}". Use the CoinGecko id, for example bitcoin.`;

  const change = coin.usd_24h_change;
  const changeText = typeof change === "number" ? ` (${change >= 0 ? "+" : ""}${change.toFixed(2)}% 24h)` : "";
  return `${id}: $${coin.usd.toLocaleString("en-US", { maximumFractionDigits: 8 })}${changeText}`;
}
