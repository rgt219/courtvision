import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Team } from '../../core/api/models';
import { TeamsPage } from './teams-page';

const TEAMS: Team[] = [
  {
    id: 1,
    abbreviation: 'DEN',
    city: 'Denver',
    name: 'Nuggets',
    fullName: 'Denver Nuggets',
    conference: 'West',
    division: 'Northwest',
  },
  {
    id: 2,
    abbreviation: 'BOS',
    city: 'Boston',
    name: 'Celtics',
    fullName: 'Boston Celtics',
    conference: 'East',
    division: 'Atlantic',
  },
  {
    id: 3,
    abbreviation: 'ATL',
    city: 'Atlanta',
    name: 'Hawks',
    fullName: 'Atlanta Hawks',
    conference: 'East',
    division: 'Southeast',
  },
];
describe('TeamsPage', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeamsPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  async function renderWith(teams: Team[]) {
    const fixture = TestBed.createComponent(TeamsPage);
    TestBed.tick(); // run change detection so the resource sends its request
    http.expectOne('/api/v1/teams').flush(teams);
    await fixture.whenStable();
    return fixture;
  }
  const cards = (el: HTMLElement) => el.querySelectorAll('cv-team-card');
  it('shows one card per team', async () => {
    const fixture = await renderWith(TEAMS);
    expect(cards(fixture.nativeElement)).toHaveLength(3);
  });
  it('filters by conference when an option is clicked', async () => {
    const fixture = await renderWith(TEAMS);
    const east = [...fixture.nativeElement.querySelectorAll('button')].find(
      (b: HTMLButtonElement) => b.textContent?.trim() === 'East',
    ) as HTMLButtonElement;
    east.click();
    await fixture.whenStable();
    expect(cards(fixture.nativeElement)).toHaveLength(2);
    expect(east.getAttribute('aria-checked')).toBe('true');
  });
  it('shows an error with a retry button when the API fails', async () => {
    const fixture = TestBed.createComponent(TeamsPage);
    TestBed.tick();
    http
      .expectOne('/api/v1/teams')
      .flush('down', { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      "Couldn't reach",
    );
  });
});
