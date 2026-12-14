import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Game } from '../../core/api/models';
import { ScoreBug } from './score-bug';
const CLE = { id: 6, abbreviation: 'CLE', fullName: 'Cleveland Cavaliers' };
const NYK = { id: 20, abbreviation: 'NYK', fullName: 'New York Knicks' };
function render(status: string, visitor: number | null, home: number | null) {
  const game: Game = {
    id: 18447,
    date: '2025-12-25',
    season: 2025,
    postseason: false,
    status,
    homeTeam: NYK,
    homeTeamScore: home,
    visitorTeam: CLE,
    visitorTeamScore: visitor,
  };
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(ScoreBug);
  fixture.componentRef.setInput('game', game);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}
describe('ScoreBug', () => {
  it('links to the box score and reads like a sentence', () => {
    const link = render('Final', 124, 126).querySelector('a')!;
    expect(link.getAttribute('href')).toBe('/games/18447');
    expect(link.getAttribute('aria-label')).toBe(
      'Final: Cleveland Cavaliers 124, at New York Knicks 126',
    );
  });
  it('marks the winner, dims the loser and tags a close game', () => {
    const el = render('Final', 124, 126);
    const rows = el.querySelectorAll('.row');
    expect(rows[0].classList).toContain('is-loser'); // visitor on top
    expect(rows[1].classList).toContain('is-winner');
    expect(el.querySelector('.tag')?.textContent?.trim()).toBe('Nail-biter');
  });
  it('shows the quarter with a live dot, and no winner yet', () => {
    const el = render('3rd Qtr', 70, 64);
    expect(el.querySelector('.status.live')?.textContent?.trim()).toBe('3rd Qtr');
    expect(el.querySelector('.is-winner')).toBeNull();
  });
  it('shows the tip-off time and no scores before the game', () => {
    const el = render('2025-12-25T17:00:00Z', null, null);
    expect(el.querySelector('.status')?.textContent?.trim()).toBe('12:00 PM ET');
    expect(el.querySelector('.score')).toBeNull();
  });
});
