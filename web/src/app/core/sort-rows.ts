export type SortDirection = 'asc' | 'desc';
/**
* A sorted copy of rows by one field. Missing values (null) always go last, in both
directions,
* so a player with no threes never tops the 3P% column. Ties keep their original order.
*/
export function sortRows<T, K extends keyof T>(
  rows: readonly T[],
  key: K,
  direction: SortDirection,
): T[] {
  const sign = direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === y) {
      return 0;
    }
    if (x === null || x === undefined) {
      return 1;
    }
    if (y === null || y === undefined) {
      return -1;
    }
    const order =
      typeof x === 'string' && typeof y === 'string' ? x.localeCompare(y) : x < y ? -1 : 1;
    return order * sign;
  });
}
