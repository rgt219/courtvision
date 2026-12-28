import { Component, input } from '@angular/core';
import { BioRow } from '../../core/players/bio';

/** Facts about him, two columns on wide screens: Position, Height, … Experience. */
@Component({
  selector: 'cv-bio-card',
  host: { class: 'block' },
  template: `
    <dl class="bio">
      @for (row of rows(); track row.label) {
        <div>
          <dt>{{ row.label }}</dt>
          <dd>{{ row.value }}</dd>
        </div>
      }
    </dl>
  `,
  styles: `
    .bio {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
      gap: 0.6rem 1.5rem;
    }
    dt {
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--color-mist);
    }
    dd {
      margin-top: 0.1rem;
      font-size: 0.9rem;
      font-weight: 600;
    }
  `,
})
export class BioCard {
  readonly rows = input.required<BioRow[]>();
}
