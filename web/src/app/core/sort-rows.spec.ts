import { sortRows } from './sort-rows';
interface Row {
  name: string;
  pts: number | null;
}
const ROWS: Row[] = [
  { name: 'Murray', pts: 25.5 },
  { name: 'Braun', pts: null },
  { name: 'Jokic', pts: 27.7 },
  { name: 'Watson', pts: 14.9 },
];
describe('sortRows', () => {
  it('sorts numbers high to low, missing values last', () => {
    expect(sortRows(ROWS, 'pts', 'desc').map((r) => r.name)).toEqual([
      'Jokic',
      'Murray',
      'Watson',
      'Braun',
    ]);
  });
  it('keeps missing values last when sorting low to high too', () => {
    expect(sortRows(ROWS, 'pts', 'asc').map((r) => r.name)).toEqual([
      'Watson',
      'Murray',
      'Jokic',
      'Braun',
    ]);
  });
  it('sorts text alphabetically', () => {
    expect(sortRows(ROWS, 'name', 'asc').map((r) => r.name)).toEqual([
      'Braun',
      'Jokic',
      'Murray',
      'Watson',
    ]);
  });
  it('returns a new array and leaves the original alone', () => {
    const sorted = sortRows(ROWS, 'pts', 'desc');
    expect(sorted).not.toBe(ROWS);
    expect(ROWS[0].name).toBe('Murray');
  });
});
