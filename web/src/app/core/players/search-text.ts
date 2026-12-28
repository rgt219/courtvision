import { PlayerMatch, Team } from '../api/models';
import { seasonLabel } from '../season';
/** "bird vs lakers", split into its two halves. */
export interface VsQuery {
  player: string;
  team: string; // '' while the team is still being typed: "bird vs "
}
/** " vs ", " vs. ", " versus " or " against ", as a whole word. */
const VS = /\s+(?:vs\.?|versus|against)(?:\s+|$)/i;
/** "bird vs lakers" → { player: 'bird', team: 'lakers' }. No "vs", or no name: null. */
export function parseVsQuery(text: string): VsQuery | null {
  const parts = text.trim().split(VS);
  if (parts.length !== 2 || !parts[0].trim()) {
    return null;
  }
  return { player: parts[0].trim(), team: parts[1].trim() };
}
/**
 * The team someone means by "lakers", "LAL", "lak" or "boston": the abbreviation first,
 * then the nickname, the start of the nickname, then anywhere in the full name.
 */
export function matchTeam(teams: readonly Team[], text: string): Team | null {
  const q = text.trim().toLowerCase();
  if (q.length < 2) {
    return null;
  }
  return (
    teams.find((t) => t.abbreviation.toLowerCase() === q) ??
    teams.find((t) => t.name.toLowerCase() === q) ??
    teams.find((t) => t.name.toLowerCase().startsWith(q)) ??
    teams.find((t) => t.fullName.toLowerCase().includes(q)) ??
    null
  );
}
/** "1979–1992" for a career, "2025-26" for one season, "No games yet" for none. */
export function yearsActive(match: PlayerMatch): string {
  const { firstSeason: first, lastSeason: last } = match;
  if (first === null || last === null) {
    return 'No games yet';
  }
  return first === last ? seasonLabel(first) : `${first}–${last + 1}`;
}
