import { expect, it } from "vitest";
import { archivedLeagueData, historicalLeagueData as league, historicalImportSummary as summary } from "../data/historicalLeagueData";
import { getSeasonProfile } from "./seasonProfile";
import { getManagerProfile } from "./managerProfile";
import { getPlayoffView } from "./playoffBracket";
import { buildGameResults, isRecordEligibleGame } from "./leagueStats";

const season = getSeasonProfile(league, 2026)!;
const view = getPlayoffView(season)!;

it("adds 14 complete regular weeks while preserving the corrected archive", () => {
  expect(summary).toMatchObject({
    seasonCount: 12, matchupRows: 1163, teamEntries: 144, weekEntries: 196,
    gameTypeCounts: { regular: 972, playoff: 58, consolation: 133 },
  });
  expect(league.matchups.slice(0, 1079)).toEqual(archivedLeagueData.matchups);
  expect(new Set(league.matchups.map(m => m.id)).size).toBe(1163);
  expect(buildGameResults(league).filter(isRecordEligibleGame)).toHaveLength(2060);
  expect(season.matchups).toHaveLength(84);
  expect(season.matchups.every(g => g.gameType === "regular" && !g.isFinalSeedingGame)).toBe(true);
  expect(season.finalStandings).toEqual([]);
  expect(season.champions).toEqual([]);
  expect(getPlayoffView(getSeasonProfile(league, 2025)!)).toBeNull();
});

it("uses Sleeper matchups and byes without counting a playoff game or assigning a trophy", () => {
  const [first, semis, title] = view.rounds;
  expect(view.rounds.map(r => r.week)).toEqual([15, 16, 17]);
  expect(first.games.map(g => g.sides.map(s => s.row?.managerName))).toEqual([
    ["Nolan Feeny", "LD Lu"], ["Richard Li", "Nick Bello"],
  ]);
  expect(semis.games.map(g => [g.first.managerId, g.second.from])).toEqual([
    ["manager-albert-feeny", 1], ["manager-sai-vangala", 2],
  ]);
  expect(title.games[0]).toMatchObject({ first: { from: 3 }, second: { from: 4 } });
  expect(view.placements.map(g => g.place)).toEqual([5, 3]);
  expect(view.standings.filter(s => s.qualified)).toHaveLength(6);
  expect(view.standings.filter(s => s.bye)).toHaveLength(2);
  for (const row of view.standings) {
    const split = getManagerProfile(league, row.managerId)!.seasonSplits.find(s => s.seasonYear === 2026);
    expect(split).toMatchObject({ finalFinish: null, madePlayoffs: row.qualified, playoff: { games: 0 } });
  }
});

it("matches all 12 Sleeper records and points for and against, including conflicting team names", () => {
  expect(view.standings.map(r => [r.managerName, r.record, r.pointsFor, r.pointsAgainst])).toEqual([
    ["Albert Feeny", "10–4", 1857.82, 1615.10], ["Sai Vangala", "10–4", 1649.58, 1586.32],
    ["Nick Bello", "9–5", 1684.56, 1572.02], ["Nolan Feeny", "9–5", 1672.44, 1635.04],
    ["LD Lu", "9–5", 1592.50, 1514.94], ["Richard Li", "7–7", 1699.72, 1712.14],
    ["Tony Zheng", "6–8", 1761.16, 1703.16], ["Mao Zhong", "6–8", 1708.54, 1749.56],
    ["Chad Howard", "6–8", 1502.56, 1591.30], ["Josh Charest", "5–9", 1662.02, 1706.92],
    ["Billy Kim", "4–10", 1464.30, 1540.42], ["Thomas Du", "3–11", 1377.68, 1705.96],
  ]);
});
