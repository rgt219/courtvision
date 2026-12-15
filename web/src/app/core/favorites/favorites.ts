import { Injectable, afterNextRender, computed, signal } from '@angular/core';
const STORAGE_KEY = 'cv.favoriteTeams';

@Injectable({ providedIn: 'root' })
export class Favorites {
  private readonly ids = signal<ReadonlySet<number>>(new Set());
  readonly count = computed(() => this.ids().size);
  constructor() {
    afterNextRender(() => this.ids.set(load()));
  }
  has(teamId: number): boolean {
    return this.ids().has(teamId);
  }
  toggle(teamId: number): void {
    this.ids.update((current) => {
      const next = new Set(current);
      if (next.has(teamId)) {
        next.delete(teamId);
      } else {
        next.add(teamId);
      }
      return next;
    });
    save(this.ids()); // only a click changes favorites, so save right here
  }
}
function load(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as number[]);
  } catch {
    return new Set();
  }
}
function save(ids: ReadonlySet<number>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {}
}
