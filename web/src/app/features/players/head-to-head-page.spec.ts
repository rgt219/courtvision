import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { HeadToHead, Player, Team, VsTeamLine } from '../../core/api/models';
import { HeadToHeadPage } from './head-to-head-page';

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
const KNICKS: Team = {
  id: 20,
  abbreviation: 'NYK',
  city: 'New York',
  name: 'Knicks',
  fullName: 'New York Knicks',
  conference: 'East',
  division: 'Atlantic',
};
function line(season: number | null, games: number, wins: number, pts: number): VsTeamLine {
  return {
    season,
    gamesPlayed: games,
    wins,
    losses: games - wins,
    minutesPerGame: 33.8,
    pointsPerGame: pts,
    reboundsPerGame: 11.2,
    assistsPerGame: 7.9,
    fieldGoalPct: 57.4,
    threePointPct: 36.1,
    freeThrowPct: 82.0,
    trueShootingPct: 64.3,
  };
}
const H2H: HeadToHead = {
  playerId: 246,
  teamId: 20,
  career: line(null, 3, 2, 29.7),
  seasons: [line(2025, 2, 2, 33.5), line(2024, 1, 0, 22.0)],
  games: [
    {
      gameId: 9002,
      gameDate: '2026-01-14',
      season: 2025,
      home: false,
      result: 'W',
      teamScore: 124,
      opponentScore: 118,
      minutes: '38:20',
      pts: 39,
      reb: 13,
      ast: 9,
      stl: 2,
      blk: 1,
      turnover: 3,
      fgm: 15,
      fga: 24,
      fg3m: 3,
      fg3a: 6,
      ftm: 6,
      fta: 7,
      gameScore: 33.4,
    },
    {
      gameId: 9001,
      gameDate: '2025-11-02',
      season: 2025,
      home: true,
      result: 'W',
      teamScore: 116,
      opponentScore: 104,
      minutes: '35:05',
      pts: 28,
      reb: 12,
      ast: 11,
      stl: 1,
      blk: 0,
      turnover: 4,
      fgm: 11,
      fga: 19,
      fg3m: 1,
      fg3a: 4,
      ftm: 5,
      fta: 6,
      gameScore: 24.1,
    },
    {
      gameId: 8001,
      gameDate: '2025-03-08',
      season: 2024,
      home: true,
      result: 'L',
      teamScore: 101,
      opponentScore: 109,
      minutes: '34:44',
      pts: 22,
      reb: 9,
      ast: 4,
      stl: 0,
      blk: 1,
      turnover: 5,
      fgm: 9,
      fga: 21,
      fg3m: 1,
      fg3a: 5,
      ftm: 3,
      fta: 4,
      gameScore: 11.0,
    },
  ],
};
const NOT_FOUND = { status: 404, statusText: 'Not Found' };

describe('HeadToHeadPage', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HeadToHeadPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  function create(id: number, teamId: number) {
    const fixture = TestBed.createComponent(HeadToHeadPage);
    fixture.componentRef.setInput('id', id);
    fixture.componentRef.setInput('teamId', teamId);
    TestBed.tick();
    return fixture;
  }
  async function respond(fixture: ReturnType<typeof create>, h2h: HeadToHead) {
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne('/api/v1/teams/20').flush(KNICKS);
    http.expectOne('/api/v1/players/246/vs/20').flush(h2h);
    // let the page show: whenStable() would also wait for the picker's request below
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    // the picker in the header loads every team once the page shows
    http.expectOne('/api/v1/teams').flush([KNICKS]);
    await fixture.whenStable();
  }

  it('shows his record, averages, every season and every game against them', async () => {
    const fixture = create(246, 20);
    await respond(fixture, H2H);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent).toContain('Nikola Jokic');
    expect(el.querySelector('h1')?.textContent).toContain('New York Knicks');
    expect(el.textContent).toContain('2-1 in his games');
    const tables = el.querySelectorAll('table');
    expect(tables[0].querySelectorAll('tbody tr')).toHaveLength(2);
    expect(tables[0].querySelector('tbody tr')?.textContent).toContain('2025-26');
    expect(tables[1].querySelectorAll('tbody tr')).toHaveLength(3);
    expect(tables[1].querySelector('tr.best')?.textContent).toContain('W 124-118');
  });

  it('links each game to its box score', async () => {
    const fixture = create(246, 20);
    await respond(fixture, H2H);
    const link = fixture.nativeElement.querySelector('a.box') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/games/9002');
  });

  it('puts both names in the browser tab', async () => {
    const fixture = create(246, 20);
    await respond(fixture, H2H);
    expect(TestBed.inject(Title).getTitle()).toBe(
      'Nikola Jokic vs New York Knicks · CourtVision',
    );
  });

  it('says so plainly when he has never played them', async () => {
    const fixture = create(246, 20);
    await respond(fixture, { ...H2H, career: line(null, 0, 0, 0), seasons: [], games: [] });
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('No games against the Knicks');
    expect(el.querySelector('table')).toBeNull();
  });

  it('shows a friendly message for an unknown player or team', async () => {
    const fixture = create(246, 999);
    http.expectOne('/api/v1/players/246').flush(JOKIC);
    http.expectOne('/api/v1/teams/999').flush(null, NOT_FOUND);
    http.expectOne('/api/v1/players/246/vs/999').flush(null, NOT_FOUND);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No player or team with that ID',
    );
  });
});
