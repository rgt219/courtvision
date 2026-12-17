import { TeamGame } from './team-games';
import { localIsoDate, nextGame } from './next-game';

function game(id: number, date: string, result: 'W' | 'L' | null): TeamGame {
  return {
    id,
    date,
    home: true,
    opponent: { id: 14, abbreviation: 'LAL', fullName: 'Los Angeles Lakers' },
    teamScore: result ? 110 : null,
    opponentScore: result ? 100 : null,
    result,
    margin: result ? 10 : null,
    postseason: false,
  };
}

describe('localIsoDate', () => {
  it('uses the local calendar day, zero-padded', () => {
    expect(localIsoDate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('nextGame', () => {
  it('is the first unplayed game from today on', () => {
    const games = [
      game(1, '2026-12-10', 'W'),
      game(2, '2026-12-12', null), // postponed: in the past, never played
      game(3, '2026-12-17', null),
      game(4, '2026-12-19', null),
    ];
    expect(nextGame(games, '2026-12-17')?.id).toBe(3);
  });

  it('is null when every game is played (between seasons)', () => {
    expect(nextGame([game(1, '2026-04-12', 'L')], '2026-07-01')).toBeNull();
  });
});
