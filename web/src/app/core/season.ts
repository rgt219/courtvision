export let DEFAULT_SEASON = 2026;
export function setDefaultSeason(season: number): void {
  DEFAULT_SEASON = season;
}

export function seasonLabel(season: number): string {
  return `${season}-${String((season + 1) % 100).padStart(2, '0')}`;
}
