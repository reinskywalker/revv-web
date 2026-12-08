export interface CurrencyFormatConfig {
  symbol: string;
  thousand: string;
  decimal: string;
  decimals: number;
}

export const DEFAULT_CURRENCY_CONFIG: CurrencyFormatConfig = {
  symbol: "Rp",
  thousand: ".",
  decimal: ",",
  decimals: 0,
};

export const CURRENCY_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "IDR", label: "IDR (Rp)" },
  { value: "USD", label: "USD ($)" },
  { value: "SGD", label: "SGD (S$)" },
  { value: "MYR", label: "MYR (RM)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "AUD", label: "AUD (A$)" },
  { value: "JPY", label: "JPY (¥)" },
  { value: "GBP", label: "GBP (£)" },
  { value: "CUSTOM", label: "Custom Text" },
];

export const CURRENCY_CONFIG: Record<string, CurrencyFormatConfig> = {
  IDR: DEFAULT_CURRENCY_CONFIG,
  USD: { symbol: "USD", thousand: ",", decimal: ".", decimals: 2 },
  SGD: { symbol: "SGD", thousand: ",", decimal: ".", decimals: 2 },
  MYR: { symbol: "RM", thousand: ",", decimal: ".", decimals: 2 },
  EUR: { symbol: "EUR", thousand: ".", decimal: ",", decimals: 2 },
  AUD: { symbol: "AUD", thousand: ",", decimal: ".", decimals: 2 },
  JPY: { symbol: "JPY", thousand: ",", decimal: ".", decimals: 0 },
  GBP: { symbol: "GBP", thousand: ",", decimal: ".", decimals: 2 },
  CUSTOM: { symbol: "", thousand: ",", decimal: ".", decimals: 2 },
};

export function detectCurrencyFromLabel(label?: string | null): string {
  const s = (label ?? "").trim().toUpperCase();
  if (!s) return "IDR";
  if (s.startsWith("RP ") || s.startsWith("IDR ")) return "IDR";
  if (s.startsWith("USD ") || s.startsWith("$")) return "USD";
  if (s.startsWith("SGD ")) return "SGD";
  if (s.startsWith("RM ") || s.startsWith("MYR ")) return "MYR";
  if (s.startsWith("EUR ") || s.startsWith("€")) return "EUR";
  if (s.startsWith("AUD ")) return "AUD";
  if (s.startsWith("JPY ") || s.startsWith("¥")) return "JPY";
  if (s.startsWith("GBP ") || s.startsWith("£")) return "GBP";
  return /[A-Z%]/.test(s) ? "CUSTOM" : "IDR";
}

export function formatNumericPrice(raw: string, cur: string): string {
  if (cur === "CUSTOM") return raw;
  const cfg = CURRENCY_CONFIG[cur] ?? DEFAULT_CURRENCY_CONFIG;
  if (/[a-zA-Z%]/.test(raw) && !/^(Rp|USD|SGD|MYR|RM|EUR|AUD|JPY|GBP)\s*/i.test(raw)) {
    return raw;
  }
  const stripped = raw.replace(/^(Rp|USD|SGD|MYR|RM|EUR|AUD|JPY|GBP)\s*/i, "");
  const normalized =
    cfg.decimal === ","
      ? stripped.replace(/\./g, "").replace(",", ".")
      : stripped.replace(/,/g, "");
  const clean = normalized.replace(/[^0-9.]/g, "");
  if (!clean) return "";
  const parts = clean.split(".");
  const intRaw = parts[0] || "0";
  const decRaw = parts[1];
  const intFormatted = intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, cfg.thousand);
  if (clean.includes(".") && cfg.decimals > 0) {
    const decPart = (decRaw ?? "").slice(0, cfg.decimals);
    return `${intFormatted}${cfg.decimal}${decPart}`;
  }
  return intFormatted;
}

export function toSubmittedPriceLabel(raw: string, cur: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (cur === "CUSTOM" || /[a-zA-Z%]/.test(trimmed)) return trimmed;
  const cfg = CURRENCY_CONFIG[cur] ?? DEFAULT_CURRENCY_CONFIG;
  return cfg.symbol ? `${cfg.symbol} ${trimmed}` : trimmed;
}
