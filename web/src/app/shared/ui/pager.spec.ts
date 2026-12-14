import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Pager } from './pager';
function render(page: number, totalPages: number) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Pager);
  fixture.componentRef.setInput('page', page);
  fixture.componentRef.setInput('totalPages', totalPages);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}
describe('Pager', () => {
  it('shows the page window, with gaps', () => {
    const el = render(10, 20);
    const labels = [...el.querySelectorAll('.num, .gap')].map((n) => n.textContent?.trim());
    expect(labels).toEqual(['1', '…', '9', '10', '11', '…', '20']);
  });
  it('marks the current page, and links the others with ?page=', () => {
    const el = render(10, 20);
    const current = el.querySelector('[aria-current="page"]')!;
    expect(current.textContent?.trim()).toBe('10');
    const next = [...el.querySelectorAll('a.num')].find((a) => a.textContent?.trim() === '11')!;
    expect(next.getAttribute('href')).toBe('/?page=11');
  });
  it('leaves ?page= out for page 1, and turns off Previous on it', () => {
    const el = render(1, 5);
    const first = [...el.querySelectorAll('a.num')].find((a) => a.textContent?.trim() === '1')!;
    expect(first.getAttribute('href')).toBe('/');
    expect(el.querySelector('a.step')?.getAttribute('aria-disabled')).toBe('true');
  });
  it('draws nothing when everything fits on one page', () => {
    expect(render(1, 1).querySelector('nav')).toBeNull();
  });
});
