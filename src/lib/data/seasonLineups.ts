import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { historicalLeagueData } from "./historicalLeagueData";
import { normalizeEspnLineups, type EspnSeasonArchive } from "./espnSeasonLineups";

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

export function getBoxScoreMatchupIds(lineups: SeasonLineups | null) {
  return [...new Set([...Object.keys(lineups?.matchups ?? {}), ...Object.keys(lineups?.roundsByMatchup ?? {})])];
}

export type WeeklyNflTeams = {
  teamNames: Record<string, string>;
  players: Record<string, Record<number, { team: string; source?: string } | null>>;
};

const readEspnLineups = cache(async (year: number) => {
  const archive = await readLineupFile<EspnSeasonArchive>(
    "espn", "raw", `espn-${year}-season-lineups.json`,
  );
  if (!archive) return null;
  const matchups = historicalLeagueData.matchups.filter((matchup) => matchup.seasonId === `season-${year}`);
  return normalizeEspnLineups(archive, matchups);
});

export function readSeasonLineups(year: number) {
  if (Number.isInteger(year) && year >= 2025) return readLineupFile<SeasonLineups>("lineups", `sleeper-${year}.json`);
  return Number.isInteger(year) && year >= 2015 && year <= 2024
    ? readEspnLineups(year).then((data) => data?.lineups ?? null)
    : null;
}

export function readWeeklyNflTeams(year: number) {
  if (Number.isInteger(year) && year >= 2025) return readLineupFile<WeeklyNflTeams>("lineups", `nfl-teams-${year}.json`);
  return Number.isInteger(year) && year >= 2015 && year <= 2024
    ? readEspnLineups(year).then((data) => data?.weeklyNflTeams ?? null)
    : null;
}

async function readLineupFile<T>(...segments: string[]): Promise<T | null> {
  const path = join(process.cwd(), "reference", ...segments);
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
