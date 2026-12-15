import { Component, RESPONSE_INIT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'cv-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="grid place-items-center py-24 text-center" animate.enter="rise">
      <p class="font-display text-8xl font-bold text-ball-500">404</p>
      <h1 class="mt-4 font-display text-2xl font-bold">Air ball.</h1>
      <p class="mt-2 text-mist">That page doesn't exist (yet).</p>
      <a
        routerLink="/"
        class="mt-8 rounded-full bg-ball-500 px-5 py-2 font-semibold text-ink-950 transition
hover:bg-ball-400 active:scale-95"
      >
        Back to the home page
      </a>
    </section>
  `,
})
export class NotFoundPage {
  constructor() {
    // On the server, answer with a real 404 so search engines drop the URL.
    // In the browser there's no response to change, so this is null.
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) {
      response.status = 404;
    }
  }
}
