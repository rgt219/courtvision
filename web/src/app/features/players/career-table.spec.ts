import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Career, CareerLine } from '../../core/api/models';
import { DEFAULT_SEASON } from '../../core/season';
import { CareerTable } from './career-table';

function line(season: number | null, team: string | null, games: number, pts: number): CareerLine {
  return {
    season,
    team,
    gamesPlayed: games,
    points: Math.round(games * pts),
    rebounds: games * 10,
    assists: games * 5,
    minutesPerGame: 36.4,
    pointsPerGame: pts,
    reboundsPerGame: 10,
    assistsPerGame: 5,
    stealsPerGame: null, // not recorded that season
    blocksPerGame: 0.8,
    fieldGoalPct: 49.6,
    threePointPct: 37.6,
    freeThrowPct: 88.6,
    trueShootingPct: 56.4,
  };
}
const CAREER: Career = {
  playerId: 3013,
  totals: line(null, null, 897, 24.3),
  seasons: [line(1980, 'BOS', 82, 21.2), line(1979, 'BOS', 82, 21.3)],
  teams: [],
};

describe('CareerTable', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [CareerTable], providers: [provideRouter([])] });
  });
  function create(season: number) {
    const fixture = TestBed.createComponent(CareerTable);
    fixture.componentRef.setInput('career', CAREER);
    fixture.componentRef.setInput('season', season);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists every season newest first, then the career line', () => {
    const el = create(1979);
    const rows = [...el.querySelectorAll('tbody tr')].map((r) => r.textContent);
    expect(rows[0]).toContain('1980-81');
    expect(rows[1]).toContain('1979-80');
    expect(el.querySelector('tfoot')?.textContent).toContain('2 seasons');
    expect(el.querySelector('tfoot')?.textContent).toContain('24.3');
  });

  it('shows career totals with thousands separators', () => {
    expect(create(1979).querySelector('.totals')?.textContent).toContain('21,797 points');
  });

  it('highlights the season shown, and links each season to its page', () => {
    const el = create(1979);
    expect(el.querySelector('tr.shown')?.textContent).toContain('1979-80');
    const links = [...el.querySelectorAll<HTMLAnchorElement>('tbody th a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/?season=1980', '/?season=1979']);
  });

  it("shows '–' for a stat that wasn't recorded", () => {
    const cells = [...create(1979).querySelectorAll('tbody tr:first-child td')];
    expect(cells.map((c) => c.textContent?.trim())).toContain('–');
  });

  it('links the current season without a parameter', () => {
    const fixture = TestBed.createComponent(CareerTable);
    fixture.componentRef.setInput('career', {
      ...CAREER,
      seasons: [line(DEFAULT_SEASON, 'BOS', 10, 20)],
    });
    fixture.componentRef.setInput('season', DEFAULT_SEASON);
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('tbody th a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/');
  });
});
