import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
// import { SeoTitleStrategy } from './core/seo/seo-title-strategy';
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions()),
    provideHttpClient(withFetch()),
    // Reuse the server's HTML, and replay clicks made before the JavaScript finished loading
    provideClientHydration(withEventReplay()),
    // { provide: TitleStrategy, useClass: SeoTitleStrategy },
  ],
};
