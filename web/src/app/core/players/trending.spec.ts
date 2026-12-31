import { TrendingPlayer } from '../api/models';
import { signedJump, splitTrends, weekLabel } from './trending';

function player(id: number, name: string, jump: number | null): TrendingPlayer {
  return {
    playerId: id,
    name,
    teamId: 1,
    team: 'DEN',
    recentGames: 3,
    earlierGames: 28,
    recentGameScore: null,
    earlierGameScore: null,
    jump,
    recentPoints: null,
    earlierPoints: null,
  };
}

describe('splitTrends', () => {
  const players = [
    player(1, 'Cade', 4.2),
    player(2, 'Jalen', -6.1),
    player(3, 'Anthony', 9.8),
    player(4, 'Steady', 0),
    player(5, 'Trae', -2.4),
    player(6, 'Unknown', null),
  ];

  it('lists risers biggest first and fallers biggest drop first', () => {
    const { heatingUp, coolingOff } = splitTrends(players, 5);

    expect(heatingUp.map((p) => p.name)).toEqual(['Anthony', 'Cade']);
    expect(coolingOff.map((p) => p.name)).toEqual(['Jalen', 'Trae']);
  });

  it('leaves out a jump of 0 and a missing jump', () => {
    const { heatingUp, coolingOff } = splitTrends(players, 5);
    const names = [...heatingUp, ...coolingOff].map((p) => p.name);

    expect(names).not.toContain('Steady');
    expect(names).not.toContain('Unknown');
  });

  it('keeps only the first `size` of each, breaking ties by name', () => {
    const tied = [player(1, 'Zion', 5), player(2, 'Amen', 5), player(3, 'Bam', 3)];

    expect(splitTrends(tied, 2).heatingUp.map((p) => p.name)).toEqual(['Amen', 'Zion']);
  });

  it("doesn't reorder the list it was given", () => {
    const copy = [...players];

    splitTrends(players, 5);

    expect(players).toEqual(copy);
  });
});

describe('weekLabel', () => {
  it('names the month once inside a month, twice across two', () => {
    expect(weekLabel('2026-12-24', '2026-12-30')).toBe('Dec 24 – 30');
    expect(weekLabel('2026-12-28', '2027-01-03')).toBe('Dec 28 – Jan 3');
  });

  it('is empty without dates', () => {
    expect(weekLabel(null, null)).toBe('');
  });
});

describe('signedJump', () => {
  it('signs rises and drops, and leaves 0 bare', () => {
    expect(signedJump(8.94)).toBe('+8.9');
    expect(signedJump(-3.1)).toBe('−3.1');
    expect(signedJump(0)).toBe('0.0');
  });
});
