import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Game, Player, Team, TeamPlayerStats, TeamRating } from '../../core/api/models';
import { TeamPage } from './team-page';
import { TEAM_TABS } from './team.routes';
import { DEFAULT_SEASON, seasonLabel } from '../../core/season';
const DEN = { id: 8, abbreviation: 'DEN', fullName: 'Denver Nuggets' };
const MEM = { id: 15, abbreviation: 'MEM', fullName: 'Memphis Grizzlies' };
const LAC = { id: 12, abbreviation: 'LAC', fullName: 'LA Clippers' };
const TEAM: Team = {
  ...DEN,
  city: 'Denver',
  name: 'Nuggets',
  conference: 'West',
  division: 'Northwest',
};
// Two real 2025-26 results: a loss at the Clippers, then a home win over Memphis.
const GAMES: Game[] = [
  {
    id: 1,
    date: '2026-02-19',
    season: 2025,
    postseason: false,
    status: 'Final',
    homeTeam: LAC,
    homeTeamScore: 115,
    visitorTeam: DEN,
    visitorTeamScore: 114,
  },
  {
    id: 2,
    date: '2026-04-08',
    season: 2025,
    postseason: false,
    status: 'Final',
    homeTeam: DEN,
    homeTeamScore: 136,
    visitorTeam: MEM,
    visitorTeamScore: 119,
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
    teamId: 8,
    team: 'DEN',
    gamesPlayed: 82,
    wins: 54,
    losses: 28,
    pace: 98.4,
    offRating: 122.6,
    defRating: 117.4,
    netRating: 5.2,
  },
];
const STATS: TeamPlayerStats[] = [
  {
    playerId: 246,
    playerName: 'Nikola Jokic',
    position: 'C',
    jerseyNumber: '15',
    gamesPlayed: 65,
    minutesPerGame: 34.8,
    pointsPerGame: 27.7,
    reboundsPerGame: 12.9,
    assistsPerGame: 10.7,
    fieldGoalPct: 56.9,
    threePointPct: 38.0,
    trueShootingPct: 67.0,
  },
  {
    playerId: 175,
    playerName: 'Jamal Murray',
    position: 'G',
    jerseyNumber: '27',
    gamesPlayed: 73,
    minutesPerGame: 35.3,
    pointsPerGame: 25.5,
    reboundsPerGame: 4.4,
    assistsPerGame: 7.2,
    fieldGoalPct: 48.0,
    threePointPct: 41.0,
    trueShootingPct: 61.0,
  },
];
const NOT_FOUND = { status: 404, statusText: 'Not Found' };
describe('TeamPage with its tabs', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  beforeEach(async () => {
    Element.prototype.scrollIntoView = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'teams/:id', component: TeamPage, children: TEAM_TABS }]),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });
  afterEach(() => http.verify());
  /** Opens a URL the way a user would, then answers the store's five requests. */
  async function open(url: string, id = 8, forSeason = DEFAULT_SEASON) {
    await harness.navigateByUrl(url);
    TestBed.tick(); // the store's resources send their requests
    const season =
      (path: string) => (r: { url: string; params: { get(n: string): string | null } }) =>
        r.url === `/api/v1/teams/${path}` && r.params.get('season') === String(forSeason);
    return {
      everything: async () => {
        http.expectOne(`/api/v1/teams/${id}`).flush(TEAM);
        http.expectOne(season(`${id}/games`)).flush(GAMES);
        http.expectOne(season('ratings')).flush(RATINGS);
        http.expectOne(season(`${id}/roster`)).flush(ROSTER);
        http.expectOne(season(`${id}/player-stats`)).flush(STATS);
        await harness.fixture.whenStable();
      },
      season,
    };
  }
  const page = () => harness.fixture.nativeElement as HTMLElement;
  it('shows the hero and the Overview tab at /teams/8', async () => {
    await (await open('/teams/8')).everything();
    expect(page().querySelector('h1')?.textContent).toContain('Denver Nuggets');
    expect(page().querySelector('.record')?.textContent).toContain('1-1');
    expect(page().querySelector('.tab.active')?.textContent?.trim()).toBe('Overview');
    // Newest first: the April win, then the February loss
    const cards = [...page().querySelectorAll('.result-card')].map((c) => c.textContent);
    expect(cards[0]).toContain('136–119');
    expect(cards[1]).toContain('114–115');
    expect(page().querySelector('.scorers')?.textContent).toContain('Nikola Jokic');
    expect(TestBed.inject(Title).getTitle()).toBe('Denver Nuggets · CourtVision');
  });
  it('opens the Stats tab from its own URL, best scorer first, and re-sorts on a header click', async () => {
    await (await open('/teams/8/stats')).everything();
    const names = () =>
      [...page().querySelectorAll('tbody th a')].map((a) => a.textContent?.trim());
    expect(names()).toEqual(['Nikola Jokic', 'Jamal Murray']);
    expect(page().querySelector('a[aria-current="page"]')?.textContent?.trim()).toBe('Stats');
    const astHeader = [...page().querySelectorAll('thead button')].find((b) =>
      b.textContent?.includes('AST'),
    )!;
    (astHeader as HTMLButtonElement).click();
    await harness.fixture.whenStable();
    expect(names()).toEqual(['Nikola Jokic', 'Jamal Murray']); // 10.7 > 7.2, still Jokic first
    (astHeader as HTMLButtonElement).click(); // same column again: flip to low → high
    await harness.fixture.whenStable();
    expect(names()).toEqual(['Jamal Murray', 'Nikola Jokic']);
    expect(astHeader.closest('th')?.getAttribute('aria-sort')).toBe('ascending');
  });
  it('opens the schedule on the latest month and switches months from the strip', async () => {
    await (await open('/teams/8/schedule')).everything();
    const monthsShown = () =>
      [...page().querySelectorAll('.month h3')].map((h) => h.textContent?.trim());

    // One month at a time, starting with the latest month that has a played game
    expect(monthsShown()).toEqual(['April 2026']);

    // Each month in the season has a chip; clicking February shows February
    const chips = [...page().querySelectorAll<HTMLButtonElement>('.strip .chip')];
    expect(chips.map((c) => c.querySelector('.chip-month')?.textContent?.trim())).toEqual([
      'Feb',
      'Apr',
    ]);
    chips[0].click();
    await harness.fixture.whenStable();
    expect(monthsShown()).toEqual(['February 2026']);
  });
  it('shows the season in the URL, and every tab and player link keeps it', async () => {
    await (await open('/teams/8/stats?season=1995', 8, 1995)).everything();
    expect(page().querySelector('.hero')?.textContent).toContain('1995-96 season');
    const select = page().querySelector('cv-season-picker select') as HTMLSelectElement;
    expect(select.options[select.selectedIndex].textContent?.trim()).toBe('1995-96');
    const links = [...page().querySelectorAll('nav.tabs a')];
    const tabs = links.map((a) => a.getAttribute('href'));
    expect(tabs).toContain('/teams/8/schedule?season=1995');
    const player = page().querySelector('tbody th a') as HTMLAnchorElement;
    expect(player.getAttribute('href')).toBe('/players/246?season=1995');
  });
  it('shows one friendly message and no tabs for an unknown team', async () => {
    const { season } = await open('/teams/999', 999);
    http.expectOne('/api/v1/teams/999').flush(null, NOT_FOUND);
    http.expectOne(season('999/games')).flush(null, NOT_FOUND);
    http.expectOne(season('ratings')).flush(RATINGS);
    http.expectOne(season('999/roster')).flush(null, NOT_FOUND);
    http.expectOne(season('999/player-stats')).flush([]);
    await harness.fixture.whenStable();
    expect(page().querySelector('[role="alert"]')?.textContent).toContain('No team with that ID');
    expect(page().querySelector('nav.tabs')).toBeNull();
  });
});
