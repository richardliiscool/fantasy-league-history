import recovered from "./recoveredLineups.json";
import { historicalLeagueData } from "./historicalLeagueData";

// Display-only exceptions from espn-2021-season-lineups.json. Never merge
// these into SeasonLineups, which also feeds the manager and player stats.
export const recoveredLineups = recovered.map(item => {
  const team = historicalLeagueData.teams.find(t => t.id === item.officialTeamId);
  const officialManager = historicalLeagueData.managers.find(m => m.id === team?.managerId);
  return { ...item, officialManager: officialManager?.displayName };
});

export function getRecoveredLineup(matchupId: string, teamId: string, points: number) {
  return recoveredLineups.find(row =>
    row.matchupId === matchupId && row.officialTeamId === teamId && row.points === points
  );
}
