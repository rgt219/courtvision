import { Team } from '../api/models';
import { filterByConference } from './conference';
const team = (id: number, fullName: string, conference: 'East' | 'West'): Team => ({
  id,
  abbreviation: fullName.slice(0, 3).toUpperCase(),
  city: '',
  name: fullName,
  fullName,
  conference,
  division: null,
});

const TEAMS = [
  team(1, 'Denver Nuggets', 'West'),
  team(2, 'Boston Celtics', 'East'),
  team(3, 'Atlanta Hawks', 'East'),
];
describe('filterByConference', () => {
  it('returns every team, alphabetically, for All', () => {
    expect(filterByConference(TEAMS, 'All').map((t) => t.fullName)).toEqual([
      'Atlanta Hawks',
      'Boston Celtics',
      'Denver Nuggets',
    ]);
  });
  it('keeps only the chosen conference', () => {
    expect(filterByConference(TEAMS, 'East').map((t) => t.id)).toEqual([3, 2]);
    expect(filterByConference(TEAMS, 'West').map((t) => t.id)).toEqual([1]);
  });
  it('does not reorder the original array', () => {
    filterByConference(TEAMS, 'All');
    expect(TEAMS.map((t) => t.id)).toEqual([1, 2, 3]);
  });
});
