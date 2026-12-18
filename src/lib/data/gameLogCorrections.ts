import type { LeagueData, Matchup, Score } from "../domain/types";

type Correction = {
  matchupId: string;
  row: number;
  week: number;
  espnGameId: number;
  original: [Score, Score];
  change: { swapPoints: true } | { side: 0 | 1; teamId: string };
};

// Approved exceptions only. Match the original game in full so a new import
// cannot silently reapply a reversal or transfer a different team's loss.
const corrections: Correction[] = [
  {
    matchupId: "matchup-2021-w01-04", row: 584, week: 1, espnGameId: 4,
    original: [
      { teamId: "team-2021-chad-howard", points: 111.96 },
      { teamId: "team-2021-nick-bello", points: 88.46 },
    ],
    change: { swapPoints: true },
  },
  {
    matchupId: "matchup-2021-w02-04", row: 590, week: 2, espnGameId: 9,
    original: [
      { teamId: "team-2021-chad-howard", points: 94.62 },
      { teamId: "team-2021-ld-lu", points: 96.12 },
    ],
    change: { side: 0, teamId: "team-2021-nick-bello" },
  },
  {
    matchupId: "matchup-2021-w03-01", row: 593, week: 3, espnGameId: 16,
    original: [
      { teamId: "team-2021-richard-li", points: 113.24 },
      { teamId: "team-2021-chad-howard", points: 106.42 },
    ],
    change: { side: 1, teamId: "team-2021-nick-bello" },
  },
  {
    matchupId: "matchup-2021-w14-01", row: 659, week: 14, espnGameId: 82,
    original: [
      { teamId: "team-2021-mario-padilla", points: 93.06 },
      { teamId: "team-2021-richard-li", points: 152.64 },
    ],
    change: { side: 0, teamId: "team-2021-billy-kim" },
  },
];

export function applyGameLogCorrections(data: LeagueData) {
  const matchups = [...data.matchups];
  const gameLogCorrections = corrections.map(({ matchupId, row, week, espnGameId, original, change }) => {
    const index = matchups.findIndex(game => game.id === matchupId);
    const game = matchups[index];
    if (!game || game.source?.sheet !== "Game Log" || game.source.rowNumber !== row ||
        game.seasonId !== "season-2021" || game.weekId !== `week-2021-${week}` ||
        game.gameType !== "regular" || game.isFinalSeedingGame ||
        !original.every((s, i) => s.teamId === game.scores[i].teamId && s.points === game.scores[i].points)) {
      throw new Error(`Review the 2021 correction for Game Log row ${row}. The original entry changed.`);
    }

    const [first, second] = game.scores;
    const scores: Matchup["scores"] = [{ ...first }, { ...second }];
    if ("swapPoints" in change) {
      scores[0].points = second.points;
      scores[1].points = first.points;
    } else {
      scores[change.side].teamId = change.teamId;
    }
    matchups[index] = { ...game, scores };
    return {
      matchupId, week, espnGameId, source: game.source,
      original: game.scores, corrected: scores,
      reason: "swapPoints" in change ? "Scores reversed" : "Manager corrected",
    };
  });
  return { historicalLeagueData: { ...data, matchups }, gameLogCorrections };
}
