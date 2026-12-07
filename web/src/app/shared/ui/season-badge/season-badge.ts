import { Component, computed, input } from '@angular/core';
import { DEFAULT_SEASON, seasonLabel } from '../../../core/season';
@Component({
  selector: 'cv-season-badge',
  templateUrl: './season-badge.html',
  styleUrl: './season-badge.css',
})
export class SeasonBadge {
  readonly season = input(DEFAULT_SEASON);
  protected readonly label = computed(() => seasonLabel(this.season()));
}
