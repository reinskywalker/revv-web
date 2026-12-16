/**
 * REVV Web DB-driven price formatting helper.
 * Never defines or hardcodes price constants.
 */

export function formatDbPrice(currency: string, amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return "Free";
  }
  if (currency.toUpperCase() === "IDR") {
    return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
  }
  return `$${(amount / 100).toFixed(2)}`;
}
