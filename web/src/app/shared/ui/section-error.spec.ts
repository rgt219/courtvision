import { TestBed } from '@angular/core/testing';

import { SectionError } from './section-error';

describe('SectionError', () => {
  it('shows the message and emits retry when the button is clicked', async () => {
    const fixture = TestBed.createComponent(SectionError);
    fixture.componentRef.setInput('message', "Couldn't load the schedule");
    let retries = 0;
    fixture.componentInstance.retry.subscribe(() => retries++);
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain("Couldn't load the schedule");

    el.querySelector('button')!.click();
    expect(retries).toBe(1);
  });
});
