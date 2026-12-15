import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Seo } from './seo';
describe('Seo', () => {
  let seo: Seo;
  let doc: Document;
  beforeEach(() => {
    seo = TestBed.inject(Seo);
    doc = TestBed.inject(DOCUMENT);
  });
  it('sets the title, description, preview tags and canonical URL', () => {
    seo.update({ title: 'Leaders · CourtVision', description: 'Nine races.' });
    const meta = (selector: string) => doc.head.querySelector(selector)?.getAttribute('content');
    expect(doc.title).toBe('Leaders · CourtVision');
    expect(meta('meta[name="description"]')).toBe('Nine races.');
    expect(meta('meta[property="og:title"]')).toBe('Leaders · CourtVision');
    expect(meta('meta[property="og:image"]')).toMatch(/\/og\.png$/);
    expect(doc.head.querySelector('link[rel="canonical"]')).not.toBeNull();
  });
  it('keeps one JSON-LD block, escapes "<", and removes it on the next page', () => {
    seo.jsonLd({ '@type': 'Person', name: '</script>' });
    seo.jsonLd({ '@type': 'Person', name: 'Nikola Jokic' });
    const blocks = doc.head.querySelectorAll('script#cv-jsonld');
    expect(blocks.length).toBe(1);
    expect(blocks[0].textContent).toContain('Nikola Jokic');
    seo.jsonLd({ name: '</script>' });
    expect(doc.head.querySelector('script#cv-jsonld')?.textContent).not.toContain('</script>');
    seo.update({ title: 'Teams', description: 'All 30.' });
    expect(doc.head.querySelector('script#cv-jsonld')).toBeNull();
  });
});
