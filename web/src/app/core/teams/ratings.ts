import { TeamRating } from '../api/models';
type RatingKey = 'offRating' | 'defRating' | 'netRating' | 'pace';

export function rankOf(
  ratings: readonly TeamRating[],
  teamId: number,
  key: RatingKey,
): number | null {
  const lowerIsBetter = key === 'defRating';
  const ranked = ratings
    .filter((r) => r[key] !== null)
    .sort((a, b) => (lowerIsBetter ? a[key]! - b[key]! : b[key]! - a[key]!));
  const index = ranked.findIndex((r) => r.teamId === teamId);
  return index === -1 ? null : index + 1;
}
export function ordinal(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) {
    return `${n}th`;
  }
  return n + (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
}
