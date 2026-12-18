export type EntityId = string;

export type MatchupGameType = "regular" | "playoff" | "consolation";

export type WorkbookSource = {
  workbook: string;
  sheet: string;
  rowNumber: number;
};

export type Manager = {
  id: EntityId;
  displayName: string;
};

export type BracketSide = { managerId?: EntityId; from?: number };
export type PlayoffBracket = {
  qualifiers: EntityId[];
  placements: { id: number; place: number; week: number; first: BracketSide; second: BracketSide }[];
  games: {
    id: number;
    week: number;
    round: number;
    first: BracketSide;
    second: BracketSide;
    winner?: EntityId;
  }[];
};

export type Season = {
  id: EntityId;
  year: number;
  label: string;
  championManagerId?: EntityId;
  /** Published regular season, with final placements still pending. */
  playoffs?: PlayoffBracket;
};

export type FantasyTeam = {
  id: EntityId;
  seasonId: EntityId;
  managerId: EntityId;
  name: string;
};

export type Week = {
  id: EntityId;
  seasonId: EntityId;
  number: number;
  label: string;
};

export type Score = {
  teamId: EntityId;
  points: number;
};

export type MatchupFinalStanding = {
  firstTeamFinish: number;
  secondTeamFinish: number;
};

export type Matchup = {
  id: EntityId;
  seasonId: EntityId;
  weekId: EntityId;
  gameType: MatchupGameType;
  isFinalSeedingGame?: boolean;
  finalSeedingRank?: number;
  finalStanding?: MatchupFinalStanding;
  source?: WorkbookSource;
  scores: [Score, Score];
};

export type LeagueData = {
  managers: Manager[];
  seasons: Season[];
  teams: FantasyTeam[];
  weeks: Week[];
  matchups: Matchup[];
};
