export const CURRENCIES = ["EUR", "USD", "GBP", "CHF"] as const;
export type Currency = (typeof CURRENCIES)[number];
/** Manual reference rates: micro-EUR per 1 unit. NOT live market data. */
export const RATES_MICRO: Record<Currency, number> = { EUR: 1_000_000, USD: 920_000, GBP: 1_170_000, CHF: 1_040_000 };

/** Parse a decimal string ("12.5", "-3.10") into integer minor units without floats. */
export function parseMoney(input: string): number {
  const m = /^(-)?(\d{1,12})(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!m) throw new Error("Invalid amount");
  const minor = Number(m[2]) * 100 + Number((m[3] ?? "").padEnd(2, "0"));
  return m[1] ? -minor : minor;
}
/** Convert minor units between currencies using BigInt math; rounds half away from zero. */
export function convertMinor(minor: number, from: Currency, to: Currency): number {
  if (from === to) return minor;
  const n = BigInt(minor) * BigInt(RATES_MICRO[from]);
  const d = BigInt(RATES_MICRO[to]);
  const a = n < 0n ? -n : n;
  const r = (2n * a + d) / (2n * d);
  return Number(n < 0n ? -r : r);
}
/** Display only. Never feed the result back into calculations. */
export const formatMoney = (minor: number, currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency }).format(minor / 100);
