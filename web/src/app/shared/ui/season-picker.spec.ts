import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { DEFAULT_SEASON, FIRST_SEASON } from '../../core/season';
import { SeasonPicker } from './season-picker';

describe('SeasonPicker', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SeasonPicker], providers: [provideRouter([])] });
  });

  function create(season: number, seasons: number[] | null = null, param = 'season') {
    const fixture = TestBed.createComponent(SeasonPicker);
    fixture.componentRef.setInput('season', season);
    fixture.componentRef.setInput('seasons', seasons);
    fixture.componentRef.setInput('param', param);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('select') as HTMLSelectElement;
  }
  const labels = (select: HTMLSelectElement) =>
    [...select.options].map((o) => o.textContent?.trim());

  it('offers every season since 1979-80, newest first, with the shown one selected', () => {
    const select = create(1985);
    expect(select.options).toHaveLength(DEFAULT_SEASON - FIRST_SEASON + 1);
    expect(labels(select)[0]).toBe(`${DEFAULT_SEASON}-${String((DEFAULT_SEASON + 1) % 100)}`);
    expect(select.options[select.selectedIndex].textContent?.trim()).toBe('1985-86');
  });

  it('offers only the seasons given, plus the one shown', () => {
    const select = create(DEFAULT_SEASON, [1991, 1979, 1985]);
    expect(labels(select).slice(1)).toEqual(['1991-92', '1985-86', '1979-80']);
  });

  it('puts the season picked in the URL, keeping the rest and dropping the page', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/?sort=reb&page=3');
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const select = create(DEFAULT_SEASON);
    select.value = '1985';
    select.dispatchEvent(new Event('change'));
    expect(router.serializeUrl(navigate.mock.calls[0][0] as never)).toBe('/?sort=reb&season=1985');
  });

  it('leaves the current season out of the URL', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/?season=1985');
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const select = create(1985);
    select.value = String(DEFAULT_SEASON);
    select.dispatchEvent(new Event('change'));
    expect(router.serializeUrl(navigate.mock.calls[0][0] as never)).toBe('/');
  });

  it('writes another parameter when given one, leaving season alone', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/?p1=115&s1=2012');
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const select = create(DEFAULT_SEASON, null, 's2');
    select.value = '1990';
    select.dispatchEvent(new Event('change'));
    expect(router.serializeUrl(navigate.mock.calls[0][0] as never)).toBe(
      '/?p1=115&s1=2012&s2=1990',
    );
  });
});
