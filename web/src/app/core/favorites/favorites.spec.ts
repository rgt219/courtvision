import { TestBed } from '@angular/core/testing';
import { Favorites } from './favorites';
describe('Favorites', () => {
  beforeEach(() => localStorage.clear());
  it('adds a team, then removes it on the second toggle', () => {
    const favorites = TestBed.inject(Favorites);
    favorites.toggle(7);
    expect(favorites.has(7)).toBe(true);
    expect(favorites.count()).toBe(1);
    favorites.toggle(7);
    expect(favorites.has(7)).toBe(false);
    expect(favorites.count()).toBe(0);
  });
  it('saves to localStorage', () => {
    const favorites = TestBed.inject(Favorites);
    favorites.toggle(7);
    TestBed.tick(); // let the effect run
    expect(localStorage.getItem('cv.favoriteTeams')).toBe('[7]');
  });
});
