import { Component, computed, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { isNotFound } from '../../core/api/errors';
import { PlayersApi } from '../../core/api/players-api';
import { bioRows } from '../../core/players/bio';
import { latestLine } from '../../core/players/latest-game';
import { bannerTeams } from '../../core/players/season-team';
import { compareToCareer } from '../../core/players/season-vs-career';
import { SPLIT_TABS, SplitTab, linesFor } from '../../core/players/splits';
import { summaryParagraph } from '../../core/players/summary';
import { bioLine, draftLine } from '../../core/players/bio';
import { DEFAULT_SEASON, seasonLabel, parseSeason, seasonQuery } from '../../core/season';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { PercentBar } from '../../shared/ui/percent-bar';
import { SectionError } from '../../shared/ui/section-error';
import { SeasonPicker } from '../../shared/ui/season-picker';
import { SegmentedControl } from '../../shared/ui/segmented-control';
import { StatTile } from '../../shared/ui/stat-tile';
import { BioCard } from './bio-card';
import { CareerTable } from './career-table';
import { GameLogChart } from './game-log-chart';
import { GameLogTable } from './game-log-table';
import { ImpactCard } from './impact-card';
import { LatestGameCard } from './latest-game-card';
import { OpponentPicker } from './opponent-picker';
import { SeasonVsCareerCard } from './season-vs-career-card';
import { SplitsTable } from './splits-table';
import { OrbitCard } from './orbit-card';
import { Seo } from '../../core/seo/seo';
import { TeamsApi } from '../../core/api/teams-api';
import { localIsoDate, nextGame } from '../../core/games/next-game';
import { toTeamGames } from '../../core/games/team-games';
import { careerLine } from '../../core/players/head-to-head';
import { compareQuery } from '../../core/compare/player-stats';

@Component({
  selector: 'cv-player-page',
  imports: [
    DatePipe,
    RouterLink,
    StatTile,
    PercentBar,
    SectionError,
    ImpactCard,
    GameLogChart,
    GameLogTable,
    OpponentPicker,
    SeasonPicker,
    CareerTable,
    BioCard,
    SeasonVsCareerCard,
    LatestGameCard,
    SegmentedControl,
    SplitsTable,
    OrbitCard,
  ],
  templateUrl: './player-page.html',
  styleUrl: './player-page.css',
})
export class PlayerPage {
  readonly id = input.required({ transform: numberAttribute });
  private readonly api = inject(PlayersApi);
  private readonly seo = inject(Seo);
  readonly season = input(DEFAULT_SEASON, { transform: parseSeason });
  protected readonly seasonText = computed(() => seasonLabel(this.season()));
  private readonly teams = inject(TeamsApi);
  protected readonly player = this.api.get(this.id);
  protected readonly averages = this.api.seasonAverages(this.id, this.season);
  protected readonly advanced = this.api.advanced(this.id, this.season);
  protected readonly impact = this.api.impact(this.id, this.season);
  protected readonly gameLog = this.api.gameLog(this.id, this.season);
  protected readonly career = this.api.career(this.id);
  protected readonly splits = this.api.splits(this.id, this.season);
  protected readonly similar = this.api.similar(this.id, this.season);

  protected readonly notFound = computed(() => isNotFound(this.player.error()));

  protected readonly didNotPlay = computed(() => isNotFound(this.averages.error()));

  protected readonly noImpact = computed(() => isNotFound(this.impact.error()));

  protected readonly profile = computed(() =>
    this.player.hasValue() ? this.player.value() : null,
  );
  protected readonly stats = computed(() =>
    this.averages.hasValue() ? this.averages.value() : null,
  );
  protected readonly roleStats = computed(() =>
    this.advanced.hasValue() ? this.advanced.value() : null,
  );
  protected readonly fullName = computed(() => {
    const p = this.profile();
    return p ? `${p.firstName} ${p.lastName}` : '';
  });
  protected readonly isCurrent = computed(() => this.season() === DEFAULT_SEASON);
  protected readonly compareQuery = computed(() =>
    compareQuery(this.id(), this.isCurrent() ? null : this.season()),
  );
  protected readonly seasonTeams = computed(() =>
    bannerTeams(
      this.career.hasValue() ? this.career.value().teams : [],
      this.season(),
      this.profile()?.team ?? null,
      DEFAULT_SEASON,
    ),
  );
  protected readonly colors = computed(() => teamColors(this.seasonTeams()[0]?.abbreviation ?? ''));
  protected readonly jerseyText = computed(() => readableTextOn(this.colors().primary));
  private readonly badge = computed(() =>
    this.isCurrent()
      ? (this.profile()?.jerseyNumber ?? '–')
      : (this.seasonTeams()[0]?.abbreviation ?? '–'),
  );
  private readonly teamId = computed(() => this.profile()?.team?.id ?? null);
  private readonly schedule = this.teams.games(this.teamId, signal(DEFAULT_SEASON));

  protected readonly upcoming = computed(() => {
    const teamId = this.teamId();
    if (teamId === null || !this.schedule.hasValue()) {
      return null;
    }
    return nextGame(toTeamGames(this.schedule.value(), teamId), localIsoDate());
  });
  /** His career against the next opponent, loaded once that game is known. */
  protected readonly nextVs = this.api.vsTeam(
    this.id,
    computed(() => this.upcoming()?.opponent.id ?? null),
  );
  protected readonly careerLine = careerLine;

  protected readonly playedSeasons = computed(() =>
    this.career.hasValue() ? this.career.value().seasons.map((line) => line.season!) : null,
  );
  /** His most recent season, offered when the season shown has no games. */
  protected readonly lastSeason = computed(() => this.playedSeasons()?.[0] ?? null);
  protected readonly seasonQuery = seasonQuery;
  protected readonly seasonLabel = seasonLabel;

  protected readonly bio = computed(() => {
    const p = this.profile();
    return p ? bioRows(p, this.playedSeasons() ?? []) : [];
  });
  protected readonly comparison = computed(() => {
    const season = this.stats();
    if (!season || !this.career.hasValue() || this.career.value().seasons.length < 2) {
      return null;
    }
    return compareToCareer(season, this.career.value().totals);
  });
  protected readonly latest = computed(() =>
    this.gameLog.hasValue() ? latestLine(this.gameLog.value()) : null,
  );
  protected readonly splitTabs = SPLIT_TABS;
  protected readonly splitTab = signal<SplitTab>('Venue');
  protected readonly splitLines = computed(() =>
    this.splits.hasValue() ? linesFor(this.splits.value(), this.splitTab()) : [],
  );
  /** The paragraph above the tiles; null until his averages load. */
  protected readonly summary = computed(() => {
    const averages = this.stats();
    if (!averages) {
      return null;
    }
    return summaryParagraph({
      name: this.fullName(),
      seasonText: this.seasonText(),
      current: this.isCurrent(),
      averages,
      comparison: this.comparison(),
      splits: this.splits.hasValue() ? this.splits.value() : [],
    });
  });
  protected readonly pointsHint = computed(() => {
    const per36 = this.stats()?.pointsPer36;
    return per36 == null ? null : `${per36.toFixed(1)} per 36 min`;
  });
  protected readonly minutesHint = computed(() => {
    const minutes = this.stats()?.minutesPerGame;
    return minutes == null ? null : `${minutes.toFixed(1)} min per game`;
  });

  protected readonly shooting = computed(() => {
    const a = this.stats();
    return [
      {
        label: 'FG%',
        value: a?.fieldGoalPct ?? null,
        max: 65,
        description: 'Field goal percentage',
      },
      {
        label: '3P%',
        value: a?.threePointPct ?? null,
        max: 50,
        description: 'Three-point percentage',
      },
      {
        label: 'FT%',
        value: a?.freeThrowPct ?? null,
        max: 100,
        description: 'Free throw percentage',
      },
      {
        label: 'eFG%',
        value: a?.effectiveFgPct ?? null,
        max: 70,
        description: 'Effective FG%: a three counts 1.5×',
      },
      {
        label: 'TS%',
        value: a?.trueShootingPct ?? null,
        max: 75,
        description: 'Trueshooting: threes and free throws included',
      },
    ];
  });
  /** Role: how much of the team's possessions, assists, rebounds and so on run through
him. */
  protected readonly role = computed(() => {
    const a = this.roleStats();
    return [
      {
        label: 'Usage',
        value: a?.usagePct ?? null,
        max: 40,
        description: 'Share of team plays he finishes while on the floor',
      },
      {
        label: 'Assist %',
        value: a?.assistPct ?? null,
        max: 50,
        description: "Share of teammates' baskets he assisted",
      },
      {
        label: 'Rebound %',
        value: a?.totalReboundPct ?? null,
        max: 30,
        description: 'Share of available rebounds he grabbed',
      },
      {
        label: 'Steal %',
        value: a?.stealPct ?? null,
        max: 4,
        description: 'Share of opponent possessions he ended with a steal',
      },
      {
        label: 'Block %',
        value: a?.blockPct ?? null,
        max: 10,
        description: "Share of opponents' two-point tries he blocked",
      },
      {
        label: 'Turnover %',
        value: a?.turnoverPct ?? null,
        max: 25,
        description: 'Turnovers per 100 of his plays (lower is better)',
      },
    ];
  });
  constructor() {
    effect(() => {
      const p = this.profile();
      if (!p) {
        return;
      }
      const name = this.fullName();
      const team = p.team?.fullName;
      this.seo.update({
        title: `${name} · CourtVision`,
        description: `${name}${team ? ` of the ${team}` : ''}: averages, shooting, impact and
every game this season.`,
      });
      this.seo.jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name,
        ...(team ? { memberOf: { '@type': 'SportsTeam', name: team, sport: 'Basketball' } } : {}),
      });
    });
  }
}
