import {
  Component,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { isNotFound } from '../../core/api/errors';
import { GamesApi } from '../../core/api/games-api';
import {
  fourFactors,
  gameScore,
  pointsMix,
  standout,
  teamBox,
} from '../../core/games/box-score';
import { gameSides } from '../../core/games/game-detail';
import { gameState, longDate, tipLabel, winnerSide } from '../../core/games/scoreboard';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { SectionError } from '../../shared/ui/section-error';
import { BoxTable } from './box-table';
import { FourFactorsDuel } from './four-factors';
import { GameDetails } from './game-details';
import { MatchupContext } from './matchup-context';
import { ScoringMix } from './scoring-mix';
import { TopPerformers } from './top-performers';
import { Seo } from '../../core/seo/seo';
import { StandingsCard } from '../teams/standings-card';
@Component({
  selector: 'cv-box-score-page',
  imports: [
    RouterLink,
    SectionError,
    BoxTable,
    FourFactorsDuel,
    GameDetails,
    MatchupContext,
    ScoringMix,
    StandingsCard,
    TopPerformers,
  ],
  templateUrl: './box-score-page.html',
  styleUrl: './box-score-page.css',
})
export class BoxScorePage {
  readonly id = input.required({ transform: numberAttribute });
  private readonly api = inject(GamesApi);
  private readonly seo = inject(Seo);
  // ── Requests ──
  protected readonly game = this.api.get(this.id);
  protected readonly lines = this.api.boxScore(this.id);
  protected readonly notFound = computed(() => isNotFound(this.game.error()));
  // ── The game ──
  protected readonly info = computed(() =>
    this.game.hasValue() ? this.game.value() : null,
  );
  protected readonly state = computed(() => {
    const g = this.info();
    return g ? gameState(g) : null;
  });
  protected readonly winner = computed(() => {
    const g = this.info();
    return g ? winnerSide(g) : null;
  });
  protected readonly when = computed(() => {
    const g = this.info();
    return g ? longDate(g.date) : '';
  });
  protected readonly tip = computed(() => tipLabel(this.info()?.status ?? null));
  /** Visitor first, then home, each with its colors. */
  protected readonly sides = computed(() => {
    const g = this.info();
    if (!g) {
      return [];
    }
    return [
      {
        key: 'visitor',
        team: g.visitorTeam,
        score: g.visitorTeamScore,
        colors: teamColors(g.visitorTeam.abbreviation),
      },
      {
        key: 'home',
        team: g.homeTeam,
        score: g.homeTeamScore,
        colors: teamColors(g.homeTeam.abbreviation),
      },
    ] as const;
  });
  // ── The box score ──
  protected readonly allLines = computed(() =>
    this.lines.hasValue() ? this.lines.value() : [],
  );
  protected readonly boxes = computed(() =>
    this.sides().map((side) => ({
      ...side,
      box: teamBox(this.allLines(), side.team.abbreviation),
    })),
  );
  protected readonly hasBox = computed(() =>
    this.boxes().some((b) => b.box.players.length > 0),
  );
  protected readonly star = computed(() => standout(this.allLines()));
  protected readonly starScore = computed(() => {
    const star = this.star();
    return star ? gameScore(star) : null;
  });
  protected readonly maxPoints = computed(() =>
    Math.max(1, ...this.allLines().map((l) => l.pts ?? 0)),
  );
  protected readonly factors = computed(() => {
    const [away, home] = this.boxes();
    if (!away || !home) {
      return null;
    }
    return {
      away: {
        abbreviation: away.team.abbreviation,
        color: away.colors.primary,
        factors: fourFactors(away.box.totals, home.box.totals),
      },
      home: {
        abbreviation: home.team.abbreviation,
        color: home.colors.primary,
        factors: fourFactors(home.box.totals, away.box.totals),
      },
    };
  });
  protected readonly mix = computed(() =>
    this.boxes().map((b) => ({
      abbreviation: b.team.abbreviation,
      color: b.colors.primary,
      mix: pointsMix(b.box.totals),
    })),
  );
  /** Chart colors for both teams (the visitors switch if the two look alike). */
  protected readonly chartSides = computed(() => {
    const g = this.info();
    return g ? gameSides(g.homeTeam.abbreviation, g.visitorTeam.abbreviation) : null;
  });
  protected readonly teamIds = computed(() => {
    const g = this.info();
    return g ? [g.visitorTeam.id, g.homeTeam.id] : [];
  });
  protected readonly textOn = readableTextOn;
  constructor() {
    effect(() => {
      const g = this.info();
      if (g) {
        const score = (n: number | null) => (n === null ? '' : ` ${n}`);
        const away = g.visitorTeam.abbreviation + score(g.visitorTeamScore);
        const home = g.homeTeam.abbreviation + score(g.homeTeamScore);
        this.seo.update({
          title: `${away} @ ${home} · CourtVision`,
          description:
            `${g.visitorTeam.fullName} at ${g.homeTeam.fullName}, ${longDate(g.date)}: ` +
            'box score, top performers, play-by-play, shot chart, win probability ' +
            'and standings.',
        });
      }
    });
  }
}
