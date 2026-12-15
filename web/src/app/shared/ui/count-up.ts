import { Directive, ElementRef, effect, inject, input } from '@angular/core';

@Directive({ selector: '[cvCountUp]' })
export class CountUp {
  readonly cvCountUp = input.required<number | null>();
  readonly decimals = input(0);
  readonly signed = input(false);
  readonly duration = input(900);
  private readonly el: ElementRef<HTMLElement> = inject(ElementRef);
  constructor() {
    effect((onCleanup) => {
      const target = this.cvCountUp();
      const node = this.el.nativeElement;
      if (target === null) {
        node.textContent = '–';
        return;
      }
      if (node.textContent === this.format(target)) {
        return;
      }
      if (!canAnimate()) {
        node.textContent = this.format(target);
        return;
      }
      const start = performance.now();
      const duration = this.duration();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 4); // ease-out: fast start, gentle landing
        node.textContent = this.format(target * eased);
        if (t < 1) {
          frame = requestAnimationFrame(tick);
        }
      };
      let frame = requestAnimationFrame(tick);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
  private format(value: number): string {
    const sign = this.signed() && value > 0 ? '+' : '';
    return sign + value.toFixed(this.decimals());
  }
}
function canAnimate(): boolean {
  return (
    typeof requestAnimationFrame === 'function' &&
    typeof matchMedia === 'function' &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
