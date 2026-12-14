import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import {
  CartState,
  DRILL_ROUTES,
  OrdinalPipe,
  Pager,
  ProductFilter,
  ResultChip,
  SHIPPING_LABELS,
  ScorerList,
  Stepper,
  shippingCost,
  topN,
} from './drills';

/** The element's text with runs of whitespace collapsed, so template line breaks don't matter. */
const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('W1 · CartState', () => {
  const tee = { sku: 'TEE', name: 'T-shirt', price: 20 };
  const cap = { sku: 'CAP', name: 'Cap', price: 15 };

  it('starts empty', () => {
    const cart = new CartState();
    expect(cart.count()).toBe(0);
    expect(cart.total()).toBe(0);
  });

  it('adds a new line, or bumps the quantity of an existing one', () => {
    const cart = new CartState();
    cart.add(tee);
    cart.add(tee);
    cart.add(cap);
    expect(cart.items().map((i) => [i.sku, i.qty])).toEqual([['TEE', 2], ['CAP', 1]]);
    expect(cart.count()).toBe(3);
    expect(cart.total()).toBe(55);
  });

  it('replaces the array instead of changing it, so signals notice', () => {
    const cart = new CartState();
    const before = cart.items();
    cart.add(tee);
    expect(cart.items()).not.toBe(before);
    expect(before).toEqual([]);
  });
});

describe('W2 · ProductFilter', () => {
  it('keeps products whose name contains the query, ignoring case and spaces', () => {
    const filter = new ProductFilter();
    filter.products.set([
      { name: 'Running shoes', price: 90 },
      { name: 'Rain jacket', price: 120 },
      { name: 'Socks', price: 8 },
    ]);
    expect(filter.visible().length).toBe(3);
    filter.query.set('  SHOE ');
    expect(filter.visible().map((p) => p.name)).toEqual(['Running shoes']);
  });

  it('updates when the products change, not only the query', () => {
    const filter = new ProductFilter();
    filter.query.set('cap');
    expect(filter.visible()).toEqual([]);
    filter.products.set([{ name: 'Wool cap', price: 25 }]);
    expect(filter.visible().map((p) => p.name)).toEqual(['Wool cap']);
  });
});

describe('W3 · Shipping', () => {
  it('has a label for every option', () => {
    expect(Object.keys(SHIPPING_LABELS).sort()).toEqual(['express', 'pickup', 'standard']);
  });

  it('prices each option', () => {
    expect(shippingCost('pickup', 10)).toBe(0);
    expect(shippingCost('express', 200)).toBe(15);
    expect(shippingCost('standard', 49.99)).toBe(5);
    expect(shippingCost('standard', 50)).toBe(0);
  });
});

describe('W4 · ResultChip', () => {
  it('shows result, score, venue, opponent and a short date', () => {
    const fixture = TestBed.createComponent(ResultChip);
    fixture.componentRef.setInput('game', { date: '2026-04-08', home: true, opponent: 'MEM', us: 136, them: 119 });
    fixture.detectChanges();
    expect(text(fixture.nativeElement)).toBe('W 136–119 vs MEM · Apr 8');
  });

  it('uses @ for a road game', () => {
    const fixture = TestBed.createComponent(ResultChip);
    fixture.componentRef.setInput('game', { date: '2026-02-19', home: false, opponent: 'LAC', us: 114, them: 115 });
    fixture.detectChanges();
    expect(text(fixture.nativeElement)).toBe('L 114–115 @ LAC · Feb 19');
  });
});

describe('W5 · OrdinalPipe', () => {
  const ordinal = new OrdinalPipe();

  it.each([
    [1, '1st'],
    [2, '2nd'],
    [3, '3rd'],
    [4, '4th'],
    [11, '11th'],
    [12, '12th'],
    [13, '13th'],
    [21, '21st'],
    [22, '22nd'],
    [30, '30th'],
    [101, '101st'],
    [111, '111th'],
  ])('%i → %s', (n, expected) => {
    expect(ordinal.transform(n)).toBe(expected);
  });

  it('shows a dash for a missing rank', () => {
    expect(ordinal.transform(null)).toBe('–');
  });
});

describe('W6 · ScorerList', () => {
  function render(players: { id: number; name: string; ppg: number }[]) {
    const fixture = TestBed.createComponent(ScorerList);
    fixture.componentRef.setInput('players', players);
    fixture.detectChanges();
    return fixture;
  }

  it('lists each player with one decimal', () => {
    const fixture = render([
      { id: 246, name: 'Nikola Jokić', ppg: 27.66 },
      { id: 115, name: 'Jamal Murray', ppg: 25 },
    ]);
    const items = [...fixture.nativeElement.querySelectorAll('li')].map(text);
    expect(items).toEqual(['Nikola Jokić 27.7', 'Jamal Murray 25.0']);
  });

  it('shows a message when there is nobody to list', () => {
    expect(text(render([]).nativeElement)).toBe('No stats yet');
  });

  it('keeps the same row when a player comes back as a new object with the same id', () => {
    const fixture = render([{ id: 246, name: 'Nikola Jokić', ppg: 27.7 }]);
    const before = fixture.nativeElement.querySelector('li');
    fixture.componentRef.setInput('players', [{ id: 246, name: 'Nikola Jokić', ppg: 28.1 }]);
    fixture.detectChanges();
    const after = fixture.nativeElement.querySelector('li');
    expect(after).toBe(before);
    expect(text(after)).toBe('Nikola Jokić 28.1');
  });
});

@Component({
  imports: [Stepper],
  template: `<drill-stepper [(value)]="qty" [max]="3" />`,
})
class StepperHost {
  readonly qty = signal(2);
}

describe('W7 · Stepper', () => {
  it('changes the parent signal through [(value)], and stops at max and min', () => {
    const fixture = TestBed.createComponent(StepperHost);
    fixture.detectChanges();
    const plus = fixture.nativeElement.querySelector('.plus') as HTMLButtonElement;
    const minus = fixture.nativeElement.querySelector('.minus') as HTMLButtonElement;

    plus.click();
    plus.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.qty()).toBe(3);
    expect(text(fixture.nativeElement.querySelector('output'))).toBe('3');

    for (let i = 0; i < 5; i++) {
      minus.click();
    }
    fixture.detectChanges();
    expect(fixture.componentInstance.qty()).toBe(0);
  });
});

describe('W8 · DRILL_ROUTES', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(DRILL_ROUTES)] });
  });

  it('shows the product page with the Details tab inside it at /products/:id', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/products/7');
    const page = text(harness.routeNativeElement);
    expect(page).toContain('Product');
    expect(page).toContain('Details tab');
  });

  it('swaps only the tab at /products/:id/reviews', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/products/7/reviews');
    const page = text(harness.routeNativeElement);
    expect(page).toContain('Product');
    expect(page).toContain('Reviews tab');
    expect(page).not.toContain('Details tab');
  });
});

describe('W9 · Pager', () => {
  function pager() {
    const p = new Pager();
    p.items.set(['Bulls', 'Bucks', 'Celtics', 'Cavaliers', 'Nets']);
    return p;
  }

  it('goes back to page 1 whenever the query changes', () => {
    const p = pager();
    p.page.set(3);
    expect(p.visible()).toEqual(['Nets']);
    p.query.set('c');
    expect(p.page()).toBe(1);
    expect(p.visible()).toEqual(['Bucks', 'Celtics']);
  });

  it('keeps the selection while it still matches, otherwise picks the first match', () => {
    const p = pager();
    expect(p.selected()).toBe('Bulls');
    p.selected.set('Celtics');
    p.query.set('c');
    expect(p.selected()).toBe('Celtics');
    p.query.set('net');
    expect(p.selected()).toBe('Nets');
    p.query.set('zzz');
    expect(p.selected()).toBeNull();
  });
});

describe('W10 · topN', () => {
  const rows = [
    { name: 'Murray', reb: 4.4 },
    { name: 'Jokić', reb: 12.9 },
    { name: 'Rookie', reb: null },
    { name: 'Gordon', reb: 4.4 },
    { name: 'Watson', reb: 3.1 },
  ];

  it('returns the top n by the key, biggest first, ties in their original order', () => {
    expect(topN(rows, 'reb', 3).map((r) => r.name)).toEqual(['Jokić', 'Murray', 'Gordon']);
  });

  it('puts missing values last and leaves the input alone', () => {
    expect(topN(rows, 'reb', 5).map((r) => r.name).at(-1)).toBe('Rookie');
    expect(rows.map((r) => r.name)).toEqual(['Murray', 'Jokić', 'Rookie', 'Gordon', 'Watson']);
  });
});
