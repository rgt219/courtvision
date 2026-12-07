import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Page, Player } from '../../core/api/models';
import { DEBOUNCE_MS, PlayerSearch } from './player-search';
const DEN = { id: 1, abbreviation: 'DEN', fullName: 'Denver Nuggets' };
function player(id: number, firstName: string, lastName: string): Player {
  return {
    id,
    firstName,
    lastName,
    position: 'C',
    height: null,
    weightLbs: null,
    jerseyNumber: '15',
    college: null,
    country: null,
    draftYear: null,
    draftRound: null,
    draftNumber: null,
    team: DEN,
  };
}
function page(players: Player[]): Page<Player> {
  return { content: players, page: 0, size: 8, totalElements: players.length, totalPages: 1 };
}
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
    await fixture.whenStable();
    if (wait) {
      await pause(DEBOUNCE_MS + 50);
    }
  }
  const searchFor =
    (q: string) => (r: { url: string; params: { get(name: string): string | null } }) =>
      r.url === '/api/v1/players' && r.params.get('search') === q;
  it('searches after a pause and highlights the matching part of each name', async () => {
    await type('jok');
    http.expectOne(searchFor('jok')).flush(page([player(246, 'Nikola', 'Jokić')]));
    await fixture.whenStable();
    const options = fixture.nativeElement.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(1);
    expect(options[0].querySelector('mark')?.textContent).toBe('Jok');
  });
  it('sends only one request when typing fast (debounce)', async () => {
    await type('j', false);
    await type('jo', false);
    await type('jok');
    http.expectOne(searchFor('jok')).flush(page([]));
    // http.verify() in afterEach fails if "j" or "jo" were also sent
  });
  it('does not search for fewer than two characters', async () => {
    await type('j');
    http.expectNone((r) => r.url === '/api/v1/players');
  });
  it('opens the highlighted player with the arrow keys and Enter', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await type('ja');
    http
      .expectOne(searchFor('ja'))
      .flush(page([player(1, 'LeBron', 'James'), player(2, 'Jalen', 'Brunson')]));
    await fixture.whenStable();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(navigate).toHaveBeenCalledWith(['/players', 2]);
  });
});
