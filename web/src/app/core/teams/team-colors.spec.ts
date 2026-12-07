import { readableTextOn, teamColors } from './team-colors';
describe('teamColors', () => {
  it('knows every team by abbreviation', () => {
    expect(teamColors('DEN').primary).toBe('#FEC524');
  });
  it('falls back to the brand colors for an unknown abbreviation', () => {
    expect(teamColors('XYZ').primary).toBe('#FF7A1A');
  });
});
describe('readableTextOn', () => {
  it.each([
    ['#FEC524', '#06080e'], // Denver gold: dark text
    ['#E5E5E5', '#06080e'], // Brooklyn light gray: dark text
    ['#007AC1', '#ffffff'], // Thunder blue: white text
    ['#C8102E', '#ffffff'], // red: white text
  ])('%s → %s', (background, expected) => {
    expect(readableTextOn(background)).toBe(expected);
  });
});
