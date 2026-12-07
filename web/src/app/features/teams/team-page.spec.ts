import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { Game, Player, Team, TeamRating } from '../../core/api/models';
import { TeamPage } from './team-page';

const DEN = { id: 1, abbreviation: 'DEN', fullName: 'Denver Nuggets' };
const LAL = { id: 2, abbreviation: 'LAL', fullName: 'Los Angeles Lakers' };

const TEAM: Team = {
  ...DEN,
  city: 'Denver',
  name: 'Nuggets',
  conference: 'West',
  division: 'Northwest',
};

const GAMES: Game[] = [
  {
    id: 10,
    date: '2025-10-22',
    season: 2025,
    postseason: false,
    status: 'Final',
    homeTeam: DEN,
    homeTeamScore: 115,
    visitorTeam: LAL,
    visitorTeamScore: 108,
  },
  {
    id: 11,
    date: '2025-10-24',
    season: 2025,
    postseason: false,
    status: 'Final',
    homeTeam: LAL,
    homeTeamScore: 120,
    visitorTeam: DEN,
    visitorTeamScore: 112,
  },
  {
    id: 12,
    date: '2025-10-26',
    season: 2025,
    postseason: false,
    status: 'Final',
    homeTeam: DEN,
    homeTeamScore: 101,
    visitorTeam: LAL,
    visitorTeamScore: 99,
  },
];

const ROSTER: Player[] = [
  {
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
    team: DEN,
  },
];

const RATINGS: TeamRating[] = [
  {
    standing: 1,
    teamId: 1,
    team: 'DEN',
    gamesPlayed: 3,
    wins: 2,
    losses: 1,
    pace: 98.5,
    offRating: 116.7,
    defRating: 109.6,
    netRating: 7.1,
  },
  {
    standing: 2,
    teamId: 2,
    team: 'LAL',
    gamesPlayed: 3,
    wins: 1,
    losses: 2,
    pace: 98.5,
    offRating: 109.6,
    defRating: 116.7,
    netRating: -7.1,
  },
];

describe('TeamPage', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeamPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function create(id: number) {
    const fixture = TestBed.createComponent(TeamPage);
    fixture.componentRef.setInput('id', id); // what the router does for /teams/1
    TestBed.tick(); // the four resources send their requests
    return fixture;
  }

  async function respondWithEverything(fixture: ReturnType<typeof create>) {
    http.expectOne('/api/v1/teams/1').flush(TEAM);
    http
      .expectOne((r) => r.url === '/api/v1/teams/1/roster' && r.params.get('season') === '2025')
      .flush(ROSTER);
    http
      .expectOne((r) => r.url === '/api/v1/teams/1/games' && r.params.get('season') === '2025')
      .flush(GAMES);
    http
      .expectOne((r) => r.url === '/api/v1/teams/ratings' && r.params.get('season') === '2025')
      .flush(RATINGS);
    await fixture.whenStable();
  }

  it('loads the team, its record from the schedule, and its roster', async () => {
    const fixture = create(1);
    await respondWithEverything(fixture);
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('h1')?.textContent).toContain('Denver Nuggets');
    expect(el.querySelector('.record')?.textContent).toContain('2-1');
    expect(el.querySelector('.streak')?.textContent?.trim()).toBe('W1');
    expect(el.querySelectorAll('cv-schedule-list tbody tr')).toHaveLength(3);
    expect(el.querySelector('cv-roster-grid')?.textContent).toContain('Nikola Jokic');
  });

  it('puts the team name in the browser tab', async () => {
    const fixture = create(1);
    await respondWithEverything(fixture);

    expect(TestBed.inject(Title).getTitle()).toBe('Denver Nuggets · CourtVision');
  });

  it('shows a friendly message for an unknown team', async () => {
    const fixture = create(999);
    http.expectOne('/api/v1/teams/999').flush(null, { status: 404, statusText: 'Not Found' });
    http
      .expectOne((r) => r.url === '/api/v1/teams/999/roster')
      .flush(null, { status: 404, statusText: 'Not Found' });
    http
      .expectOne((r) => r.url === '/api/v1/teams/999/games')
      .flush(null, { status: 404, statusText: 'Not Found' });
    http.expectOne((r) => r.url === '/api/v1/teams/ratings').flush(RATINGS);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No team with that ID',
    );
  });
});
