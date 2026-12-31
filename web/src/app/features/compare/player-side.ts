import { httpResource } from '@angular/common/http';
import { Signal, computed } from '@angular/core';
import { isNotFound } from '../../core/api/errors';
import { Career, Player, PlayerImpact, SeasonAverages } from '../../core/api/models';
import { PlayerSeason } from '../../core/compare/player-stats';

const BASE = '/api/v1/players';

export function playerSide(id: Signal<number | null>, season: Signal<number>) {
  const url = (path: string) => {
    const playerId = id();
    return playerId === null ? undefined : `${BASE}/${playerId}${path}`;
  };
  const withSeason = (path: string) => {
    const address = url(path);
    return address === undefined ? undefined : { url: address, params: { season: season() } };
  };

  const player = httpResource<Player>(() => url(''));
  const career = httpResource<Career>(() => url('/career'));
  const averages = httpResource<SeasonAverages>(() => withSeason('/season-averages'));
  const impact = httpResource<PlayerImpact>(() => withSeason('/impact'));

  const line = computed<PlayerSeason>(() => ({
    averages: averages.hasValue() ? averages.value() : null,
    impact: impact.hasValue() ? impact.value() : null,
  }));
  const seasons = computed(() =>
    career.hasValue()
      ? career
          .value()
          .seasons.map((s) => s.season)
          .filter((s): s is number => s !== null)
          .sort((a, b) => b - a)
      : null,
  );
  const team = computed(() => {
    if (impact.hasValue()) {
      return impact.value().team;
    }
    const seasonLine = career.hasValue()
      ? career.value().seasons.find((s) => s.season === season())
      : undefined;
    return seasonLine?.team ?? null;
  });
  const name = computed(() =>
    player.hasValue() ? `${player.value().firstName} ${player.value().lastName}` : '',
  );
  const noGames = computed(() => isNotFound(averages.error()));
  const failed = computed(() => (!!averages.error() && !noGames()) || !!player.error());
  const loading = computed(() => averages.isLoading() || impact.isLoading());

  return {
    id,
    season,
    player,
    career,
    line,
    seasons,
    team,
    name,
    noGames,
    failed,
    loading,
  };
}

export type PlayerSide = ReturnType<typeof playerSide>;
