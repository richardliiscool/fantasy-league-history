import { gameLogCorrections, historicalLeagueData } from "./historicalLeagueData";

// The league ruled the 2022 final a tie. Keep ESPN's comparison out of
// the correction rules so it can never replace the two first-place finishes.
function sharedChampionship() {
  const game = historicalLeagueData.matchups.find(m => m.id === "matchup-2022-w17-01");
  if (game?.source?.sheet !== "Game Log" || game.source.rowNumber !== 777 ||
      game.weekId !== "week-2022-17" || game.gameType !== "playoff" ||
      game.finalStanding?.firstTeamFinish !== 1 || game.finalStanding.secondTeamFinish !== 1 ||
      game.scores[0].teamId !== "team-2022-ld-lu" || game.scores[1].teamId !== "team-2022-josh-charest" ||
      !game.scores.every(score => score.points === 103.66)) {
    throw new Error("Review the shared championship in Game Log row 777. The original entry changed.");
  }
  return {
    matchupId: game.id, year: 2022, week: 17, source: game.source,
    reason: "Shared championship",
    note: "After the Bills–Bengals game was canceled, the league named LD Lu and Josh Charest co-champions. The tie counts in both managers’ records.",
    original: game.scores,
    espn: [
      { teamId: game.scores[0].teamId, points: 78.60 },
      { teamId: game.scores[1].teamId, points: 103.66 },
    ],
    espnGameId: null,
    officialSource: "workbook" as const,
  };
}

export const gameLogAudit = [
  ...gameLogCorrections.map(entry => ({
    ...entry,
    espn: entry.corrected,
    officialSource: "espn" as const,
    note: entry.year === 2015
      ? "ESPN recorded Tony Zheng’s total as 107.44. The archived lineup is incomplete, so the listed starters do not add up to the score."
      : null,
  })),
  sharedChampionship(),
];
