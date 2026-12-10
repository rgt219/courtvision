import { bpmTier, perTier } from './tiers';
describe('perTier', () => {
  it.each([
    [32.1, 'Runaway MVP candidate'],
    [27.5, 'Strong MVP candidate'], // a band's minimum belongs to that band
    [15.0, 'Slightly above average'],
    [14.9, 'Rotation player'],
    [4.0, 'Below NBA level'],
  ])('PER %s → %s', (per: number, expected: string) => {
    expect(perTier(per)).toBe(expected);
  });
});
describe('bpmTier', () => {
  it.each([
    [12.3, 'All-time season'],
    [4.0, 'All-Star consideration'],
    [-0.5, 'Bench player'],
    [-3.1, 'End of bench'],
  ])('BPM %s → %s', (bpm: number, expected: string) => {
    expect(bpmTier(bpm)).toBe(expected);
  });
});
