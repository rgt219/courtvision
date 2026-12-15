import { Game, GameNight, Home, HomeGame, Spotlight } from '../../core/api/models';
import {
  cardStatus,
  firstTab,
  nameLines,
  nextIndex,
  nightTabs,
  positionLabel,
  recordLabel,
  shortDate,
  tonightLine,
} from './home';
const SAS = { id: 27, abbreviation: 'SAS', fullName: 'San Antonio Spurs' };
const CLE = { id: 6, abbreviation: 'CLE', fullName: 'Cleveland Cavaliers' };
function game(status: string | null, homeScore: number | null = null): Game {
  return {
    id: 1,
    date: '2026-12-15',
    season: 2026,
    postseason: false,
    status,
    homeTeam: CLE,
    homeTeamScore: homeScore,
    visitorTeam: SAS,
    visitorTeamScore: homeScore === null ? null : homeScore - 5,
  };
}
function night(date: string, games: Game[] = []): GameNight {
  const list: HomeGame[] = games.map((g) => ({
    game: g,
    homeRecord: { wins: 10, losses: 15 },
    visitorRecord: { wins: 21, losses: 5 },
  }));
  return { date, games: list };
}
function home(parts: Partial<Home>): Home {
  return {
    today: '2026-12-15',
    previous: null,
    current: night('2026-12-15'),
    next: null,
    spotlights: [],
    facts: [],
    ...parts,
  };
}
const WEMBY: Spotlight = {
  tag: 'RIM PROTECTOR',
  playerId: 4,
  name: 'Victor Wembanyama',
  team: 'SAS',
  position: 'F-C',
  stats: [],
  note: '',
};
describe('nightTabs', () => {
  it('says Last night and Tomorrow only when the dates are next to today', () => {
    const tabs = nightTabs(home({ previous: night('2026-12-14'), next: night('2026-12-16') }));
    expect(tabs.map((t) => t.label)).toEqual(['Last night', 'Tonight', 'Tomorrow']);
  });
  it('falls back to the date after a gap, e.g. the All-Star break', () => {
    const tabs = nightTabs(home({ previous: night('2026-12-11'), next: night('2026-12-18') }));
    expect(tabs.map((t) => t.label)).toEqual(['Fri, Dec 11', 'Tonight', 'Fri, Dec 18']);
  });
  it('leaves out nights that do not exist', () => {
    expect(nightTabs(home({})).map((t) => t.key)).toEqual(['current']);
  });
});
describe('firstTab', () => {
  it('opens on tonight when anyone plays', () => {
    const h = home({ previous: night('2026-12-14'), current: night('2026-12-15', [game(null)]) });
    expect(firstTab(h)).toBe('current');
  });
  it('opens on the latest results on a night off', () => {
    expect(firstTab(home({ previous: night('2026-12-14') }))).toBe('previous');
  });
});
describe('small labels', () => {
  it('formats dates, records and positions', () => {
    expect(shortDate('2026-12-17')).toBe('Thu, Dec 17');
    expect(recordLabel({ wins: 21, losses: 5 })).toBe('21-5');
    expect(positionLabel('F-C')).toBe('Forward-Center');
    expect(positionLabel(null)).toBe('');
  });
  it('splits a name over two lines', () => {
    expect(nameLines('Victor Wembanyama')).toEqual(['Victor', 'Wembanyama']);
    expect(nameLines('Karl-Anthony Towns')).toEqual(['Karl-Anthony', 'Towns']);
    expect(nameLines('Nene')).toEqual(['', 'Nene']);
  });
  it('shows the tip time, the clock or the final', () => {
    expect(cardStatus(game('2026-12-16T01:00:00Z'))).toBe('8:00 PM ET');
    expect(cardStatus(game('3rd Qtr', 70))).toBe('3rd Qtr');
    expect(cardStatus(game('Final/OT', 120))).toBe('FINAL/OT');
  });
  it('wraps the carousel', () => {
    expect(nextIndex(0, 3)).toBe(1);
    expect(nextIndex(2, 3)).toBe(0);
    expect(nextIndex(0, 0)).toBe(0);
  });
});
describe('tonightLine', () => {
  it('names the opponent and tip time when his team plays', () => {
    const tonight = night('2026-12-15', [game('2026-12-16T01:00:00Z')]);
    expect(tonightLine(WEMBY, tonight)).toBe('Plays tonight · @ CLE 8:00 PM ET');
  });
  it('says vs for a home game, and past tense once it is over', () => {
    const tonight = night('2026-12-15', [game('Final', 110)]);
    expect(tonightLine({ ...WEMBY, team: 'CLE' }, tonight)).toBe('Played tonight · vs SAS');
  });
  it('falls back when his team is off', () => {
    expect(tonightLine(WEMBY, night('2026-12-15'))).toBe('Season spotlight');
  });
});
