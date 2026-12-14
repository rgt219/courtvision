import { Component, computed, input } from '@angular/core';
import { PointsMix } from '../../core/games/box-score';
import { readableTextOn } from '../../core/teams/team-colors';
export interface MixSide {
  abbreviation: string;
  color: string;
  mix: PointsMix;
}
/** "How they scored": one stacked bar per team, split into twos, threes and free throws. */
@Component({
  selector: 'cv-scoring-mix',
  template: `
    <h2 class="font-display">How they scored</h2>
    @for (bar of bars(); track bar.abbreviation) {
      <div class="team" [style.--team]="bar.color" [style.--on-team]="bar.textOn">
        <span class="abbr font-display">{{ bar.abbreviation }}</span>
        <span class="track" [style.--length]="bar.length">
          @for (part of bar.parts; track part.label) {
            <span
              class="part {{ part.kind }}"
              [style.flex-grow]="part.points"
              [attr.title]="part.label"
            >
              @if (part.points >= 8) {
                <b>{{ part.points }}</b>
              }
            </span>
          }
        </span>
        <span class="total font-display">{{ bar.total }}</span>
      </div>
    }
    @if (swing(); as s) {
      <p class="swing">
        Biggest gap:
        <b class="swing-team" [style.--team]="s.color">{{ s.team }}</b>
        scored <b>{{ s.points }}</b> more points on {{ s.label }}.
      </p>
    }
    <p class="legend">
      <span><i class="key twos"></i>2-pointers</span>
      <span><i class="key threes"></i>3-pointers</span>
      <span><i class="key fts"></i>Free throws</span>
    </p>
  `,
  styleUrl: './scoring-mix.css',
})
export class ScoringMix {
  readonly sides = input.required<readonly MixSide[]>();
  protected readonly bars = computed(() => {
    const totals = this.sides().map((s) => s.mix.twos + s.mix.threes + s.mix.freeThrows);
    const most = Math.max(1, ...totals);
    return this.sides().map((side, i) => ({
      ...side,
      total: totals[i],
      length: totals[i] / most,
      textOn: readableTextOn(side.color),
      parts: [
        { kind: 'twos', label: `${side.mix.twos} points on 2-pointers`, points: side.mix.twos },
        {
          kind: 'threes',
          label: `${side.mix.threes} points on 3-pointers`,
          points: side.mix.threes,
        },
        {
          kind: 'fts',
          label: `${side.mix.freeThrows} points on free throws`,
          points: side.mix.freeThrows,
        },
      ],
    }));
  });
  protected readonly swing = computed(() => {
    const [a, b] = this.sides();
    if (!a || !b) {
      return null;
    }
    const kinds = [
      { key: 'twos', label: '2-pointers' },
      { key: 'threes', label: '3-pointers' },
      { key: 'freeThrows', label: 'free throws' },
    ] as const;
    const gaps = kinds.map((k) => ({ label: k.label, diff: a.mix[k.key] - b.mix[k.key] }));
    const biggest = gaps.reduce((x, y) => (Math.abs(y.diff) > Math.abs(x.diff) ? y : x));
    if (biggest.diff === 0) {
      return null;
    }
    const leader = biggest.diff > 0 ? a : b;
    return {
      team: leader.abbreviation,
      color: leader.color,
      points: Math.abs(biggest.diff),
      label: biggest.label,
    };
  });
}
