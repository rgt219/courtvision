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

export interface TeamRanking {
  teamId: number;
  team: string;
  name: string;
  conference: string | null;
  gamesPlayed: number;
  wins: number;
  losses: number;
  netRating: number | null;
  offRating: number | null;
  defRating: number | null;
  pace: number | null;
  pointsPerGame: number | null;
  oppPointsPerGame: number | null;
  fg3Pct: number | null;
  assistsPerGame: number | null;
  reboundsPerGame: number | null;
  turnoversPerGame: number | null;
}

export interface TrendingPlayer {
  playerId: number;
  name: string;
  teamId: number;
  team: string;
  recentGames: number;
  earlierGames: number;
  recentGameScore: number | null;
  earlierGameScore: number | null;
  jump: number | null;
  recentPoints: number | null;
  earlierPoints: number | null;
}

export interface Trending {
  from: string | null;
  to: string | null;
  players: TrendingPlayer[];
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

export interface SeasonAverages {
  gamesPlayed: number;
  minutesPerGame: number | null;
  pointsPerGame: number | null;
  reboundsPerGame: number | null;
  assistsPerGame: number | null;
  stealsPerGame: number | null;
  blocksPerGame: number | null;
  turnoversPerGame: number | null;
  fieldGoalPct: number | null;
  threePointPct: number | null;
  freeThrowPct: number | null;
  trueShootingPct: number | null;
  effectiveFgPct: number | null;
  pointsPer36: number | null;
}

export interface GameLogLine {
  gameNumber: number;
  gameDate: string;
  opponent: string;
  opponentId: number;
  home: boolean;
  minutes: string | null;
  pts: number | null;
  reb: number | null;
  ast: number | null;
  stl: number | null;
  blk: number | null;
  turnover: number | null;
  fgm: number | null;
  fga: number | null;
  gameScore: number | null;
  ptsLast5: number | null;
  gameId: number;
  teamScore: number | null;
  opponentScore: number | null;
  fg3m: number | null;
  fg3a: number | null;
  ftm: number | null;
  fta: number | null;
}

export interface PlayerAdvanced {
  gamesPlayed: number;
  usagePct: number | null;
  assistPct: number | null;
  offReboundPct: number | null;
  defReboundPct: number | null;
  totalReboundPct: number | null;
  stealPct: number | null;
  blockPct: number | null;
  turnoverPct: number | null;
  efficiencyPerGame: number | null;
}

export interface PlayerImpact {
  playerId: number;
  player: string;
  team: string;
  gamesPlayed: number;
  minutes: number;
  per: number;
  obpm: number;
  dbpm: number;
  bpm: number;
  vorp: number;
}

export interface TeamPlayerStats {
  playerId: number;
  playerName: string;
  position: string | null;
  jerseyNumber: string | null;
  gamesPlayed: number;
  minutesPerGame: number | null;
  pointsPerGame: number | null;
  reboundsPerGame: number | null;
  assistsPerGame: number | null;
  fieldGoalPct: number | null;
  threePointPct: number | null;
  trueShootingPct: number | null;
}

export interface BoxScoreLine {
  playerId: number;
  playerName: string;
  team: string;
  minutes: string | null;
  pts: number | null;
  reb: number | null;
  oreb: number | null;
  dreb: number | null;
  ast: number | null;
  stl: number | null;
  blk: number | null;
  turnover: number | null;
  pf: number | null;
  fgm: number | null;
  fga: number | null;
  fg3m: number | null;
  fg3a: number | null;
  ftm: number | null;
  fta: number | null;
}

export interface GameDay {
  date: string | null;
}

export type LeaderColumn =
  | 'GP'
  | 'MIN'
  | 'PTS'
  | 'REB'
  | 'AST'
  | 'STL'
  | 'BLK'
  | 'FG'
  | 'FG3'
  | 'FT'
  | 'TS'
  | 'PER'
  | 'BPM'
  | 'VORP';

export type ImpactMetric = 'PER' | 'BPM' | 'OBPM' | 'DBPM' | 'VORP';

export interface LeaderBoardRow {
  rank: number;
  playerId: number;
  playerName: string;
  position: string | null;
  team: string | null;
  gamesPlayed: number;
  minutesPerGame: number | null;
  pointsPerGame: number | null;
  reboundsPerGame: number | null;
  assistsPerGame: number | null;
  stealsPerGame: number | null;
  blocksPerGame: number | null;
  fieldGoalPct: number | null;
  threePointPct: number | null;
  freeThrowPct: number | null;
  trueShootingPct: number | null;
  per: number | null;
  bpm: number | null;
  vorp: number | null;
}

export interface TeamRecord {
  wins: number;
  losses: number;
}

export interface HomeGame {
  game: Game;
  homeRecord: TeamRecord;
  visitorRecord: TeamRecord;
}
export interface GameNight {
  date: string;
  games: HomeGame[];
}

export interface SpotStat {
  label: string;
  value: number;
  decimals: number;
  signed: boolean;
}
export interface Spotlight {
  tag: string;
  playerId: number;
  name: string;
  team: string | null;
  position: string | null;
  stats: SpotStat[];
  note: string;
}

export interface Home {
  today: string;
  previous: GameNight | null;
  current: GameNight;
  next: GameNight | null;
  spotlights: Spotlight[];
  facts: string[];
}

export interface VsTeamLine {
  season: number | null;
  gamesPlayed: number;
  wins: number;
  losses: number;
  minutesPerGame: number | null;
  pointsPerGame: number | null;
  reboundsPerGame: number | null;
  assistsPerGame: number | null;
  fieldGoalPct: number | null;
  threePointPct: number | null;
  freeThrowPct: number | null;
  trueShootingPct: number | null;
}
/** One game against the team, from his side: his team's score first. */
export interface VsTeamGame {
  gameId: number;
  gameDate: string;
  season: number;
  home: boolean;
  result: 'W' | 'L';
  teamScore: number | null;
  opponentScore: number | null;
  minutes: string | null;
  pts: number | null;
  reb: number | null;
  ast: number | null;
  stl: number | null;
  blk: number | null;
  turnover: number | null;
  fgm: number | null;
  fga: number | null;
  fg3m: number | null;
  fg3a: number | null;
  ftm: number | null;
  fta: number | null;
  gameScore: number | null;
}
export interface HeadToHead {
  playerId: number;
  teamId: number;
  career: VsTeamLine;
  seasons: VsTeamLine[];
  games: VsTeamGame[];
}

export interface CareerLine {
  season: number | null;
  team: string | null;
  gamesPlayed: number;
  points: number;
  rebounds: number;
  assists: number;
  minutesPerGame: number | null;
  pointsPerGame: number | null;
  reboundsPerGame: number | null;
  assistsPerGame: number | null;
  stealsPerGame: number | null;
  blocksPerGame: number | null;
  fieldGoalPct: number | null;
  threePointPct: number | null;
  freeThrowPct: number | null;
  trueShootingPct: number | null;
}

export interface Career {
  playerId: number;
  totals: CareerLine;
  seasons: CareerLine[];
  teams: SeasonTeam[];
}

export interface PlayerMatch {
  id: number;
  firstName: string;
  lastName: string;
  position: string | null;
  jerseyNumber: string | null;
  teamId: number | null;
  team: string | null;
  firstSeason: number | null;
  lastSeason: number | null;
  gamesPlayed: number;
}

export interface SeasonTeam {
  season: number;
  id: number;
  abbreviation: string;
  fullName: string;
  gamesPlayed: number;
}

export type SplitGroup = 'location' | 'result' | 'month' | 'rest' | 'conference' | 'opponent';

export interface SplitLine {
  splitGroup: string;
  label: string;
  sortOrder: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  minutesPerGame: number | null;
  pointsPerGame: number | null;
  reboundsPerGame: number | null;
  assistsPerGame: number | null;
  fieldGoalPct: number | null;
  threePointPct: number | null;
  freeThrowPct: number | null;
  trueShootingPct: number | null;
}

export interface SeasonProfile {
  playerId: number;
  player: string;
  season: number;
  team: string;
  gamesPlayed: number;
  minutes: number;
  points: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  threesAttempted: number;
  trueShootingPct: number;
}

export interface SimilarSeason {
  profile: SeasonProfile;
  zScores: number[];
  distance: number;
  similarity: number;
}

export interface Similarity {
  stats: string[];
  minGames: number;
  minMinutes: number;
  player: SimilarSeason | null;
  matches: SimilarSeason[];
}

export interface Play {
  seq: number;
  period: number;
  clock: string | null;
  elapsedSeconds: number | null;
  team: string | null;
  type: string | null;
  text: string | null;
  homeScore: number | null;
  visitorScore: number | null;
  scoringPlay: boolean;
  scoreValue: number | null;
}

export interface Shot {
  playerId: number | null;
  player: string | null;
  team: string | null;
  period: number;
  clock: string | null;
  elapsedSeconds: number | null;
  made: boolean;
  shotValue: number;
  shotType: string | null;
  distanceFt: number | null;
  xFt: number | null;
  yFt: number | null;
  zone: string | null;
}

export interface WinPoint {
  period: number;
  clock: string | null;
  elapsedSeconds: number;
  homeScore: number | null;
  visitorScore: number | null;
  homeWinProbability: number;
}

export interface TeamGameStats {
  team: string;
  pointsPaint: number | null;
  pointsFastBreak: number | null;
  pointsOffTurnovers: number | null;
  pointsSecondChance: number | null;
}

export interface GameFlow {
  homeBiggestLead: number;
  visitorBiggestLead: number;
  homeLongestRun: number;
  visitorLongestRun: number;
  leadChanges: number;
  timesTied: number;
}
