import { BAR_GAP, BAR_WIDTH, marginBars } from './margin-bars';
describe('marginBars', () => {
  const bars = marginBars([10, -5, 0], 120);
  it('draws wins above the middle line and losses below it', () => {
    expect(bars[0].won).toBe(true);
    expect(bars[0].y + bars[0].height).toBe(60);
    expect(bars[1].won).toBe(false);
    expect(bars[1].y).toBe(60);
  });
  it('scales so the biggest margin almost fills half the chart', () => {
    expect(bars[0].height).toBe(56);
    expect(bars[1].height).toBe(28);
  });
  it('gives ties a small minimum bar so every game is visible', () => {
    expect(bars[2].height).toBe(2);
  });
  it('places bars side by side', () => {
    expect(bars.map((b) => b.x)).toEqual([0, BAR_WIDTH + BAR_GAP, 2 * (BAR_WIDTH + BAR_GAP)]);
  });
});
