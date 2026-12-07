import { TeamRating } from '../api/models';
import { ordinal, rankOf } from './ratings';
const rating = (teamId: number, offRating: number, defRating: number): TeamRating => ({
  standing: 0,
  teamId,
  team: '',
  gamesPlayed: 1,
  wins: 0,
  losses: 0,
  pace: 98,
  offRating,
  defRating,
  netRating: offRating - defRating,
});
const RATINGS = [rating(1, 118, 110), rating(2, 112, 105), rating(3, 115, 116)];
describe('rankOf', () => {
  it('ranks higher offensive ratings first', () => {
    expect(rankOf(RATINGS, 1, 'offRating')).toBe(1);
    expect(rankOf(RATINGS, 2, 'offRating')).toBe(3);
  });
  it('ranks lower defensive ratings first', () => {
    expect(rankOf(RATINGS, 2, 'defRating')).toBe(1);
    expect(rankOf(RATINGS, 3, 'defRating')).toBe(3);
  });
  it('returns null for a team without a rating', () => {
    expect(rankOf(RATINGS, 99, 'netRating')).toBeNull();
  });
});
describe('ordinal', () => {
  it.each([
    [1, '1st'],
    [2, '2nd'],
    [3, '3rd'],
    [4, '4th'],
    [11, '11th'],
    [12, '12th'],
    [13, '13th'],
    [21, '21st'],
    [30, '30th'],
  ])('%i → %s', (n: number, expected: string) => {
    expect(ordinal(n)).toBe(expected);
  });
});
