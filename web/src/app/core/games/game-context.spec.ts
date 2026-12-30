import { BoxScoreLine, GameFlow, TeamGameStats } from '../api/models';
import { Totals, totalsOf } from './box-score';
import { comparisonRows, topPerformers } from './game-context';

function line(
  playerId: number,
  team: string,
  pts: number,
  reb: number,
  ast: number,
  fg3m: number,
) {
  return {
    playerId,
    playerName: `Player ${playerId}`,
    team,
    minutes: '30:00',
    pts,
    reb,
    oreb: 1,
    dreb: reb - 1,
    ast,
    stl: 1,
    blk: 0,
    turnover: 2,
    pf: 2,
    fgm: 8,
    fga: 16,
    fg3m,
    fg3a: fg3m * 2,
    ftm: 2,
    fta: 4,
  } satisfies BoxScoreLine;
}

describe('topPerformers', () => {
  it('finds the leader in each stat, the first listed winning a tie', () => {
    const top = topPerformers([
      line(1, 'BOS', 31, 6, 4, 5),
      line(2, 'NYK', 24, 14, 9, 2),
      line(3, 'BOS', 31, 3, 9, 1),
    ]);

    expect(top.map((t) => [t.label, t.playerId, t.value])).toEqual([
      ['Points', 1, 31],
      ['Rebounds', 2, 14],
      ['Assists', 2, 9],
      ['Threes', 1, 5],
    ]);
  });

  it('is empty without a box score', () => {
    expect(topPerformers([])).toEqual([]);
  });
});

describe('comparisonRows', () => {
  const away: Totals = totalsOf([line(1, 'BOS', 30, 10, 5, 4)]);
  const home: Totals = totalsOf([line(2, 'NYK', 20, 10, 8, 2)]);
  const stats = (team: string, paint: number | null): TeamGameStats => ({
    team,
    pointsPaint: paint,
    pointsFastBreak: 10,
    pointsOffTurnovers: 12,
    pointsSecondChance: 8,
  });
  const flow: GameFlow = {
    homeBiggestLead: 6,
    visitorBiggestLead: 14,
    homeLongestRun: 9,
    visitorLongestRun: 11,
    leadChanges: 7,
    timesTied: 5,
  };

  it('starts with shooting, as percentages, and marks the better side', () => {
    const [fg, threes] = comparisonRows(away, home, { away: null, home: null }, null);

    expect(fg).toMatchObject({ label: 'Field goal %', awayText: '50.0%', better: null });
    expect(threes).toMatchObject({ awayText: '50.0%', homeText: '50.0%', better: null });
  });

  it('counts fewer turnovers as better, and splits each bar by share', () => {
    const rows = comparisonRows(
      { ...away, turnover: 10 },
      { ...home, turnover: 15 },
      { away: null, home: null },
      null,
    );
    const turnovers = rows.find((r) => r.label === 'Turnovers')!;
    const assists = rows.find((r) => r.label === 'Assists')!;

    expect(turnovers.better).toBe('away');
    expect(assists).toMatchObject({ away: 5, home: 8, better: 'home' });
    expect(assists.awayShare).toBeCloseTo(5 / 13);
  });

  it('adds the scoring breakdown and the flow when the game has them', () => {
    const rows = comparisonRows(
      away,
      home,
      { away: stats('BOS', 40), home: stats('NYK', 52) },
      flow,
    );
    const labels = rows.map((r) => r.label);

    expect(labels).toContain('Points in the paint');
    expect(rows.find((r) => r.label === 'Biggest lead')).toMatchObject({
      away: 14,
      home: 6,
    });
    expect(rows.find((r) => r.label === 'Longest run')).toMatchObject({
      away: 11,
      home: 9,
    });
  });

  it('leaves out a breakdown row either team lacks, and the flow without plays', () => {
    const none: GameFlow = { ...flow, homeBiggestLead: 0, visitorBiggestLead: 0 };
    const rows = comparisonRows(
      away,
      home,
      { away: stats('BOS', null), home: stats('NYK', 52) },
      none,
    );
    const labels = rows.map((r) => r.label);

    expect(labels).not.toContain('Points in the paint');
    expect(labels).toContain('Fast break points');
    expect(labels).not.toContain('Biggest lead');
  });
});
