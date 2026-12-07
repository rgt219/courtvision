export interface TextPart {
  text: string;
  match: boolean;
}

export function highlight(text: string, query: string): TextPart[] {
  const q = fold(query.trim());
  if (!q) {
    return [{ text, match: false }];
  }

  const chars = [...text];
  const folded = chars.map(fold);

  const haystack = folded.every((c) => c.length === 1) ? folded.join('') : text.toLowerCase();

  const start = haystack.indexOf(q);
  if (start === -1) {
    return [{ text, match: false }];
  }
  const end = start + q.length;
  return [
    { text: chars.slice(0, start).join(''), match: false },
    { text: chars.slice(start, end).join(''), match: true },
    { text: chars.slice(end).join(''), match: false },
  ].filter((part) => part.text.length > 0);
}

export function fold(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
