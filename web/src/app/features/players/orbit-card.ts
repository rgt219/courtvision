import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SimilarSeason } from '../../core/api/models';
import {
  ORBIT_INNER,
  likenessText,
  orbitPoints,
  radarPath,
  seasonName,
  spokePoint,
  statLine,
} from '../../core/players/orbit';
import { seasonLabel, seasonQuery } from '../../core/season';

/** Radius of both drawings, in SVG units; their viewBoxes leave room for labels. */
const R = 100;

/**
 * Orbit: his season in the middle and the five closest seasons around it (closer = more
 * similar), then a radar of his eight z-scores against the match you pick.
 */
@Component({
  selector: 'cv-orbit-card',
  imports: [RouterLink],
  host: { class: 'block' },
  template: `
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- The orbit: decoration for the list below, which has the same choices -->
      <svg class="orbit" viewBox="-125 -125 250 250" aria-hidden="true">
        <circle class="ring" [attr.r]="r" />
        <circle class="ring" [attr.r]="r * inner" />
        @for (point of moons(); track $index; let i = $index) {
          <line class="tether" x1="0" y1="0" [attr.x2]="point.x" [attr.y2]="point.y" />
          <g
            class="moon"
            [class.selected]="i === selected()"
            [attr.transform]="'translate(' + point.x + ' ' + point.y + ')'"
            (click)="selected.set(i)"
          >
            <circle r="11" />
            <text y="24">{{ matches()[i].similarity }}%</text>
          </g>
        }
        <circle class="sun" r="16" />
        <text class="sun-label" y="4">{{ initials() }}</text>
      </svg>

      <!-- The radar: his z-scores (filled) against the selected match (outline) -->
      <figure>
        <svg
          class="radar"
          viewBox="-135 -125 270 250"
          role="img"
          [attr.aria-label]="radarLabel()"
        >
          <circle class="ring" [attr.r]="r" />
          <circle class="ring average" [attr.r]="r / 2" />
          @for (label of stats(); track label; let i = $index) {
            <line
              class="spoke"
              x1="0"
              y1="0"
              [attr.x2]="spokes()[i].x"
              [attr.y2]="spokes()[i].y"
            />
            <text class="spoke-label" [attr.x]="labels()[i].x" [attr.y]="labels()[i].y">
              {{ label }}
            </text>
          }
          <path class="his" [attr.d]="hisShape()" />
          @if (match(); as m) {
            <path class="theirs" [attr.d]="shape(m)" />
          }
        </svg>
        <figcaption class="mt-2 text-xs text-mist">
          <span class="key his-key"></span> {{ player().profile.player }}
          <span class="key theirs-key ml-3"></span> {{ match()?.profile?.player }} · the
          middle ring is that season's league average
        </figcaption>
      </figure>
    </div>

    @if (match(); as m) {
      <p class="mt-4 text-sm">{{ likeness() }}</p>
    }

    <ol class="mt-4 space-y-2">
      @for (m of matches(); track m.profile.playerId; let i = $index) {
        <li>
          <button
            type="button"
            class="match"
            [class.selected]="i === selected()"
            [attr.aria-pressed]="i === selected()"
            (click)="selected.set(i)"
          >
            <span class="pct">{{ m.similarity }}%</span>
            <span class="min-w-0 flex-1 text-left">
              <span class="block truncate font-semibold">{{ m.profile.player }}</span>
              <span class="block text-xs text-mist">
                {{ label(m.profile.season) }} {{ m.profile.team }} · {{ line(m) }}
              </span>
            </span>
          </button>
          <a
            class="open"
            [routerLink]="['/players', m.profile.playerId]"
            [queryParams]="seasonQuery(m.profile.season)"
            [attr.aria-label]="'Open ' + m.profile.player + ', ' + label(m.profile.season)"
            >Open</a
          >
        </li>
      }
    </ol>
  `,
  styles: `
    svg {
      width: 100%;
      max-height: 20rem;
      overflow: visible;
    }
    .ring {
      fill: none;
      stroke: rgb(255 255 255 / 0.1);
      stroke-dasharray: 3 4;
    }
    .ring.average {
      stroke: rgb(255 255 255 / 0.25);
    }
    .tether,
    .spoke {
      stroke: rgb(255 255 255 / 0.08);
    }
    .sun {
      fill: var(--team, var(--color-ball-500));
      filter: drop-shadow(0 0 12px var(--team, var(--color-ball-500)));
    }
    .sun-label {
      fill: var(--color-ink-950, #0b0f14);
      font-size: 11px;
      font-weight: 800;
      text-anchor: middle;
    }
    .moon {
      cursor: pointer;
    }
    .moon circle {
      fill: var(--color-ink-700);
      stroke: rgb(255 255 255 / 0.3);
      transition:
        fill 150ms,
        stroke 150ms;
    }
    .moon text {
      fill: var(--color-mist);
      font-size: 10px;
      text-anchor: middle;
    }
    .moon.selected circle,
    .moon:hover circle {
      fill: var(--color-chalk);
      stroke: var(--color-chalk);
    }
    .moon.selected text {
      fill: var(--color-chalk);
      font-weight: 700;
    }
    .spoke-label {
      fill: var(--color-mist);
      font-size: 10px;
      text-anchor: middle;
      dominant-baseline: middle;
    }
    .his {
      fill: color-mix(in oklab, var(--team, var(--color-ball-500)) 35%, transparent);
      stroke: var(--team, var(--color-ball-500));
      stroke-width: 2;
      stroke-linejoin: round;
    }
    .theirs {
      fill: none;
      stroke: var(--color-chalk);
      stroke-width: 1.5;
      stroke-dasharray: 4 3;
      stroke-linejoin: round;
    }
    .key {
      display: inline-block;
      width: 0.7rem;
      height: 0.7rem;
      border-radius: 0.2rem;
      vertical-align: -0.05rem;
    }
    .his-key {
      background: var(--team, var(--color-ball-500));
    }
    .theirs-key {
      border: 1.5px dashed var(--color-chalk);
    }
    li {
      display: flex;
      gap: 0.5rem;
      align-items: stretch;
    }
    .match {
      display: flex;
      flex: 1;
      min-width: 0;
      gap: 0.75rem;
      align-items: center;
      border-radius: 0.9rem;
      padding: 0.5rem 0.75rem;
      background: rgb(255 255 255 / 0.03);
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.06);
      transition: background 150ms;
    }
    .match:hover {
      background: rgb(255 255 255 / 0.06);
    }
    .match.selected {
      box-shadow: inset 0 0 0 1px var(--team, var(--color-ball-500));
    }
    .pct {
      width: 3rem;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: var(--team, var(--color-ball-500));
    }
    .open {
      display: grid;
      place-items: center;
      padding: 0 0.9rem;
      border-radius: 0.9rem;
      font-size: 0.8rem;
      color: var(--color-mist);
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.06);
    }
    .open:hover {
      color: var(--color-chalk);
    }
  `,
})
export class OrbitCard {
  readonly player = input.required<SimilarSeason>();
  readonly matches = input.required<SimilarSeason[]>();
  /** The stats' labels, in the order of every season's z-scores. */
  readonly stats = input.required<string[]>();

  /** Which match the radar compares him with: this card's own state. */
  protected readonly selected = signal(0);

  protected readonly r = R;
  protected readonly inner = ORBIT_INNER;
  protected readonly seasonQuery = seasonQuery;
  protected readonly label = seasonLabel;
  protected readonly line = (m: SimilarSeason) => statLine(m.profile);
  protected readonly shape = (m: SimilarSeason) => radarPath(m.zScores, R);

  protected readonly match = computed(() => this.matches()[this.selected()] ?? null);
  protected readonly moons = computed(() => orbitPoints(this.matches(), R));
  protected readonly spokes = computed(() =>
    this.stats().map((_, i) => spokePoint(i, this.stats().length, 1, R)),
  );
  /** Labels sit just outside the edge. */
  protected readonly labels = computed(() =>
    this.stats().map((_, i) => spokePoint(i, this.stats().length, 1.15, R)),
  );
  protected readonly hisShape = computed(() => radarPath(this.player().zScores, R));
  protected readonly initials = computed(() =>
    this.player()
      .profile.player.split(' ')
      .map((word) => word[0])
      .join('')
      .slice(0, 3),
  );
  protected readonly likeness = computed(() => {
    const m = this.match();
    return m ? likenessText(this.player(), m, this.stats()) : '';
  });
  protected readonly radarLabel = computed(() => {
    const m = this.match();
    const his = seasonName(this.player().profile);
    return m ? `${his} against ${seasonName(m.profile)}: ${this.likeness()}` : his;
  });
}
