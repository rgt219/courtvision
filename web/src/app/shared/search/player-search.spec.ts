import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { PlayerMatch, Team } from '../../core/api/models';
import { DEBOUNCE_MS, PlayerSearch } from './player-search';

function match(
  id: number,
  firstName: string,
  lastName: string,
  seasons: [number, number] | null = [2025, 2026],
  team: string | null = 'DEN', // a retired player has none
): PlayerMatch {
  return {
    id,
    firstName,
    lastName,
    position: 'F',
    jerseyNumber: '33',
    teamId: team ? 1 : null,
    team,
    firstSeason: seasons?.[0] ?? null,
    lastSeason: seasons?.[1] ?? null,
    gamesPlayed: seasons ? 82 : 0,
  };
}
const LAKERS: Team = {
  id: 14,
  abbreviation: 'LAL',
  city: 'Los Angeles',
  name: 'Lakers',
  fullName: 'Los Angeles Lakers',
  conference: 'West',
  division: 'Pacific',
};
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
describe('PlayerSearch', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<PlayerSearch>;
  let input: HTMLInputElement;
  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [PlayerSearch],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PlayerSearch);
    await fixture.whenStable();
    input = fixture.nativeElement.querySelector('input');
    input.dispatchEvent(new Event('focus'));
  });
  afterEach(() => http.verify());
  /** Types like a user would, then waits out the debounce. */
  async function type(text: string, wait = true) {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    TestBed.tick();
    if (wait) {
      await pause(DEBOUNCE_MS + 50);
    }
  }
  const findFor =
    (q: string) => (r: { url: string; params: { get(name: string): string | null } }) =>
      r.url === '/api/v1/players/find' && r.params.get('q') === q;
  const options = (): HTMLElement[] => [
    ...fixture.nativeElement.querySelectorAll('[role="option"]'),
  ];

  it('searches after a pause and highlights the matching part of each name', async () => {
    await type('jok');
    http.expectOne(findFor('jok')).flush([match(246, 'Nikola', 'Jokić')]);
    await fixture.whenStable();
    expect(options()).toHaveLength(1);
    expect(options()[0].querySelector('mark')?.textContent).toBe('Jok');
  });
  it('sends only one request when typing fast (debounce)', async () => {
    await type('j', false);
    await type('jo', false);
    await type('jok');
    http.expectOne(findFor('jok')).flush([]);
    // http.verify() in afterEach fails if "j" or "jo" were also sent
  });
  it('does not search for fewer than two characters', async () => {
    await type('j');
    http.expectNone((r) => r.url === '/api/v1/players/find');
  });
  it('finds retired players too, with the years they played', async () => {
    await type('bird');
    const bird = match(3013, 'Larry', 'Bird', [1979, 1991], null);
    http.expectOne(findFor('bird')).flush([bird]);
    await fixture.whenStable();
    expect(options()[0].textContent).toContain('1979–1992');
    expect(options()[0].querySelector('.badge')?.textContent?.trim()).toBe('–');
  });
  it('opens the highlighted player with the arrow keys and Enter', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await type('ja');
    http
      .expectOne(findFor('ja'))
      .flush([match(1, 'LeBron', 'James'), match(2, 'Jalen', 'Brunson')]);
    await fixture.whenStable();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(navigate).toHaveBeenCalledWith(['/players', 2]);
  });
  it('turns "bird vs lakers" into his career against the Lakers', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await type('bird vs lakers');
    // the teams load once "vs" appears; only the name half is searched
    http.expectOne('/api/v1/teams').flush([LAKERS]);
    http.expectOne(findFor('bird')).flush([match(3013, 'Larry', 'Bird', [1979, 1991])]);
    await fixture.whenStable();
    expect(options()[0].textContent).toContain('vs Los Angeles Lakers');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(navigate).toHaveBeenCalledWith(['/players', 3013, 'vs', 14]);
  });
  it('says so when the team after "vs" matches none', async () => {
    await type('bird vs sonics');
    http.expectOne('/api/v1/teams').flush([LAKERS]);
    http.expectOne(findFor('bird')).flush([match(3013, 'Larry', 'Bird', [1979, 1991])]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('No team matches "sonics"');
    expect(options()[0].textContent).not.toContain(' vs ');
  });
});
