import { Component, inject } from '@angular/core';
import { SectionError } from '../../../shared/ui/section-error';
import { RosterGrid } from '../roster-grid';
import { TeamStore } from '../team-store';
/** /teams/:id/roster: everyone who played for the team this season. */
@Component({
  selector: 'cv-roster-tab',
  imports: [RosterGrid, SectionError],
  template: `
    @if (store.roster.hasValue()) {
      <cv-roster-grid [players]="store.roster.value()" />
    } @else if (store.roster.error()) {
      <cv-section-error message="Couldn't load the roster" (retry)="store.roster.reload()" />
    } @else {
      <div class="skeleton h-40" aria-busy="true" aria-label="Loading roster"></div>
    }
  `,
})
export class RosterTab {
  protected readonly store = inject(TeamStore);
}
