// Gets the Damascus dollar rate and writes rate.json, which the shop app reads.
// If anything looks wrong it stops with an error and leaves the last good file in place.
import { readFile, writeFile } from "node:fs/promises";

const URL_ = process.env.RATE_URL || "https://api.exchanger.sy/api/v1/currencies/USD?denomination=new";
const key = process.env.EXCHANGER_KEY;
if (!key) throw new Error("The secret EXCHANGER_KEY is missing.");

const r = await fetch(URL_, { headers: { "X-API-Key": key }, signal: AbortSignal.timeout(20000) });
console.log("Limits:", JSON.stringify([...r.headers].filter(([k]) => /ratelimit|retry/i.test(k)))); // numbers only, never the key
if (!r.ok) throw new Error("The rate service answered " + r.status);
const { data, meta } = await r.json();
const v = Math.round(Number(data?.sell) * 100) / 100; // sell: what she pays for a dollar
if (data?.code !== "USD" || meta?.denomination !== "new") throw new Error("Unexpected answer from the rate service");
if (!(v >= 50 && v < 1000)) throw new Error("Unlikely rate: " + data?.sell);

const src = data.source_updated_at || data.accepted_at;
if (src && Date.now() / 1000 - src > 4 * 86400) throw new Error("The rate is more than 4 days old");

let old = {};
try { old = JSON.parse(await readFile("rate.json", "utf8")); } catch {}
// Write when the rate changes, and at least every 6 hours so the app can see that the job still runs.
if (old.v === v && Date.now() - Date.parse(old.at) < 6 * 36e5) console.log("No change:", v);
else {
  await writeFile("rate.json", JSON.stringify({ v, at: new Date().toISOString(), src: src ? new Date(src * 1000).toISOString() : null, from: "exchanger.sy" }) + "\n");
  console.log("Saved:", v);
}
