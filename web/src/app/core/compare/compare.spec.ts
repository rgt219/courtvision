import { CompareStat, compareRows, formatValue, tally } from './compare';

interface Line {
  pts: number | null;
  tov: number | null;
  bpm: number | null;
  gp: number | null;
}

const PTS: CompareStat<Line> = { label: 'Points', value: (l) => l.pts };
const TOV: CompareStat<Line> = {
  label: 'Turnovers',
  value: (l) => l.tov,
  lowerIsBetter: true,
};
const BPM: CompareStat<Line> = { label: 'BPM', value: (l) => l.bpm, signed: true };
const GP: CompareStat<Line> = {
  label: 'Games',
  value: (l) => l.gp,
  digits: 0,
  neutral: true,
};

const jordan: Line = { pts: 31.5, tov: 2.5, bpm: 11.2, gp: 82 };
const lebron: Line = { pts: 26.8, tov: 3.0, bpm: -1.5, gp: 76 };

describe('compareRows', () => {
  it('lights the bigger number, and the smaller one when lower is better', () => {
    const [pts, tov] = compareRows([PTS, TOV], jordan, lebron);

    expect(pts.better).toBe('a');
    expect(tov.better).toBe('a');
    expect(compareRows([PTS], lebron, jordan)[0].better).toBe('b');
  });

  it('formats both sides and splits the bar by share', () => {
    const [pts] = compareRows([PTS], jordan, lebron);

    expect(pts).toEqual({
      label: 'Points',
      aText: '31.5',
      bText: '26.8',
      aShare: 31.5 / (31.5 + 26.8),
      better: 'a',
    });
  });

  it('splits the bar down the middle when a number is negative or missing', () => {
    const [bpm] = compareRows([BPM], jordan, lebron);
    const [missing] = compareRows([PTS], jordan, { ...lebron, pts: null });

    expect(bpm.aShare).toBe(0.5);
    expect(bpm.better).toBe('a');
    expect(missing.aShare).toBe(0.5);
  });

  it('lights neither side for a neutral row, a missing value or a tie as shown', () => {
    const [gp] = compareRows([GP], jordan, lebron);
    const [missing] = compareRows([PTS], jordan, { ...lebron, pts: null });
    const [tie] = compareRows(
      [PTS],
      { ...jordan, pts: 25.04 },
      { ...lebron, pts: 25.01 },
    );

    expect(gp.better).toBeNull();
    expect(missing.better).toBeNull();
    expect(missing.bText).toBe('—');
    expect(tie.better).toBeNull(); // both read 25.0
  });

  it('keeps the rows in the order of the stats', () => {
    const rows = compareRows([GP, PTS, TOV, BPM], jordan, lebron);

    expect(rows.map((r) => r.label)).toEqual(['Games', 'Points', 'Turnovers', 'BPM']);
  });
});

describe('formatValue', () => {
  it('uses the digits, sign and suffix of the stat', () => {
    expect(formatValue(4.24, BPM)).toBe('+4.2');
    expect(formatValue(-1.5, BPM)).toBe('-1.5');
    expect(formatValue(82, GP)).toBe('82');
    expect(formatValue(48.13, { label: 'FG%', value: () => null, suffix: '%' })).toBe(
      '48.1%',
    );
    expect(formatValue(null, PTS)).toBe('—');
  });
});

describe('tally', () => {
  it('counts the rows each side wins', () => {
    const rows = compareRows([GP, PTS, TOV, BPM], jordan, lebron);

    expect(tally(rows)).toEqual({ a: 3, b: 0 });
  });
});
