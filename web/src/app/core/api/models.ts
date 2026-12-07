export interface Team {
  id: number;
  abbreviation: string;
  city: string;
  name: string;
  fullName: string;
  conference: Conference | null;
  division: string | null;
}

export type Conference = 'East' | 'West';

export interface TeamSummary {
  id: number;
  abbreviation: string;
  fullName: string;
}

export interface Player {
  id: number;
  firstName: string;
  lastName: string;
  position: string | null;
  height: string | null;
  weightLbs: number | null;
  jerseyNumber: string | null;
  college: string | null;
  country: string | null;
  draftYear: number | null;
  draftRound: number | null;
  draftNumber: number | null;
  team: TeamSummary | null;
}

export interface Game {
  id: number;
  date: string;
  season: number;
  postseason: boolean;
  status: string | null;
  homeTeam: TeamSummary;
  homeTeamScore: number | null;
  visitorTeam: TeamSummary;
  visitorTeamScore: number | null;
}

export interface TeamRating {
  standing: number;
  teamId: number;
  team: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
  pace: number | null;
  offRating: number | null;
  defRating: number | null;
  netRating: number | null;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface LeaderRow {
  standing: number;
  playerId: number;
  playerName: string;
  team: string;
  gamesPlayed: number;
  statValue: number | null;
}
