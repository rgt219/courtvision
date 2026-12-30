import { Play, Shot, WinPoint } from '../api/models';
import {
  colorDistance,
  courtPoint,
  gameSeconds,
  gameSides,
  labelPeriod,
  periodLabel,
  periodMarks,
  periodOptions,
  probabilityArea,
  probabilityLine,
  shootingLine,
  visiblePlays,
  winSummary,
} from './game-detail';

function play(seq: number, period: number, scoringPlay = false): Play {
  return {
    seq,
    period,
    clock: '6:00',
    elapsedSeconds: null,
    team: 'BOS',
    type: 'Jump Shot',
    text: `play ${seq}`,
    homeScore: 0,
    visitorScore: 0,
    scoringPlay,
    scoreValue: scoringPlay ? 2 : null,
  };
}

function point(elapsedSeconds: number, homeWinProbability: number, period = 1): WinPoint {
  return {
    period,
    clock: '6:00',
    elapsedSeconds,
    homeScore: 0,
    visitorScore: 0,
    homeWinProbability,
  };
}

function shot(xFt: number | null, yFt: number | null, made = true): Shot {
  return {
    playerId: 1,
    player: 'Jayson Tatum',
    team: 'BOS',
    period: 1,
    clock: '6:00',
    elapsedSeconds: 360,
    made,
    shotValue: 2,
    shotType: 'Jump Shot',
    distanceFt: 10,
    xFt,
    yFt,
    zone: 'Mid-Range',
  };
}

describe('periodLabel', () => {
  it('names quarters and overtimes', () => {
    expect([1, 4, 5, 6, 7].map(periodLabel)).toEqual(['Q1', 'Q4', 'OT', '2OT', '3OT']);
  });
});

describe('periodOptions and labelPeriod', () => {
  const plays = [play(1, 1), play(2, 2), play(3, 2), play(4, 5)];

  it('offers All, then each period the game had', () => {
    expect(periodOptions(plays)).toEqual(['All', 'Q1', 'Q2', 'OT']);
  });

  it('turns a label back into its period', () => {
    expect(labelPeriod('OT', plays)).toBe(5);
    expect(labelPeriod('All', plays)).toBeNull();
  });
});

describe('visiblePlays', () => {
  const plays = [play(1, 1), play(2, 1, true), play(3, 2, true), play(4, 2)];

  it('keeps everything with no filter', () => {
    expect(visiblePlays(plays, null, false)).toHaveLength(4);
  });

  it('keeps one period', () => {
    expect(visiblePlays(plays, 2, false).map((p) => p.seq)).toEqual([3, 4]);
  });

  it('keeps only scores, in one period or all of them', () => {
    expect(visiblePlays(plays, null, true).map((p) => p.seq)).toEqual([2, 3]);
    expect(visiblePlays(plays, 1, true).map((p) => p.seq)).toEqual([2]);
  });
});

describe('gameSeconds and periodMarks', () => {
  it('adds five minutes per overtime', () => {
    expect(gameSeconds(4)).toBe(2880);
    expect(gameSeconds(6)).toBe(3480);
  });

  it('splits the width by time, labels in the middle of each period', () => {
    expect(periodMarks(4, 400)).toEqual([
      { start: 0, middle: 50, label: 'Q1' },
      { start: 100, middle: 150, label: 'Q2' },
      { start: 200, middle: 250, label: 'Q3' },
      { start: 300, middle: 350, label: 'Q4' },
    ]);
  });
});

describe('probabilityLine and probabilityArea', () => {
  const points = [point(0, 0.5), point(1440, 0.75), point(2880, 1)];

  it('runs left to right in time, 100% at the top', () => {
    expect(probabilityLine(points, 2880, 600, 200)).toBe('M0 100 L300 50 L600 0');
  });

  it('is empty without points', () => {
    expect(probabilityLine([], 2880, 600, 200)).toBe('');
    expect(probabilityArea([], 2880, 600, 200)).toBe('');
  });

  it('closes along the 50% line for filling', () => {
    expect(probabilityArea(points, 2880, 600, 200)).toBe(
      'M0 100 L0 100 L300 50 L600 0 L600 100 Z',
    );
  });
});

describe('winSummary', () => {
  it('says where it started and how close the winner came to losing', () => {
    const points = [point(0, 0.6), point(1500, 0.2, 3), point(2880, 1, 4)];

    expect(winSummary(points, 'BOS', 'NYK')).toBe(
      'BOS started at 60% to win. ' +
        "BOS's chances fell as low as 20% (Q3, 6:00) before they won.",
    );
  });

  it('works from the visitors side when they win', () => {
    const points = [point(0, 0.6), point(600, 0.9), point(2880, 0)];

    expect(winSummary(points, 'BOS', 'NYK')).toContain(
      "NYK's chances fell as low as 10%",
    );
  });
});

describe('courtPoint', () => {
  it('measures from the baseline: the basket is 5.25 ft in', () => {
    expect(courtPoint(shot(25, 0))).toEqual({ x: 25, y: 5.25 });
    expect(courtPoint(shot(3, 8))).toEqual({ x: 3, y: 13.25 });
  });

  it('leaves out shots with no spot or from past half court', () => {
    expect(courtPoint(shot(null, 4))).toBeNull();
    expect(courtPoint(shot(25, 60))).toBeNull();
  });
});

describe('shootingLine', () => {
  it('counts makes, attempts and the percentage', () => {
    expect(shootingLine([shot(1, 1), shot(1, 1, false), shot(1, 1, false)])).toBe(
      '1 of 3 · 33%',
    );
    expect(shootingLine([])).toBe('No shots');
  });
});

describe('gameSides', () => {
  it('keeps both primaries when they differ', () => {
    expect(gameSides('BOS', 'NYK').away.color).toBe('#F58426');
  });

  it('switches the visitors to their secondary when the primaries look alike', () => {
    expect(colorDistance('#FDB927', '#FEC524')).toBeLessThan(90);
    expect(gameSides('DEN', 'LAL').away.color).toBe('#7A3FB8');
  });
});
