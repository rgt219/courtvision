export type PageItem = number | 'gap';
/**
 * The page buttons to show. Up to 7 pages: all of them. More: the first, the last,
 * the current one with a neighbor each side, and a 'gap' wherever pages are skipped.
 * pageWindow(5, 20) → [1, 'gap', 4, 5, 6, 'gap', 20]
 */
export function pageWindow(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  let start = Math.max(2, Math.min(current - 1, total - 4));
  let end = Math.min(total - 1, Math.max(current + 1, 5));
  if (start === 3) {
    start = 2;
  }
  if (end === total - 2) {
    end = total - 1;
  }
  const items: PageItem[] = [1];
  if (start > 2) {
    items.push('gap');
  }
  for (let page = start; page <= end; page++) {
    items.push(page);
  }
  if (end < total - 1) {
    items.push('gap');
  }
  items.push(total);
  return items;
}
