import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  GameLogLine,
  Player,
  PlayerAdvanced,
  PlayerImpact,
  SeasonAverages,
} from '../../core/api/models';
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
  function create(id: number) {
    const fixture = TestBed.createComponent(PlayerPage);
    fixture.componentRef.setInput('id', id); // what the router does for /players/246
    TestBed.tick(); // the five resources send their requests
    return fixture;
  }
  /** Matches /api/v1/players/{id}/{path}?season=2025 */
  const seasonRequest =
    (id: number, path: string) =>
    (r: { url: string; params: { get(name: string): string | null } }) =>
      r.url === `/api/v1/players/${id}/${path}` && r.params.get('season') === '2025';
  async function respondWithEverything(fixture: ReturnType<typeof create>) {
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne(seasonRequest(246, 'season-averages')).flush(AVERAGES);
    http.expectOne(seasonRequest(246, 'advanced')).flush(ADVANCED);
    http.expectOne(seasonRequest(246, 'impact')).flush(IMPACT);
    http.expectOne(seasonRequest(246, 'game-log')).flush(LOG);
    await fixture.whenStable();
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
  it('puts the player name in the browser tab', async () => {
    const fixture = create(246);
    await respondWithEverything(fixture);
    expect(TestBed.inject(Title).getTitle()).toBe('Nikola Jokic · CourtVision');
  });
  it('shows a friendly message for an unknown player', async () => {
    const fixture = create(999);
    http.expectOne('/api/v1/players/999').flush(null, NOT_FOUND);
    for (const path of ['season-averages', 'advanced', 'impact', 'game-log']) {
      http.expectOne(seasonRequest(999, path)).flush(null, NOT_FOUND);
    }
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No player with that ID',
    );
  });
  it('shows one calm "no games" card for a player who has not played this season', async () => {
    const fixture = create(246);
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne(seasonRequest(246, 'season-averages')).flush(null, NOT_FOUND);
    http.expectOne(seasonRequest(246, 'advanced')).flush(null, NOT_FOUND);
    http.expectOne(seasonRequest(246, 'impact')).flush(null, NOT_FOUND);
    http.expectOne(seasonRequest(246, 'game-log')).flush([]);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain(`No games in ${seasonLabel(DEFAULT_SEASON)}`);
    expect(el.querySelector('cv-section-error')).toBeNull();
    expect(el.querySelector('cv-game-log-table')).toBeNull();
  });
  it('keeps the rest of the page when only the game log fails', async () => {
    const fixture = create(246);
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne(seasonRequest(246, 'season-averages')).flush(AVERAGES);
    http.expectOne(seasonRequest(246, 'advanced')).flush(ADVANCED);
    http.expectOne(seasonRequest(246, 'impact')).flush(IMPACT);
    http
      .expectOne(seasonRequest(246, 'game-log'))
      .flush(null, { status: 500, statusText: 'ServerError' });
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('cv-section-error')?.textContent).toContain(
      "Couldn't load the game log",
    );
    expect(el.querySelector('cv-impact-card')).not.toBeNull();
  });
});
