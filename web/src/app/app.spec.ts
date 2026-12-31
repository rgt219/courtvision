import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    });
  });
  it('renders the brand and the main navigation', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.brand')?.textContent).toContain('CourtVision');
    expect(el.querySelectorAll('nav li')).toHaveLength(5);
  });
  it('only links the pages that exist', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const links = [...fixture.nativeElement.querySelectorAll('nav a.nav-link')].map((a: Element) =>
      a.textContent?.trim(),
    );
    expect(links).toEqual(['Games', 'Leaders', 'Rankings', 'Players', 'Teams']);
  });
});
