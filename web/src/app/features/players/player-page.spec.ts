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
  SeasonTeam,
  SimilarSeason,
  Similarity,
  SplitLine,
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
function split(splitGroup: SplitLine['splitGroup'], label: string, pts: number): SplitLine {
  return {
    splitGroup,
    label,
    sortOrder: 0,
    gamesPlayed: 3,
    wins: 2,
    losses: 1,
    minutesPerGame: 35.0,
    pointsPerGame: pts,
    reboundsPerGame: 12.0,
    assistsPerGame: 10.0,
    fieldGoalPct: 58.0,
    threePointPct: 41.0,
    freeThrowPct: 80.0,
    trueShootingPct: 66.0,
  };
}
/** Home and away, and two months. */
const SPLITS: SplitLine[] = [
  split('location', 'Home', 32.5),
  split('location', 'Away', 26.1),
  split('month', 'October', 27.0),
  split('month', 'November', 31.6),
];
function similarSeason(
  playerId: number,
  player: string,
  season: number,
  team: string,
  similarity: number,
  zScores: number[],
): SimilarSeason {
  return {
    profile: {
      playerId,
      player,
      season,
      team,
      gamesPlayed: 70,
      minutes: 34,
      points: 26.4,
      rebounds: 12.4,
      assists: 9,
      steals: 1.4,
      blocks: 0.7,
      threesAttempted: 3.1,
      trueShootingPct: 63.5,
    },
    zScores,
    distance: 4 * (1 - similarity / 100),
    similarity,
  };
}
/** His season and two matches: Sabonis is closest in rebounding, furthest in scoring. */
const SIMILARITY: Similarity = {
  stats: ['Minutes', 'Points', 'Rebounds', 'Assists', 'Steals', 'Blocks', '3PA', 'TS%'],
  minGames: 10,
  minMinutes: 12,
  player: similarSeason(246, 'Nikola Jokic', 2026, 'DEN', 100, [
    1.6, 2.9, 2.8, 3.9, 1.7, 0.6, 0.9, 1.7,
  ]),
  matches: [
    similarSeason(9, 'Domantas Sabonis', 2023, 'SAC', 72, [
      1.5, 1.2, 2.75, 3.0, 1.0, 0.2, 0.4, 1.3,
    ]),
    similarSeason(7, 'Larry Bird', 1986, 'BOS', 58, [
      2.0, 2.6, 1.9, 1.5, 1.6, 1.0, 1.4, 1.1,
    ]),
  ],
};
const NO_ORBIT: Similarity = { ...SIMILARITY, player: null, matches: [] };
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
    gameId: 501,
    teamScore: 120,
    opponentScore: 110,
    fg3m: 2,
    fg3a: 5,
    ftm: 3,
    fta: 4,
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
    gameId: 502,
    teamScore: 118,
    opponentScore: 121,
    fg3m: 3,
    fg3a: 6,
    ftm: 6,
    fta: 7,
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
    gameId: 503,
    teamScore: 124,
    opponentScore: 101,
    fg3m: 1,
    fg3a: 4,
    ftm: 5,
    fta: 6,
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
function seasonTeam(season: number, team: typeof DEN, games: number): SeasonTeam {
  return { season, ...team, gamesPlayed: games };
}
/** Two seasons: last season and this one, both for Denver. */
const CAREER: Career = {
  playerId: 246,
  totals: careerLine(null, 73, 28.1),
  seasons: [careerLine(DEFAULT_SEASON, 3, 29.3), careerLine(DEFAULT_SEASON - 1, 70, 28.0)],
  teams: [seasonTeam(DEFAULT_SEASON, DEN, 3), seasonTeam(DEFAULT_SEASON - 1, DEN, 70)],
};
const BKN = { id: 3, abbreviation: 'BKN', fullName: 'Brooklyn Nets' };
const HOU = { id: 11, abbreviation: 'HOU', fullName: 'Houston Rockets' };
/** A traded season in 2019-20: more games for Brooklyn than for Houston. */
const TRADED: Career = {
  ...CAREER,
  seasons: [...CAREER.seasons, careerLine(2019, 44, 24.6)],
  teams: [...CAREER.teams, seasonTeam(2019, BKN, 36), seasonTeam(2019, HOU, 8)],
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
    career = CAREER,
  ) {
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne('/api/v1/players/246/career').flush(career);
    http.expectOne(seasonRequest(246, 'season-averages', season)).flush(AVERAGES);
    http.expectOne(seasonRequest(246, 'advanced', season)).flush(ADVANCED);
    http.expectOne(seasonRequest(246, 'impact', season)).flush(IMPACT);
    http.expectOne(seasonRequest(246, 'game-log', season)).flush(LOG);
    http.expectOne(seasonRequest(246, 'splits', season)).flush(SPLITS);
    http.expectOne(seasonRequest(246, 'similar', season)).flush(SIMILARITY);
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
  it('shows his bio, including how many seasons he has played', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const bio: HTMLElement = fixture.nativeElement.querySelector('cv-bio-card');
    expect(bio.textContent).toContain('2014 draft · Round 2, Pick 41');
    expect(bio.textContent).toContain(
      `2 seasons · ${seasonLabel(DEFAULT_SEASON - 1)} to ${seasonLabel(DEFAULT_SEASON)}`,
    );
  });
  it('shows this season against his career', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const rows = fixture.nativeElement.querySelectorAll('cv-season-vs-career tbody tr');
    expect(rows).toHaveLength(6);
    // 29.3 points this season against 28.1 for his career
    expect(rows[0].textContent).toContain('29.3');
    expect(rows[0].textContent).toContain('28.1');
    expect(rows[0].querySelector('.change.up')?.textContent).toBe('+1.2');
  });
  it('shows his latest game, with links to its box score and head-to-head', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const card: HTMLElement = fixture.nativeElement.querySelector('cv-latest-game');
    expect(card.textContent).toContain('vs PHX');
    expect(card.textContent).toContain('W 124-101');
    const line = '26 PTS · 13 REB · 11 AST · 2 STL · 1 BLK · 4 TO';
    expect(card.textContent).toContain(line);
    expect(card.textContent).toContain('10-22 FG · 1-4 3P · 5-6 FT');
    const links = [...card.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/games/503', '/players/246/vs/24']);
  });
  it("this season: his number, and his team's chip", async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.jersey')?.textContent?.trim()).toBe('15');
    const chips = [...el.querySelectorAll('.team-chip')];
    expect(chips.map((chip) => chip.getAttribute('href'))).toEqual(['/teams/8']);
  });
  it('a past traded season: both teams, linked to that season, and no number', async () => {
    const fixture = create(246, 2019);
    await respondWithEverything(fixture, 2019, TRADED);
    const el: HTMLElement = fixture.nativeElement;
    const chips = [...el.querySelectorAll('.team-chip')];
    expect(chips.map((chip) => chip.textContent?.trim())).toEqual([
      'Brooklyn Nets',
      'Houston Rockets',
    ]);
    expect(chips[0].getAttribute('href')).toBe('/teams/3?season=2019');
    expect(el.querySelector('.jersey')?.textContent?.trim()).toBe('BKN');
    expect(el.querySelector('.watermark')?.textContent?.trim()).toBe('BKN');
  });
  it('writes a summary paragraph from his numbers', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const text = fixture.nativeElement.querySelector('.summary')?.textContent;
    expect(text).toContain(
      'Nikola Jokic is averaging 29.3 points, 12.7 rebounds and 10.3 assists in 3 games',
    );
    expect(text).toContain("That's 1.2 points above his career average.");
    expect(text).toContain('He scores 6.4 more at home (32.5 at home, 26.1 away).');
    expect(text).toContain('His best month so far is November: 31.6 points in 3 games.');
  });
  it('shows his splits, one group at a time', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const el: HTMLElement = fixture.nativeElement;
    const rows = () => [...el.querySelectorAll('cv-splits-table tbody th')];
    const labels = () => rows().map((th) => th.textContent?.trim());
    expect(labels()).toEqual(['Home', 'Away']);
    // the best scoring line is marked
    const best = el.querySelector('cv-splits-table tr.best th');
    expect(best?.textContent?.trim()).toBe('Home');
    const tabs = [...el.querySelectorAll<HTMLButtonElement>('cv-segmented-control button')];
    const month = tabs.find((button) => button.textContent?.trim() === 'Month');
    month!.click();
    await fixture.whenStable();
    expect(labels()).toEqual(['October', 'November']);
  });
  it('shows the seasons most like his, closest first', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const el: HTMLElement = fixture.nativeElement;
    const card = el.querySelector('cv-orbit-card')!;
    const rows = [...card.querySelectorAll('button.match')];
    expect(rows.map((row) => row.querySelector('.pct')?.textContent?.trim())).toEqual([
      '72%',
      '58%',
    ]);
    expect(rows[0].textContent).toContain('Domantas Sabonis');
    expect(rows[0].textContent).toContain('2023-24 SAC · 26.4 pts');
    // his shape and the first match's on the radar, and what they share
    expect(card.querySelectorAll('path.his, path.theirs').length).toBe(2);
    expect(card.textContent).toContain('Closest in Rebounds and Minutes');
    const open = card.querySelector('a.open');
    expect(open?.getAttribute('href')).toBe('/players/9?season=2023');
  });
  it('compares the radar with the match you pick', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    const card: HTMLElement = fixture.nativeElement.querySelector('cv-orbit-card');
    const before = card.querySelector('path.theirs')?.getAttribute('d');
    card.querySelectorAll<HTMLButtonElement>('button.match')[1].click();
    await fixture.whenStable();
    expect(card.querySelector('path.theirs')?.getAttribute('d')).not.toBe(before);
    const second = card.querySelectorAll('button.match')[1];
    expect(second.getAttribute('aria-pressed')).toBe('true');
    expect(card.textContent).toContain('Closest in Steals and Points');
  });
  it('says what Orbit needs when his season is too short', async () => {
    const fixture = create(246);
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne('/api/v1/players/246/career').flush(CAREER);
    http.expectOne(seasonRequest(246, 'season-averages')).flush(AVERAGES);
    http.expectOne(seasonRequest(246, 'advanced')).flush(ADVANCED);
    http.expectOne(seasonRequest(246, 'impact')).flush(IMPACT);
    http.expectOne(seasonRequest(246, 'game-log')).flush(LOG);
    http.expectOne(seasonRequest(246, 'splits')).flush(SPLITS);
    http.expectOne(seasonRequest(246, 'similar')).flush(NO_ORBIT);
    await respondToHeadToHead(fixture, SCHEDULE);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('cv-orbit-card')).toBeNull();
    expect(el.querySelector('.orbit-empty')?.textContent).toContain(
      '10 or more games and 12 or more minutes a game',
    );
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
    const paths = [
      'season-averages',
      'advanced',
      'impact',
      'game-log',
      'splits',
      'similar',
    ];
    for (const path of paths) {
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
    http.expectOne(seasonRequest(246, 'splits')).flush([]);
    http.expectOne(seasonRequest(246, 'similar')).flush(NO_ORBIT);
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
    http.expectOne(seasonRequest(246, 'splits')).flush(SPLITS);
    http.expectOne(seasonRequest(246, 'similar')).flush(SIMILARITY);
    await respondToHeadToHead(fixture, []);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('cv-section-error')?.textContent).toContain(
      "Couldn't load the game log",
    );
    expect(el.querySelector('cv-impact-card')).not.toBeNull();
  });
});
