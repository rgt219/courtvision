import { cleanRequestPath } from './request-path';

describe('cleanRequestPath', () => {
  it('leaves normal addresses alone', () => {
    expect(cleanRequestPath('/')).toBe('/');
    expect(cleanRequestPath('/players/393?season=2021')).toBe('/players/393?season=2021');
    expect(cleanRequestPath('/players?search=luka%20don%C4%8Di%C4%87')).toBe(
      '/players?search=luka%20don%C4%8Di%C4%87',
    );
  });

  it('turns repeated slashes into one', () => {
    expect(cleanRequestPath('//wp-includes/wlwmanifest.xml')).toBe('/wp-includes/wlwmanifest.xml');
    expect(cleanRequestPath('///')).toBe('/');
    expect(cleanRequestPath('/\\\\example.com')).toBe('/example.com');
  });

  it('never touches the query', () => {
    expect(cleanRequestPath('/players?search=a//b')).toBe('/players?search=a//b');
  });

  it('returns null for a path that cannot be decoded', () => {
    expect(cleanRequestPath('/%ff')).toBeNull();
    expect(cleanRequestPath('/%')).toBeNull();
    expect(cleanRequestPath('/%c0%ae')).toBeNull();
  });
});
