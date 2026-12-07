import { Injectable, computed, effect, signal } from '@angular/core';
const STORAGE_KEY = 'cv.favoriteTeams';
/**
 * The user's favorite teams, shared by every component that injects it.
 * providedIn: 'root' = one instance for the whole app (a Spring singleton bean).
 */
@Injectable({ providedIn: 'root' })
export class Favorites {
  private readonly ids = signal<ReadonlySet<number>>(load());
  readonly count = computed(() => this.ids().size);
  constructor() {
    // Side effect: save to the browser whenever the set changes.
    effect(() => save(this.ids()));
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
