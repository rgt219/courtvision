export let DEFAULT_SEASON = 2026;
export function setDefaultSeason(season: number): void {
  DEFAULT_SEASON = season;
}

export function seasonLabel(season: number): string {
  return `${season}-${String((season + 1) % 100).padStart(2, '0')}`;
}


export const FIRST_SEASON = 1979;

export function parseSeason(value: string | number | null | undefined): number {
  const season = Number(value);
  return Number.isInteger(season) && season >= FIRST_SEASON && season <= DEFAULT_SEASON
    ? season
    : DEFAULT_SEASON;
}

export function allSeasons(): number[] {
  return Array.from({ length: DEFAULT_SEASON - FIRST_SEASON + 1 }, (_, i) => DEFAULT_SEASON - i);
}

export function seasonQuery(season: number | null): { season: number } | null {
  return season === null || season === DEFAULT_SEASON ? null : { season };
}
