import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
export interface PageSeo {
  title: string;
  description: string;
  image?: string;
}
export const DEFAULT_DESCRIPTION =
  "NBA stats, tonight's games and the league leaders, with every player's numbers game by game.";
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  update(page: PageSeo): void {
    const { origin, pathname } = this.document.location;
    const url = origin + pathname; // no query string: one canonical URL per page
    const image = new URL(page.image ?? '/og.png', origin).href;
    this.title.setTitle(page.title);
    this.setName('description', page.description);
    this.setProperty('og:type', 'website');
    this.setProperty('og:site_name', 'CourtVision');
    this.setProperty('og:title', page.title);
    this.setProperty('og:description', page.description);
    this.setProperty('og:url', url);
    this.setProperty('og:image', image);
    this.setName('twitter:card', 'summary_large_image');
    this.setCanonical(url);
    this.jsonLd(null);
  }

  jsonLd(data: object | null): void {
    const head = this.document.head;
    head.querySelector('script#cv-jsonld')?.remove();
    if (!data) {
      return;
    }
    const script = this.document.createElement('script');
    script.id = 'cv-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    head.appendChild(script);
  }
  private setName(name: string, content: string): void {
    this.meta.updateTag({ name, content });
  }
  private setProperty(property: string, content: string): void {
    this.meta.updateTag({ property, content }, `property="${property}"`);
  }
  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }
}
