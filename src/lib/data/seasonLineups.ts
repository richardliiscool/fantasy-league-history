import { env } from "cloudflare:workers";
import type { SeasonLineups, WeeklyNflTeams } from "./lineupTypes";
export type { LineupPlayer, SeasonLineups, TeamLineup, WeeklyNflTeams } from "./lineupTypes";

export function getBoxScoreMatchupIds(lineups: SeasonLineups | null) {
  return [...new Set([...Object.keys(lineups?.matchups ?? {}), ...Object.keys(lineups?.roundsByMatchup ?? {})])];
}

async function readArchive<T>(year: number, category: string): Promise<T | null> {
  if (!Number.isInteger(year) || year < 2015 || year > 2025) return null;
  const assets = (env as { ASSETS: { fetch(request: Request): Promise<Response> } }).ASSETS;
  const response = await assets.fetch(new Request(`https://league-vault.invalid/lineup-data/${category}-${year}.json`));
  if (!response.ok) throw new Error(`Lineup archive ${category} for ${year} returned ${response.status}`);
  return response.json() as Promise<T>;
}

export function readSeasonLineups(year: number) {
  return readArchive<SeasonLineups>(year, "lineups");
}

export function readWeeklyNflTeams(year: number) {
  return readArchive<WeeklyNflTeams>(year, "nfl-teams");
}
