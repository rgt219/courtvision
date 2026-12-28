import { Player } from '../api/models';
import { bioLine, bioRows, draftLine, experienceLine } from './bio';
const JOKIC: Player = {
  id: 246,
  firstName: 'Nikola',
  lastName: 'Jokic',
  position: 'C',
  height: '6-11',
  weightLbs: 284,
  jerseyNumber: '15',
  college: null,
  country: 'Serbia',
  draftYear: 2014,
  draftRound: 2,
  draftNumber: 41,
  team: null,
};
describe('bioLine', () => {
  it('joins the known details with dots', () => {
    expect(bioLine(JOKIC)).toBe('C · 6-11 · 284 lb · Serbia');
  });
  it('skips missing details', () => {
    expect(bioLine({ ...JOKIC, height: null, weightLbs: null })).toBe('C · Serbia');
  });
});
describe('draftLine', () => {
  it('describes a drafted player', () => {
    expect(draftLine(JOKIC)).toBe('2014 draft · Round 2, Pick 41');
  });
  it('describes an undrafted player', () => {
    expect(draftLine({ ...JOKIC, draftYear: 2019, draftRound: null, draftNumber: null })).toBe(
      'Undrafted (2019)',
    );
  });
  it('is null when the draft year is unknown', () => {
    expect(draftLine({ ...JOKIC, draftYear: null })).toBeNull();
  });
});
describe('experienceLine', () => {
  it('counts the seasons and gives the first and last, whatever their order', () => {
    expect(experienceLine([2017, 2015, 2016])).toBe('3 seasons · 2015-16 to 2017-18');
  });
  it('has a shorter form for one season', () => {
    expect(experienceLine([2026])).toBe('1 season · 2026-27');
  });
  it('says when a career reaches back to the start of our records', () => {
    expect(experienceLine([1981, 1980, 1979])).toBe(
      '3 seasons · 1979-80 to 1981-82 (records start in 1979-80)',
    );
  });
  it('is null when he has no games', () => {
    expect(experienceLine([])).toBeNull();
  });
});
describe('bioRows', () => {
  it('lists what we know in a fixed order, skipping the unknown', () => {
    expect(bioRows(JOKIC, [2016, 2015]).map((row) => row.label)).toEqual([
      'Position',
      'Height',
      'Weight',
      'Country',
      'Draft',
      'Experience',
    ]);
  });
  it('formats the values', () => {
    const rows = bioRows({ ...JOKIC, college: 'Mega Basket' }, [2015]);
    expect(rows).toContainEqual({ label: 'Weight', value: '284 lb' });
    expect(rows).toContainEqual({ label: 'College', value: 'Mega Basket' });
    expect(rows).toContainEqual({ label: 'Experience', value: '1 season · 2015-16' });
  });
});
