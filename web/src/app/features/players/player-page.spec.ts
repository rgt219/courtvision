import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  Career,
  CareerLine,
  Game,
  GameLogLine,
  HeadToHead,
  Player,
  PlayerAdvanced,
  PlayerImpact,
  SeasonAverages,
} from '../../core/api/models';
import { localIsoDate } from '../../core/games/next-game';
import { addDays } from '../../core/games/scoreboard';
import { PlayerPage } from './player-page';
import { DEFAULT_SEASON, seasonLabel } from '../../core/season';
const JOKIC: Player = {
  id: 246,
  firstName: 'Nikola',
  lastName: 'Jokic',
  position: 'C',
  height: '6-11',
  weightLbs: 284,
  jerseyNumber: '15',
  college: null,
  country: 'Serbia',
  draftYear: 2014,
  draftRound: 2,
  draftNumber: 41,
  team: { id: 8, abbreviation: 'DEN', fullName: 'Denver Nuggets' },
};
const AVERAGES: SeasonAverages = {
  gamesPlayed: 3,
  minutesPerGame: 35.2,
  pointsPerGame: 29.3,
  reboundsPerGame: 12.7,
  assistsPerGame: 10.3,
  stealsPerGame: 1.7,
  blocksPerGame: 0.7,
  turnoversPerGame: 3.0,
  fieldGoalPct: 58.1,
  threePointPct: 41.7,
  freeThrowPct: 80.0,
  trueShootingPct: 66.0,
  effectiveFgPct: 62.3,
  pointsPer36: 30.0,
};
const ADVANCED: PlayerAdvanced = {
  gamesPlayed: 3,
  usagePct: 30.2,
  assistPct: 45.1,
  offReboundPct: 9.0,
  defReboundPct: 30.0,
  totalReboundPct: 19.5,
  stealPct: 2.3,
  blockPct: 1.8,
  turnoverPct: 12.0,
  efficiencyPerGame: 40.3,
};
const IMPACT: PlayerImpact = {
  playerId: 246,
  player: 'Nikola Jokic',
  team: 'DEN',
  gamesPlayed: 3,
  minutes: 105.6,
  per: 32.1,
  obpm: 9.0,
  dbpm: 3.2,
  bpm: 12.2,
  vorp: 0.4,
};
const LOG: GameLogLine[] = [
  {
    gameNumber: 1,
    gameDate: '2025-10-22',
    opponent: 'LAL',
    opponentId: 14,
    home: true,
    minutes: '34:10',
    pts: 27,
    reb: 13,
    ast: 11,
    stl: 2,
    blk: 1,
    turnover: 3,
    fgm: 11,
    fga: 19,
    gameScore: 26.1,
    ptsLast5: null,
  },
  {
    gameNumber: 2,
    gameDate: '2025-10-24',
    opponent: 'GSW',
    opponentId: 10,
    home: false,
    minutes: '36:02',
    pts: 35,
    reb: 12,
    ast: 9,
    stl: 1,
    blk: 0,
    turnover: 2,
    fgm: 13,
    fga: 21,
    gameScore: 31.4,
    ptsLast5: null,
  },
  {
    gameNumber: 3,
    gameDate: '2025-10-26',
    opponent: 'PHX',
    opponentId: 24,
    home: true,
    minutes: '35:30',
    pts: 26,
    reb: 13,
    ast: 11,
    stl: 2,
    blk: 1,
    turnover: 4,
    fgm: 10,
    fga: 22,
    gameScore: 22.0,
    ptsLast5: null,
  },
];
const DEN = { id: 8, abbreviation: 'DEN', fullName: 'Denver Nuggets' };
const LAL = { id: 14, abbreviation: 'LAL', fullName: 'Los Angeles Lakers' };
/** Denver's schedule: one game played, the next one at the Lakers in two days. */
const SCHEDULE: Game[] = [
  {
    id: 501,
    date: '2025-10-22',
    season: DEFAULT_SEASON,
    postseason: false,
    status: 'Final',
    homeTeam: DEN,
    homeTeamScore: 120,
    visitorTeam: LAL,
    visitorTeamScore: 110,
  },
  {
    id: 502,
    date: addDays(localIsoDate(), 2),
    season: DEFAULT_SEASON,
    postseason: false,
    status: '7:30 pm ET',
    homeTeam: LAL,
    homeTeamScore: null,
    visitorTeam: DEN,
    visitorTeamScore: null,
  },
];
const VS_LAL: HeadToHead = {
  playerId: 246,
  teamId: 14,
  career: {
    season: null,
    gamesPlayed: 12,
    wins: 8,
    losses: 4,
    minutesPerGame: 34.1,
    pointsPerGame: 23.4,
    reboundsPerGame: 11.4,
    assistsPerGame: 7.0,
    fieldGoalPct: 55.2,
    threePointPct: 35.0,
    freeThrowPct: 81.3,
    trueShootingPct: 62.4,
  },
  seasons: [],
  games: [],
};
function careerLine(season: number | null, games: number, pts: number): CareerLine {
  return {
    season,
    team: season === null ? null : 'DEN',
    gamesPlayed: games,
    points: Math.round(games * pts),
    rebounds: games * 12,
    assists: games * 9,
    minutesPerGame: 34.6,
    pointsPerGame: pts,
    reboundsPerGame: 12.0,
    assistsPerGame: 9.0,
    stealsPerGame: 1.4,
    blocksPerGame: 0.7,
    fieldGoalPct: 57.9,
    threePointPct: 35.4,
    freeThrowPct: 82.1,
    trueShootingPct: 65.0,
  };
}
/** Two seasons: last season and this one. */
const CAREER: Career = {
  playerId: 246,
  totals: careerLine(null, 73, 28.1),
  seasons: [careerLine(DEFAULT_SEASON, 3, 29.3), careerLine(DEFAULT_SEASON - 1, 70, 28.0)],
};
const NOT_FOUND = { status: 404, statusText: 'Not Found' };
describe('PlayerPage', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PlayerPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  /**
   * Lets the answers flushed so far reach the page, which may start new requests.
   * (whenStable() would wait for those requests too, and they're never answered.)
   */
  async function settle() {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  }
  /** `season` plays the part of ?season= in the URL. */
  function create(id: number, season?: number) {
    const fixture = TestBed.createComponent(PlayerPage);
    fixture.componentRef.setInput('id', id);
    if (season !== undefined) {
      fixture.componentRef.setInput('season', season);
    }
    TestBed.tick();
    return fixture;
  }

  const seasonRequestFor =
    (url: string, season = DEFAULT_SEASON) =>
    (r: { url: string; params: { get(name: string): string | null } }) =>
      r.url === url && r.params.get('season') === String(season);
  const seasonRequest = (id: number, path: string, season = DEFAULT_SEASON) =>
    seasonRequestFor(`/api/v1/players/${id}/${path}`, season);
  const scheduleRequest = seasonRequestFor('/api/v1/teams/8/games');
  /**
   * Once the player is in, the head-to-head panel asks for his team's schedule and the
   * team list (the picker); once the next game is known, his career against that team.
   */
  async function respondToHeadToHead(fixture: ReturnType<typeof create>, schedule: Game[]) {
    await settle();
    http.expectOne(scheduleRequest).flush(schedule);
    http.expectOne('/api/v1/teams').flush([]);
    await settle();
    if (schedule.length > 0) {
      http.expectOne('/api/v1/players/246/vs/14').flush(VS_LAL);
    }
    await fixture.whenStable();
  }
  async function respondWithEverything(
    fixture: ReturnType<typeof create>,
    season = DEFAULT_SEASON,
  ) {
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne('/api/v1/players/246/career').flush(CAREER);
    http.expectOne(seasonRequest(246, 'season-averages', season)).flush(AVERAGES);
    http.expectOne(seasonRequest(246, 'advanced', season)).flush(ADVANCED);
    http.expectOne(seasonRequest(246, 'impact', season)).flush(IMPACT);
    http.expectOne(seasonRequest(246, 'game-log', season)).flush(LOG);
    await respondToHeadToHead(fixture, SCHEDULE);
  }
  it('shows the hero, impact tiers and the game log', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent).toContain('Nikola Jokic');
    expect(el.querySelector('.team-chip')?.textContent).toContain('Denver Nuggets');
    expect(el.querySelector('cv-impact-card')?.textContent).toContain('Runaway MVP candidate');
    expect(el.querySelectorAll('cv-game-log-table tbody tr')).toHaveLength(3);
    expect(el.querySelector('cv-game-log-table tr.best')?.textContent).toContain('GSW');
  });
  it('links each game-log opponent to his career against them', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const link = fixture.nativeElement.querySelector('cv-game-log-table a.opp');
    expect(link?.getAttribute('href')).toBe('/players/246/vs/24'); // newest game: PHX
  });
  it('shows the next game and his career against that team', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const next: HTMLElement = fixture.nativeElement.querySelector('a.next-game');
    expect(next.getAttribute('href')).toBe('/players/246/vs/14');
    expect(next.textContent).toContain('Next: at LAL');
    expect(next.textContent).toContain('Career vs LAL: 12 GP · 23.4 PTS · 11.4 REB');
  });
  it('shows every season he played, with the one shown highlighted', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('cv-career-table tbody tr')).toHaveLength(2);
    expect(el.querySelector('cv-career-table tr.shown')?.textContent).toContain(
      seasonLabel(DEFAULT_SEASON),
    );
    expect(el.querySelector('cv-career-table tfoot')?.textContent).toContain('28.1');
  });
  it('asks for the season in the URL, and says which one it shows', async () => {
    const fixture = create(246, 2019);
    await respondWithEverything(fixture, 2019);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Impact · 2019-20');
    const picker = el.querySelector('cv-season-picker select') as HTMLSelectElement;
    expect(picker.options[picker.selectedIndex].textContent?.trim()).toBe('2019-20');
  });
  it('puts the player name in the browser tab', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    expect(TestBed.inject(Title).getTitle()).toBe('Nikola Jokic · CourtVision');
  });
  it('shows a friendly message for an unknown player', async () => {
    const fixture = create(999);
    http.expectOne('/api/v1/players/999').flush(null, NOT_FOUND);
    http.expectOne('/api/v1/players/999/career').flush(null, NOT_FOUND);
    for (const path of ['season-averages', 'advanced', 'impact', 'game-log']) {
      http.expectOne(seasonRequest(999, path)).flush(null, NOT_FOUND);
    }
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No player with that ID',
    );
  });
  it('shows one calm "no games" card, with a link to his last season', async () => {
    const fixture = create(246);
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    // He hasn't played this season; his last season was the one before
    http
      .expectOne('/api/v1/players/246/career')
      .flush({ ...CAREER, seasons: [CAREER.seasons[1]] });
    http.expectOne(seasonRequest(246, 'season-averages')).flush(null, NOT_FOUND);
    http.expectOne(seasonRequest(246, 'advanced')).flush(null, NOT_FOUND);
    http.expectOne(seasonRequest(246, 'impact')).flush(null, NOT_FOUND);
    http.expectOne(seasonRequest(246, 'game-log')).flush([]);
    await respondToHeadToHead(fixture, []);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain(`No games in ${seasonLabel(DEFAULT_SEASON)}`);
    expect(el.querySelector('cv-section-error')).toBeNull();
    expect(el.querySelector('cv-game-log-table')).toBeNull();
    const links = [...el.querySelectorAll('a')];
    const last = links.find((a) => a.textContent?.includes('last season'));
    expect(last?.getAttribute('href')).toBe(`/?season=${DEFAULT_SEASON - 1}`);
  });
  it('keeps the rest of the page when only the game log fails', async () => {
    const fixture = create(246);
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne('/api/v1/players/246/career').flush(CAREER);
    http.expectOne(seasonRequest(246, 'season-averages')).flush(AVERAGES);
    http.expectOne(seasonRequest(246, 'advanced')).flush(ADVANCED);
    http.expectOne(seasonRequest(246, 'impact')).flush(IMPACT);
    http
      .expectOne(seasonRequest(246, 'game-log'))
      .flush(null, { status: 500, statusText: 'ServerError' });
    await respondToHeadToHead(fixture, []);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('cv-section-error')?.textContent).toContain(
      "Couldn't load the game log",
    );
    expect(el.querySelector('cv-impact-card')).not.toBeNull();
  });
});
