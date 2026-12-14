import { Component, computed, input } from '@angular/core';
import { FourFactors } from '../../core/games/box-score';
export interface FactorSide {
  abbreviation: string;
  color: string;
  factors: FourFactors;
}
const ROWS: { key: keyof FourFactors; label: string; hint: string; lowerIsBetter?: boolean }[] = [
  { key: 'efg', label: 'Shooting', hint: 'Effective FG%: a three counts 1.5×' },
  { key: 'tov', label: 'Ball security', hint: 'Turnover %: lower is better', lowerIsBetter: true },
  { key: 'orb', label: 'Second chances', hint: 'Offensive rebound %' },
  { key: 'ftr', label: 'Getting to the line', hint: 'Free throws made per shot' },
];
/** Dean Oliver's four factors as a tug-of-war: each row's bars grow from the middle toward each
team. */
@Component({
  selector: 'cv-four-factors',
  template: `
    <header class="head">
      <h2 class="font-display">Four factors</h2>
      <p class="verdict">
        <b [style.color]="away().color">{{ away().abbreviation }} {{ edges().away }}</b>
        –
        <b [style.color]="home().color">{{ edges().home }} {{ home().abbreviation }}</b>
      </p>
    </header>
    <ul>
      @for (row of rows(); track row.key) {
        <li class="row" [style.--away]="away().color" [style.--home]="home().color">
          <span class="value" [class.wins]="row.winner === 'away'">{{ row.away.toFixed(1) }} </span>
          <span class="bars" aria-hidden="true">
            <i class="bar away" [style.--fill]="row.awayFill"></i>
            <i class="bar home" [style.--fill]="row.homeFill"></i>
          </span>
          <span class="value right" [class.wins]="row.winner === 'home'"
            >{{ row.home.toFixed(1) }}
          </span>
          <span class="label"
            >{{ row.label }} <small>{{ row.hint }}</small></span
          >
        </li>
      }
    </ul>
  `,
  styleUrl: './four-factors.css',
})
export class FourFactorsDuel {
  readonly away = input.required<FactorSide>();
  readonly home = input.required<FactorSide>();
  protected readonly rows = computed(() =>
    ROWS.map((row) => {
      const away = this.away().factors[row.key];
      const home = this.home().factors[row.key];
      const top = Math.max(away, home) || 1;
      const better = row.lowerIsBetter ? Math.min(away, home) : Math.max(away, home);
      return {
        ...row,
        away,
        home,
        awayFill: away / top,
        homeFill: home / top,
        winner: away === home ? null : away === better ? 'away' : 'home',
      };
    }),
  );
  protected readonly edges = computed(() => ({
    away: this.rows().filter((row) => row.winner === 'away').length,
    home: this.rows().filter((row) => row.winner === 'home').length,
  }));
}
