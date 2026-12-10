import { Player } from '../api/models';
import { bioLine, draftLine } from './bio';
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
