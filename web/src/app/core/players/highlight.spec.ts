import { fold, highlight } from './highlight';
describe('fold', () => {
  it('removes accents and lowercases', () => {
    expect(fold('Jokić')).toBe('jokic');
    expect(fold('DONČIĆ')).toBe('doncic');
  });
});

describe('highlight', () => {
  it('marks the matching part of a name', () => {
    expect(highlight('LeBron James', 'bron')).toEqual([
      { text: 'Le', match: false },
      { text: 'Bron', match: true },
      { text: ' James', match: false },
    ]);
  });
  it('ignores accents, but keeps them in the output', () => {
    expect(highlight('Nikola Jokić', 'jokic')).toEqual([
      { text: 'Nikola ', match: false },
      { text: 'Jokić', match: true },
    ]);
  });
  it('returns the whole text unmarked when nothing matches or the query is empty', () => {
    expect(highlight('Stephen Curry', 'zzz')).toEqual([{ text: 'Stephen Curry', match: false }]);
    expect(highlight('Stephen Curry', ' ')).toEqual([{ text: 'Stephen Curry', match: false }]);
  });
});
