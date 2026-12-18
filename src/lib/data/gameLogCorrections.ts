import type { LeagueData, Matchup, Score } from "../domain/types";

type Correction = {
  matchupId: string;
  year: number;
  row: number;
  week: number;
  espnGameId: number;
  original: [Score, Score];
  change:
    | { swapPoints: true }
    | { side: 0 | 1; teamId: string }
    | { side: 0 | 1; points: number };
};

// Approved exceptions only. Match the original game in full so a new import
// cannot silently reapply a reversal or transfer a different team's loss.
const corrections: Correction[] = [
  {
    matchupId: "matchup-2015-w11-04", year: 2015, row: 67, week: 11, espnGameId: 61,
    original: [
      { teamId: "team-2015-mao-zhong", points: 91.06 },
      { teamId: "team-2015-tony-zheng", points: 107.40 },
    ],
    change: { side: 1, points: 107.44 },
  },
  {
    matchupId: "matchup-2021-w01-04", year: 2021, row: 584, week: 1, espnGameId: 4,
    original: [
      { teamId: "team-2021-chad-howard", points: 111.96 },
      { teamId: "team-2021-nick-bello", points: 88.46 },
    ],
    change: { swapPoints: true },
  },
  {
    matchupId: "matchup-2021-w01-05", year: 2021, row: 585, week: 1, espnGameId: 5,
    original: [
      { teamId: "team-2021-tony-zheng", points: 112.94 },
      { teamId: "team-2021-thomas-du", points: 84.44 },
    ],
    change: { side: 0, points: 122.94 },
  },
  {
    matchupId: "matchup-2021-w02-04", year: 2021, row: 590, week: 2, espnGameId: 9,
    original: [
      { teamId: "team-2021-chad-howard", points: 94.62 },
      { teamId: "team-2021-ld-lu", points: 96.12 },
    ],
    change: { side: 0, teamId: "team-2021-nick-bello" },
  },
  {
    matchupId: "matchup-2021-w03-01", year: 2021, row: 593, week: 3, espnGameId: 16,
    original: [
      { teamId: "team-2021-richard-li", points: 113.24 },
      { teamId: "team-2021-chad-howard", points: 106.42 },
    ],
    change: { side: 1, teamId: "team-2021-nick-bello" },
  },
  {
    matchupId: "matchup-2021-w14-01", year: 2021, row: 659, week: 14, espnGameId: 82,
    original: [
      { teamId: "team-2021-mario-padilla", points: 93.06 },
      { teamId: "team-2021-richard-li", points: 152.64 },
    ],
    change: { side: 0, teamId: "team-2021-billy-kim" },
  },
  {
    matchupId: "matchup-2021-w14-05", year: 2021, row: 663, week: 14, espnGameId: 83,
    original: [
      { teamId: "team-2021-albert-feeny", points: 115.72 },
      { teamId: "team-2021-nick-bello", points: 85.04 },
    ],
    change: { side: 0, points: 115.74 },
  },
];

export function applyGameLogCorrections(data: LeagueData) {
  const matchups = [...data.matchups];
  const gameLogCorrections = corrections.map(({ matchupId, year, row, week, espnGameId, original, change }) => {
    const index = matchups.findIndex(game => game.id === matchupId);
    const game = matchups[index];
    if (!game || game.source?.sheet !== "Game Log" || game.source.rowNumber !== row ||
        game.seasonId !== `season-${year}` || game.weekId !== `week-${year}-${week}` ||
        game.gameType !== "regular" || game.isFinalSeedingGame ||
        !original.every((s, i) => s.teamId === game.scores[i].teamId && s.points === game.scores[i].points)) {
      throw new Error(`Review the ${year} correction for Game Log row ${row}. The original entry changed.`);
    }

    const [first, second] = game.scores;
    const scores: Matchup["scores"] = [{ ...first }, { ...second }];
    let reason: string;
    if ("swapPoints" in change) {
      scores[0].points = second.points;
      scores[1].points = first.points;
      reason = "Scores reversed";
    } else if ("teamId" in change) {
      scores[change.side].teamId = change.teamId;
      reason = "Manager corrected";
    } else {
      scores[change.side].points = change.points;
      reason = "Score corrected";
    }
    matchups[index] = { ...game, scores };
    return {
      matchupId, year, week, espnGameId, reason, source: game.source,
      original: game.scores, corrected: scores,
    };
  });
  return { historicalLeagueData: { ...data, matchups }, gameLogCorrections };
}
