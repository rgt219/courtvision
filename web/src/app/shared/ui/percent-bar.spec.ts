import { TestBed } from '@angular/core/testing';
import { PercentBar } from './percent-bar';
describe('PercentBar', () => {
  function render(value: number | null, max: number) {
    const fixture = TestBed.createComponent(PercentBar);
    fixture.componentRef.setInput('label', 'TS%');
    fixture.componentRef.setInput('value', value);
    fixture.componentRef.setInput('max', max);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }
  it('shows the value and fills the bar in proportion to max', () => {
    const el = render(60, 75);
    expect(el.textContent).toContain('60.0%');
    expect(el.querySelector<HTMLElement>('.fill')?.style.getPropertyValue('--fill')).toBe('0.8');
  });
  it('never overfills, and shows a dash for a missing value', () => {
    expect(
      render(120, 100).querySelector<HTMLElement>('.fill')?.style.getPropertyValue('--fill'),
    ).toBe('1');
    const empty = render(null, 100);
    expect(empty.textContent).toContain('–');
    expect(empty.querySelector<HTMLElement>('.fill')?.style.getPropertyValue('--fill')).toBe('0');
  });
});
