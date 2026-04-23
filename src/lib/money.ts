export type IncomePeriod = 'monthly' | 'annually';

export function parseAmount(input: string): number {
  const n = parseFloat(String(input).replace(/,/g, '').trim());
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function toMonthly(amount: number, period: IncomePeriod): number {
  if (period === 'annually') {
    return amount / 12;
  }
  return amount;
}

export function formatCurrency(n: number): string {
  if (!Number.isFinite(n)) {
    return '0.00';
  }
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPercent(share: number, total: number): string {
  if (!Number.isFinite(share) || !Number.isFinite(total) || total <= 0) {
    return '—';
  }
  const p = (share / total) * 100;
  if (p < 0.1 && p > 0) {
    return '<0.1%';
  }
  return `${p.toFixed(1)}%`;
}
