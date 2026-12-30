import {
  Component,
  computed,
  DOCUMENT,
  effect,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { HomeApi } from '../../core/api/home-api';
import { StatsApi } from '../../core/api/stats-api';
import { tipLabel } from '../../core/games/scoreboard';
import { CATEGORIES, Category, RaceRow, fromLeaders } from '../../core/leaders/leaders';
import { GameStrip } from './game-strip';
import { RaceBoard } from './race-board';
import { SpotlightCarousel } from './spotlight-carousel';
import { StandingsCard } from '../teams/standings-card';
import { Seo } from '../../core/seo/seo';
/** A race on screen: the rows and the category they belong to, kept together. */
interface ShownRace {
  category: Category;
  rows: RaceRow[];
}

interface Door {
  title: string;
  sub: string;
  path: string;
  /** Query parameters for the link, e.g. today's date for tonight's games. */
  query?: Record<string, string>;
}
/** The five box-score races; the impact ones live on the leaders page. */
const RACE_KEYS = ['pts', 'reb', 'ast', 'stl', 'blk'];
@Component({
  selector: 'cv-home-page',
  imports: [RouterLink, GameStrip, SpotlightCarousel, RaceBoard, StandingsCard],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private readonly stats = inject(StatsApi);
  protected readonly home = inject(HomeApi).home();
  protected readonly seo = inject(Seo);
  private readonly origin = inject(DOCUMENT).location.origin;
  protected readonly data = computed(() =>
    this.home.hasValue() ? this.home.value() : null,
  );

  protected readonly races: Category[] = CATEGORIES.filter((c) =>
    RACE_KEYS.includes(c.key),
  );
  protected readonly race = signal(this.races[0]);
  private readonly leaders = this.stats.leaders(
    computed(() => this.race().stat!),
    5,
  );
  /**
   * The last race that arrived. While the next tab loads, the old one stays on screen
   * (dimmed), so the card never collapses and the page never jumps.
   */
  protected readonly shown = linkedSignal<ShownRace | undefined, ShownRace | undefined>({
    source: () =>
      this.leaders.hasValue()
        ? { category: this.race(), rows: fromLeaders(this.leaders.value()) }
        : undefined,
    computation: (next, previous) => next ?? previous?.value,
  });
  protected readonly raceLoading = computed(() => this.leaders.isLoading());
  protected readonly raceFailed = computed(() => !!this.leaders.error());
  /** What the card draws: the kept race, or the clicked tab's error state. */
  protected readonly raceView = computed(() => {
    const kept = this.shown();
    if (this.raceFailed() || !kept) {
      return { category: this.race(), rows: null };
    }
    return kept;
  });
  protected retryRace(): void {
    this.leaders.reload();
  }

  private readonly factIndex = signal(0);
  protected readonly fact = computed(() => {
    const facts = this.data()?.facts ?? [];
    return facts.length ? facts[this.factIndex() % facts.length] : null;
  });
  protected readonly factCount = computed(() => this.data()?.facts.length ?? 0);
  protected nextFact(): void {
    this.factIndex.update((i) => i + 1);
  }

  protected readonly doors = computed<Door[]>(() => [
    {
      title: "Tonight's games",
      sub: this.tonightSub(),
      path: '/games',
      // Without a date, /games shows the latest finished day: last night, in the morning
      query: this.data() ? { date: this.data()!.today } : undefined,
    },
    { title: 'Leaders', sub: 'Nine races, every stat sortable', path: '/leaders' },
    {
      title: 'Find a player',
      sub: "By name, with this season's numbers",
      path: '/players',
    },
    { title: 'Teams', sub: 'All 30, ratings and schedules', path: '/teams' },
  ]);
  private tonightSub(): string {
    const games = this.data()?.current.games ?? [];
    if (!games.length) {
      return 'No games tonight';
    }
    const count = games.length === 1 ? '1 game' : `${games.length} games`;
    return `${count} · first tip ${tipLabel(games[0].game.status)}`;
  }

  constructor() {
    effect(() => {
      this.data();
      this.seo.jsonLd({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'CourtVision',
        url: this.origin + '/',
      });
    });
  }
}
