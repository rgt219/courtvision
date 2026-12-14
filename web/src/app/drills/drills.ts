// Concept Workbook 2 · Angular. Fill in each TODO until its tests in drills.spec.ts pass.
// Run: ng test --include "**/drills.spec.ts"
import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, Pipe, PipeTransform, computed, input, model, signal } from '@angular/core';
import { RouterLink, RouterOutlet, Routes } from '@angular/router';

// ── W1 · A cart: state, derived values and an action ──
export interface CartItem {
  sku: string;
  name: string;
  price: number;
  qty: number;
}

export class CartState {
  readonly items = signal<CartItem[]>([]);
  // TODO: count = total quantity of every line
  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.qty, 0));
  // TODO: total = price × qty, added up
  readonly total = computed(() =>
    this.items().reduce((sum, item) => sum + item.qty * item.price, 0),
  );

  add(product: Omit<CartItem, 'qty'>): void {
    // TODO: a new line with qty 1, or the existing line's qty + 1. Replace the array, never push.
    this.items.update((list) =>
      list.some((item) => item.sku === product.sku)
        ? list.map((item) => (item.sku === product.sku ? { ...item, qty: item.qty + 1 } : item))
        : [...list, { ...product, qty: 1 }],
    );
  }
}

// ── W2 · Filtering data you already have ──
export interface Product {
  name: string;
  price: number;
}

export class ProductFilter {
  readonly products = signal<Product[]>([]);
  readonly query = signal('');
  readonly visible = computed((): Product[] => {
    const typed = this.query().trim().toLowerCase();
    return this.products().filter((p) => p.name.toLowerCase().includes(typed));
  });
}
const direction = signal('desc');
direction.set('sideways');
// ── W3 · A union type and a Record over it ──
// TODO: replace `string` with a union of 'standard', 'express' and 'pickup'
export type Shipping = 'standard' | 'express' | 'pickup';

// TODO: one label per option ("Standard (3–5 days)", "Express (next day)", "Pick up in store")
export const SHIPPING_LABELS: Record<Shipping, string> = {
  standard: 'Standard (3–5 days)',
  express: 'Express (next day)',
  pickup: 'Pick up in store',
};

// TODO: pickup is free, express is 15, standard is 5 but free from 50 up
export function shippingCost(kind: Shipping, subtotal: number): number {
  if (kind === 'pickup') {
    return 0;
  }
  if (kind === 'express') {
    return 15;
  }
  return subtotal >= 50 ? 0 : 5;
}

// ── W4 · A template can only see the class ──
export interface DrillGame {
  date: string;
  home: boolean;
  opponent: string;
  us: number;
  them: number;
}

/** Given: "W 136–119" from our side of a game. */
export function resultLine(game: DrillGame): string {
  return `${game.us > game.them ? 'W' : 'L'} ${game.us}–${game.them}`;
}

@Component({
  selector: 'drill-result-chip',
  imports: [DatePipe],
  // TODO: "W 136–119 vs MEM · Apr 8": resultLine, vs or @, the opponent, and the date as "MMM d"
  template: `{{ resultLine(game()) }} {{ game().home ? 'vs' : '@' }} {{ game().opponent }} ·
    {{ game().date | date: 'MMM d' }}`,
})
export class ResultChip {
  readonly game = input.required<DrillGame>();
  protected readonly resultLine = resultLine;
}

// ── W5 · Your own pipe ──
@Pipe({ name: 'ordinal' })
export class OrdinalPipe implements PipeTransform {
  transform(n: number | null): string {
    if (n === null) return '–';
    const lastTwo = n % 100;
    if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
    const last = n % 10;
    if (last === 1) return `${n}st`;
    if (last === 2) return `${n}nd`;
    if (last === 3) return `${n}rd`;
    return `${n}th`;
  }
}

// ── W6 · @for with track and @empty ──
export interface DrillPlayer {
  id: number;
  name: string;
  ppg: number;
}

@Component({
  selector: 'drill-scorer-list',
  imports: [DecimalPipe],
  // TODO: an <ol> with one <li> per player: name, then ppg with one decimal. "No stats yet" when empty.

  template: `<ol>
    @for (player of players(); track player.id) {
      <li>{{ player.name }} {{ player.ppg | number: '1.1-1' }}</li>
    } @empty {
      <li>No stats yet</li>
    }
  </ol>`,
})
export class ScorerList {
  readonly players = input<DrillPlayer[]>([]);
}

// ── W7 · Two-way binding with model() ──
@Component({
  selector: 'drill-stepper',
  // TODO: a button.minus, an <output> showing the value, and a button.plus
  template: `
    <button type="button" class="minus" (click)="step(-1)">−</button>
    <output>{{ value() }}</output>
    <button type="button" class="plus" (click)="step(1)">+</button>
  `,
})
export class Stepper {
  /** Given: two-way bindable with [(value)]. */
  readonly value = model(0);
  readonly min = input(0);
  readonly max = input(10);

  step(by: number): void {
    // TODO: change value by `by`, never below min or above max
    this.value.update((v) => Math.min(this.max(), Math.max(this.min(), v + by)));
  }
}

// ── W8 · Child routes (the three components are given) ──
@Component({
  selector: 'drill-product-page',
  imports: [RouterLink, RouterOutlet],
  template: `
    <h1>Product</h1>
    <nav><a routerLink=".">Details</a> <a routerLink="reviews">Reviews</a></nav>
    <router-outlet />
  `,
})
export class ProductPage {}

@Component({ selector: 'drill-details-tab', template: `<p>Details tab</p>` })
export class DetailsTab {}

@Component({ selector: 'drill-reviews-tab', template: `<p>Reviews tab</p>` })
export class ReviewsTab {}

// TODO: /products/:id shows ProductPage with DetailsTab inside it; /products/:id/reviews shows ReviewsTab instead
export const DRILL_ROUTES: Routes = [];

// ── W9 · linkedSignal: reset, and keep-if-still-valid ──
export class Pager {
  readonly items = signal<string[]>([]);
  readonly query = signal('');
  readonly pageSize = 2;

  /** Given. */
  readonly matches = computed(() => {
    const typed = this.query().trim().toLowerCase();
    return this.items().filter((item) => item.toLowerCase().includes(typed));
  });

  // TODO: a page number you can set, that goes back to 1 whenever `query` changes
  readonly page = signal(1);

  /** Given. */
  readonly visible = computed(() =>
    this.matches().slice((this.page() - 1) * this.pageSize, this.page() * this.pageSize),
  );

  // TODO: the selected item: keep it while it's still in `matches`, otherwise the first match (or null)
  readonly selected = signal<string | null>(null);
}

// ── W10 · Where a list's order comes from ──
export function topN<T, K extends keyof T>(rows: readonly T[], key: K, n: number): T[] {
  // TODO: a sorted copy, biggest first by `key`, missing values (null) last, ties in their original order; then the first n
  return [];
}
