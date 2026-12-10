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
