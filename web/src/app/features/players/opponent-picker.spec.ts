import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Team } from '../../core/api/models';
import { OpponentPicker } from './opponent-picker';

const TEAMS: Team[] = [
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
    id: 14,
    abbreviation: 'LAL',
    city: 'Los Angeles',
    name: 'Lakers',
    fullName: 'Los Angeles Lakers',
    conference: 'West',
    division: 'Pacific',
  },
];

describe('OpponentPicker', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [OpponentPicker],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  async function create(selected: number | null) {
    const fixture = TestBed.createComponent(OpponentPicker);
    fixture.componentRef.setInput('playerId', 246);
    fixture.componentRef.setInput('selected', selected);
    TestBed.tick();
    http.expectOne('/api/v1/teams').flush(TEAMS);
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('select') as HTMLSelectElement;
  }

  it('lists every team, with the one shown already selected', async () => {
    const select = await create(14);
    expect(select.options).toHaveLength(3); // "Pick a team" + 2
    expect(select.options[select.selectedIndex].textContent).toContain('Los Angeles Lakers');
  });

  it('opens the head-to-head page for the team picked', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const select = await create(null);
    select.value = '2';
    select.dispatchEvent(new Event('change'));
    expect(navigate).toHaveBeenCalledWith(['/players', 246, 'vs', 2]);
  });
});
