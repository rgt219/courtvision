import { Conference, Team } from '../api/models';

export type ConferenceFilter = 'All' | Conference;
export const CONFERENCE_FILTERS: readonly ConferenceFilter[] = ['All', 'East', 'West'];

export function filterByConference(teams: readonly Team[], filter: ConferenceFilter): Team[] {
  return teams
    .filter((team) => filter === 'All' || team.conference === filter)
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}
