import { HttpErrorResponse } from '@angular/common/http';
import { isNotFound } from './errors';
describe('isNotFound', () => {
  it('is true for 404 and 400 responses', () => {
    expect(isNotFound(new HttpErrorResponse({ status: 404 }))).toBe(true);
    expect(isNotFound(new HttpErrorResponse({ status: 400 }))).toBe(true);
  });
  it('is false for server errors, network errors and non-HTTP values', () => {
    expect(isNotFound(new HttpErrorResponse({ status: 500 }))).toBe(false);
    expect(isNotFound(new HttpErrorResponse({ status: 0 }))).toBe(false);
    expect(isNotFound(undefined)).toBe(false);
    expect(isNotFound(new Error('boom'))).toBe(false);
  });
});
