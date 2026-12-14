import { Game } from '../api/models';
import { formatRecord, lastPlayed, recordOf, streakOf, toTeamGames } from './team-games';
const DEN = { id: 1, abbreviation: 'DEN', fullName: 'Denver Nuggets' };
const LAL = { id: 2, abbreviation: 'LAL', fullName: 'Los Angeles Lakers' };
const BOS = { id: 3, abbreviation: 'BOS', fullName: 'Boston Celtics' };
function game(
  id: number,
  home: typeof DEN,
  visitor: typeof DEN,
  homeScore: number | null,
  visitorScore: number | null,
): Game {
  return {
    id,
    date: `2025-10-${20 + id}`,
    season: 2025,
    postseason: false,
    status: homeScore === null ? '7:00 PM ET' : 'Final',
    homeTeam: home,
    homeTeamScore: homeScore,
    visitorTeam: visitor,
    visitorTeamScore: visitorScore,
  };
}
// DEN: beats LAL at home, loses at BOS, beats BOS at home, then an unplayed game
const GAMES = [
  game(1, DEN, LAL, 115, 108),
  game(2, BOS, DEN, 120, 110),
  game(3, DEN, BOS, 101, 99),
  game(4, LAL, DEN, null, null),
];
describe('toTeamGames', () => {
  const den = toTeamGames(GAMES, DEN.id);
  it('sees each game from the chosen team’s side', () => {
    expect(den[1]).toMatchObject({
      home: false,
      opponent: BOS,
      teamScore: 110,
      opponentScore: 120,
      result: 'L',
      margin: -10,
    });
    expect(den[0]).toMatchObject({ home: true, opponent: LAL, result: 'W', margin: 7 });
  });
  it('leaves unplayed games without a result', () => {
    expect(den[3]).toMatchObject({ result: null, margin: null, opponent: LAL });
  });
});
describe('record, streak and last games', () => {
  const den = toTeamGames(GAMES, DEN.id);
  it('counts wins and losses among played games', () => {
    expect(formatRecord(recordOf(den))).toBe('2-1');
  });
  it('reports the current streak', () => {
    expect(streakOf(den)).toBe('W1');
    expect(streakOf(toTeamGames(GAMES, BOS.id))).toBe('L1');
    expect(streakOf([])).toBe('');
  });
  it('returns the most recent played games, oldest first', () => {
    expect(lastPlayed(den, 2).map((g) => g.id)).toEqual([2, 3]);
  });
});
