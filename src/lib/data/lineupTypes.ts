export type LineupPlayer = {
  playerId: string | null;
  points: number | null;
  reconstructedPoints?: number | null;
  scoringStats?: Record<string, [number, number]> | null;
  slot?: string | null;
};

export type TeamLineup = {
  starters: (LineupPlayer & { slot: string | null; slotIndex: number })[];
  nonStarters: (LineupPlayer & { playerId: string })[];
  benchAvailable?: boolean;
  archivedPoints?: number | null;
  sourcePoints?: number | null;
  starterTotal?: number | null;
  verification?: string;
};

export type SeasonLineups = {
  players: Record<string, { name: string | null; listedPosition: string | null }>;
  matchups: Record<string, {
    week: number;
    gameType?: string;
    teams: Record<string, TeamLineup>;
  }>;
  roundsByMatchup?: Record<string, { weeks: number[]; teams: Record<string, TeamLineup> }>;
};

export type WeeklyNflTeams = {
  teamNames: Record<string, string>;
  players: Record<string, Record<number, { team: string; source?: string } | null>>;
};


