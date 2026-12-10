import { Component, input, output } from '@angular/core';

/**
 * A small "this part failed" box with a retry button, so one failed request
 * doesn't take the whole page down or vanish silently.
 * Usage: <cv-section-error message="Couldn't load the schedule" (retry)="games.reload()" />
 */
@Component({
  selector: 'cv-section-error',
  host: { class: 'block' },
  template: `
    <div class="rounded-2xl bg-ink-800 p-6 text-center" role="alert" animate.enter="rise">
      <p class="font-semibold">{{ message() }}</p>
      <p class="mt-1 text-sm text-mist">The rest of the page still works.</p>
      <button
        type="button"
        class="mt-4 rounded-full bg-ink-700 px-4 py-1.5 text-sm font-semibold transition hover:bg-ink-600 active:scale-95"
        (click)="retry.emit()"
      >
        Try again
      </button>
    </div>
  `,
})
export class SectionError {
  readonly message = input.required<string>();
  readonly retry = output<void>();
}
