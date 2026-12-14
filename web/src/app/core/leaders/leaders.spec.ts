import { LeaderRow, PlayerImpact } from '../api/models';
import {
  RaceRow,
  formatStat,
  fromImpact,
  fromLeaders,
  leadBy,
  nextDir,
  parseColumn,
  parseDir,
  parsePage,
  parsePosition,
  raceShares,
} from './leaders';
const race = (...values: number[]): RaceRow[] =>
  values.map((value, i) => ({
    rank: i + 1,
    playerId: i + 1,
    name: `Player ${i + 1}`,
    team: 'DEN',
    value,
  }));
describe('fromLeaders and fromImpact', () => {
  it('turns both endpoints into the same rows', () => {
    const leaders: LeaderRow[] = [
      {
        standing: 1,
        playerId: 7,
        playerName: 'Luka Doncic',
        team: 'LAL',
        gamesPlayed: 64,
        statValue: 33.5,
      },
      {
        standing: 2,
        playerId: 9,
        playerName: 'No Value',
        team: 'LAL',
        gamesPlayed: 30,
        statValue: null,
      },
    ];
    expect(fromLeaders(leaders)).toEqual([
      { rank: 1, playerId: 7, name: 'Luka Doncic', team: 'LAL', value: 33.5 },
    ]);
    const impact: PlayerImpact[] = [
      {
        playerId: 3,
        player: 'Nikola Jokic',
        team: 'DEN',
        gamesPlayed: 65,
        minutes: 2270,
        per: 31.9,
        obpm: 9,
        dbpm: 2.6,
        bpm: 11.6,
        vorp: 8,
      },
    ];
    expect(fromImpact(impact, 'BPM')[0].value).toBe(11.6);
  });
  it('gives impact rows a rank, sharing it when the shown values tie', () => {
    const row = (playerId: number, per: number): PlayerImpact => ({
      playerId,
      player: `P${playerId}`,
      team: 'DEN',
      gamesPlayed: 60,
      minutes: 2000,
      per,
      obpm: 0,
      dbpm: 0,
      bpm: 0,
      vorp: 0,
    });
    expect(
      fromImpact([row(1, 30.04), row(2, 29.96), row(3, 25)], 'PER').map((r) => r.rank),
    ).toEqual([1, 1, 3]);
  });
});
describe('raceShares', () => {
  it('measures every bar against the leader', () => {
    expect(raceShares(race(30, 24, 15))).toEqual([1, 0.8, 0.5]);
  });
  it('gives a negative value an empty bar, and copes with no rows', () => {
    expect(raceShares(race(4, -1))).toEqual([1, 0]);
    expect(raceShares([])).toEqual([]);
  });
});
describe('leadBy', () => {
  it('is the gap between first and second, to one decimal', () => {
    expect(leadBy(race(33.5, 31.1, 29))).toBe(2.4);
    expect(leadBy(race(12.9, 12.9))).toBe(0);
  });
  it('is null without a second place', () => {
    expect(leadBy(race(10))).toBeNull();
  });
});
describe('reading the URL', () => {
  it('accepts a column in any case, and falls back to points', () => {
    expect(parseColumn('reb')).toBe('REB');
    expect(parseColumn('FG3')).toBe('FG3');
    expect(parseColumn('banana')).toBe('PTS');
    expect(parseColumn(undefined)).toBe('PTS');
  });
  it('reads the direction and position', () => {
    expect(parseDir('asc')).toBe('asc');
    expect(parseDir('sideways')).toBe('desc');
    expect(parsePosition('c')).toBe('C');
    expect(parsePosition('PG')).toBeNull();
  });
  it('only accepts whole page numbers from 1 up', () => {
    expect(parsePage('3')).toBe(3);
    expect(parsePage('0')).toBe(1);
    expect(parsePage('-2')).toBe(1);
    expect(parsePage('2.5')).toBe(1);
    expect(parsePage('two')).toBe(1);
    expect(parsePage(undefined)).toBe(1);
  });
});
describe('nextDir', () => {
  it('flips the sorted column, and starts a new column high to low', () => {
    expect(nextDir('PTS', 'desc', 'PTS')).toBe('asc');
    expect(nextDir('PTS', 'asc', 'PTS')).toBe('desc');
    expect(nextDir('PTS', 'asc', 'REB')).toBe('desc');
  });
});
describe('formatStat', () => {
  it('rounds, signs and shows a dash for missing values', () => {
    expect(formatStat(33.47)).toBe('33.5');
    expect(formatStat(4.2, 1, true)).toBe('+4.2');
    expect(formatStat(-1.5, 1, true)).toBe('-1.5');
    expect(formatStat(64, 0)).toBe('64');
    expect(formatStat(null)).toBe('–');
  });
});
