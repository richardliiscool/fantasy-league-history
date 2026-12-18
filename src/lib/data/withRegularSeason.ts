import type { LeagueData, Matchup } from "../domain/types";
import type { archiveSummary } from "./historicalLeagueData";
import current from "./sleeperRegular.json";

// Only the regular-season games count. Bracket slots never become phantom games.
export function withRegularSeason(archive: LeagueData, summary: typeof archiveSummary) {
  const { season, teams, weeks, rawFile } = current;
  const year = season.year;
  if (archive.seasons.some(s => s.year === year)) {
    throw new Error("Sleeper snapshot overlaps a finalized season");
  }
  if (teams.some(t => !archive.managers.some(m => m.id === t.managerId))) {
    throw new Error("Unmapped Sleeper manager");
  }
  const games = current.matchups.map((row): Matchup => {
    const [first, second] = row.scores;
    if (row.gameType !== "regular" || row.scores.length !== 2 || row.seasonId !== season.id) {
      throw new Error("Invalid regular season matchup " + row.id);
    }
    return { ...row, scores: [first, second], gameType: "regular" };
  });
  const historicalLeagueData: LeagueData = {
    managers: archive.managers,
    seasons: [...archive.seasons, season],
    teams: [...archive.teams, ...teams],
    weeks: [...archive.weeks, ...weeks],
    matchups: [...archive.matchups, ...games],
  };
  const historicalImportSummary = {
    ...summary,
    sourceFiles: { ...summary.sourceFiles, [rawFile]: games.length },
    sleeperImports: [...summary.sleeperImports, {
      source: "sleeper", season: year, rawFile, matchups: games.length, skippedEntries: 0,
    }],
    matchupRows: historicalLeagueData.matchups.length,
    seasonCount: historicalLeagueData.seasons.length,
    teamEntries: historicalLeagueData.teams.length,
    weekEntries: historicalLeagueData.weeks.length,
    gameTypeCounts: { ...summary.gameTypeCounts, regular: summary.gameTypeCounts.regular + games.length },
    seasonMatchupCounts: { ...summary.seasonMatchupCounts, [year]: games.length },
    seasonFinalSeedingCounts: { ...summary.seasonFinalSeedingCounts, [year]: 0 },
  };
  return { historicalLeagueData, historicalImportSummary };
}
