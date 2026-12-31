import { httpResource } from '@angular/common/http';
import { Signal, computed } from '@angular/core';
import { Team, TeamRanking } from '../../core/api/models';

export function teamSide(
  id: Signal<number | null>,
  season: Signal<number>,
  teams: Signal<readonly Team[] | null>,
) {
  const rankings = httpResource<TeamRanking[]>(() => {
    const teamId = id();
    return teamId === null
      ? undefined
      : { url: '/api/v1/teams/rankings', params: { season: season() } };
  });

  const line = computed(() =>
    rankings.hasValue() ? (rankings.value().find((r) => r.teamId === id()) ?? null) : null,
  );
  const team = computed(() => teams()?.find((t) => t.id === id()) ?? null);
  const name = computed(() => team()?.fullName ?? '');
  const abbreviation = computed(() => team()?.abbreviation ?? null);
  const noGames = computed(() => rankings.hasValue() && line() === null);
  const failed = computed(() => !!rankings.error());

  return { id, season, line, team, name, abbreviation, noGames, failed };
}

export type TeamSide = ReturnType<typeof teamSide>;
