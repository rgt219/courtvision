/** Which side of a comparison: the left (a) or the right (b). */
export type Side = 'a' | 'b';

export interface CompareStat<T> {
  label: string;
  value: (side: T) => number | null;
  digits?: number;
  suffix?: string;
  signed?: boolean;
  lowerIsBetter?: boolean;
  neutral?: boolean;
}

export interface CompareRow {
  label: string;
  aText: string;
  bText: string;
  aShare: number;
  better: Side | null;
}

export function formatValue<T>(value: number | null, stat: CompareStat<T>): string {
  if (value === null) {
    return '—';
  }
  const digits = stat.digits ?? 1;
  const sign = stat.signed && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(digits)}${stat.suffix ?? ''}`;
}

export function compareRows<T>(stats: readonly CompareStat<T>[], a: T, b: T): CompareRow[] {
  return stats.map((stat) => {
    const aValue = stat.value(a);
    const bValue = stat.value(b);
    const digits = stat.digits ?? 1;
    const round = (v: number) => Number(v.toFixed(digits));

    let better: Side | null = null;
    if (!stat.neutral && aValue !== null && bValue !== null) {
      const diff = round(aValue) - round(bValue);
      const aWins = stat.lowerIsBetter ? diff < 0 : diff > 0;
      better = diff === 0 ? null : aWins ? 'a' : 'b';
    }

    const bothPositive = aValue !== null && bValue !== null && aValue > 0 && bValue > 0;
    const aShare = bothPositive ? aValue / (aValue + bValue) : 0.5;

    return {
      label: stat.label,
      aText: formatValue(aValue, stat),
      bText: formatValue(bValue, stat),
      aShare,
      better,
    };
  });
}

export function tally(rows: readonly CompareRow[]): Record<Side, number> {
  return {
    a: rows.filter((r) => r.better === 'a').length,
    b: rows.filter((r) => r.better === 'b').length,
  };
}
