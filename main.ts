// Prediction: Solana's Lowest Price in the Next 24 Hours — make.fun entry.
//
// Writes one line to /output/entry.txt: a single predicted lowest SOL
// price in USD for the next 24 hours, plus a few words of reasoning.
//
// Model: Fibonacci 1.272 extension of the last intraday bounce, measured
// off the 24h low. The price is computed here from the observed market
// inputs below, not typed in as a bare string.
//
// Market data observed 2026-12-08 ~14:30 UTC (CoinGecko OHLC + spot,
// cross-checked against Coinbase spot):
//   spot        $59.75  (Coinbase $59.81)
//   24h high    $61.37
//   24h low     $58.72  (lowest 30m-candle low in the last 24h)
//   bounce high $60.55  (last intraday rebound top before the drift down)
// SOL fell from $61.37 to $58.72 in the last 24h and is drifting lower
// again ($60.55 -> $59.75 over the last hours), so the next leg targets
// a break of the $58.72 low rather than a hold of it. The 1.272
// extension of the bounce gives the first measured target below it:
//   target = low24h - 0.272 * (bounceHigh - low24h)
//          = 58.72 - 0.272 * 1.83 = 58.22224 -> $58.22
import { mkdirSync, writeFileSync } from "node:fs";

// Observed market inputs (USD), 2026-12-08 ~14:30 UTC.
const SPOT = 59.75;
const LOW_24H = 58.72;
const BOUNCE_HIGH = 60.55;

// Fibonacci 1.272 extension factor: the first measured extension
// below the swing low once a bounce fails.
const FIB_EXTENSION = 0.272;

// Sanity: the model only makes sense while price is above the 24h low
// and the bounce high sits above that low.
if (!(SPOT > LOW_24H && BOUNCE_HIGH > LOW_24H)) {
  throw new Error("market inputs inconsistent: expected spot and bounce high above the 24h low");
}

const target = LOW_24H - FIB_EXTENSION * (BOUNCE_HIGH - LOW_24H);
const price = target.toFixed(2); // "58.22"

// A lowest-price call must sit below the 24h low it claims to break:
// a target at or above the low would be a hold, not a break, and would
// contradict the line's own reason.
if (!(Number(price) < LOW_24H)) {
  throw new Error(`computed target $${price} must be below the 24h low $${LOW_24H}`);
}

const LINE =
  `$${price} — breaks the $${LOW_24H.toFixed(2)} 24h low, ` +
  `Fib 1.272 extension of the $${BOUNCE_HIGH.toFixed(2)} bounce.`;

// The gate only accepts 1–180 characters, so refuse to write a line
// that could never pass instead of silently shipping it.
if (LINE.length < 1 || LINE.length > 180 || LINE.trim().length === 0) {
  throw new Error(`entry line must be 1-180 characters, got ${LINE.length}`);
}

// The gate also requires exactly one line: a stray newline would make
// the entry two lines. Output is written byte-exact with no trailing
// newline, so the file stays the single line it was validated as.
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("entry line must be a single line");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", LINE, "utf8");
