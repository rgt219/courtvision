import { FIRST_SEASON, seasonLabel } from '../season';
import { Player } from '../api/models';
/** "C · 6-11 · 284 lb · Serbia", skipping anything the API doesn't have. */
export function bioLine(player: Player): string {
  const parts = [
    player.position,
    player.height,
    player.weightLbs ? `${player.weightLbs} lb` : null,
    player.country,
  ];

  return parts.filter((part) => !!part).join(' · ');
}
/** "2014 draft · Round 2, Pick 41", "Undrafted (2019)", or null when the year is unknown. */
export function draftLine(player: Player): string | null {
  if (!player.draftYear) {
    return null;
  } else if (!player.draftRound || !player.draftNumber) {
    return `Undrafted (${player.draftYear})`;
  } else {
    return `${player.draftYear} draft · Round ${player.draftRound}, Pick ${player.draftNumber}`;
  }
}
/**
 * "11 seasons · 2015-16 to 2025-26" from the seasons he played, or null for none. Our
 * records start in 1979-80, so a career that reaches back to then says so.
 */
export function experienceLine(seasons: readonly number[]): string | null {
  if (seasons.length === 0) {
    return null;
  }
  const first = Math.min(...seasons);
  const last = Math.max(...seasons);
  const count = seasons.length === 1 ? '1 season' : `${seasons.length} seasons`;
  const span =
    first === last ? seasonLabel(first) : `${seasonLabel(first)} to ${seasonLabel(last)}`;
  const note = first === FIRST_SEASON ? ' (records start in 1979-80)' : '';
  return `${count} · ${span}${note}`;
}

export interface BioRow {
  label: string;
  value: string;
}

/** The bio card's rows, in a fixed order, skipping anything we don't know. */
export function bioRows(player: Player, seasons: readonly number[]): BioRow[] {
  const rows: [string, string | null][] = [
    ['Position', player.position],
    ['Height', player.height],
    ['Weight', player.weightLbs ? `${player.weightLbs} lb` : null],
    ['College', player.college],
    ['Country', player.country],
    ['Draft', draftLine(player)],
    ['Experience', experienceLine(seasons)],
  ];
  return rows
    .filter((row): row is [string, string] => !!row[1])
    .map(([label, value]) => ({ label, value }));
}
