import { readFile } from "node:fs/promises";
import { join } from "node:path";

export type LineupPlayer = {
  playerId: string | null;
  points: number | null;
};

export type TeamLineup = {
  starters: (LineupPlayer & { slot: string; slotIndex: number })[];
  nonStarters: (LineupPlayer & { playerId: string })[];
};

export type SeasonLineups = {
  players: Record<string, { name: string | null; listedPosition: string | null }>;
  matchups: Record<string, { week: number; teams: Record<string, TeamLineup> }>;
};

export type WeeklyNflTeams = {
  teamNames: Record<string, string>;
  players: Record<string, Record<number, { team: string } | null>>;
};

export function readSeasonLineups(year: number) {
  return year === 2025 ? readLineupFile<SeasonLineups>("sleeper-2025.json") : null;
}

export function readWeeklyNflTeams(year: number) {
  return year === 2025 ? readLineupFile<WeeklyNflTeams>("nfl-teams-2025.json") : null;
}

async function readLineupFile<T>(filename: string): Promise<T | null> {
  const path = join(process.cwd(), "reference", "lineups", filename);
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
