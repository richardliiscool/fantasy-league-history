import { expect, it } from "vitest";
import { applyGameLogCorrections } from "./gameLogCorrections";
import { gameLogCorrections, historicalLeagueData as league } from "./historicalLeagueData";
import { getSeasonProfile } from "../stats/seasonProfile";
import { getManagerProfile } from "../stats/managerProfile";
import { buildGameResults, isRecordEligibleGame } from "../stats/leagueStats";
import funStats from "./careerFunStats.json";

it("retains the source rows and corrects exactly the four approved games", () => {
  const lines = gameLogCorrections.map(({ source, week, espnGameId, original, corrected }) => [
    source.rowNumber, week, espnGameId,
    ...[original, corrected].map(pair => pair.map(s => [s.teamId.slice(10), s.points])),
  ]);
  expect(lines).toEqual([
    [584, 1, 4, [["chad-howard", 111.96], ["nick-bello", 88.46]], [["chad-howard", 88.46], ["nick-bello", 111.96]]],
    [590, 2, 9, [["chad-howard", 94.62], ["ld-lu", 96.12]], [["nick-bello", 94.62], ["ld-lu", 96.12]]],
    [593, 3, 16, [["richard-li", 113.24], ["chad-howard", 106.42]], [["richard-li", 113.24], ["nick-bello", 106.42]]],
    [659, 14, 82, [["mario-padilla", 93.06], ["richard-li", 152.64]], [["billy-kim", 93.06], ["richard-li", 152.64]]],
  ]);
  expect(() => applyGameLogCorrections(league)).toThrow("row 584");
  const score = (row: number, team: string) => league.matchups
    .find(m => m.seasonId === "season-2021" && m.source?.rowNumber === row)!
    .scores.find(s => s.teamId === "team-2021-" + team)!.points;
  expect(score(585, "tony-zheng")).toBe(112.94);
  expect(score(663, "albert-feeny")).toBe(115.72);
});

it("gives every manager one game per regular week and keeps the 2021 final placements", () => {
  const games = buildGameResults(league).filter(g => g.seasonYear === 2021 && g.gameType === "regular");
  for (let week = 1; week <= 14; week++) {
    const ids = games.filter(g => g.weekNumber === week).map(g => g.managerId);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
  }
  const season = getSeasonProfile(league, 2021)!;
  const regular = season.standingsByScope.regular;
  expect(regular.map(t => t.games)).toEqual(Array(12).fill(14));
  expect(regular[4]).toMatchObject({ managerName: "Chad Howard", wins: 8, losses: 6, pointsFor: 1609.90 });
  expect(regular[9]).toMatchObject({ managerName: "Nick Bello", wins: 5, losses: 9, pointsFor: 1395.10 });
  expect(regular[10]).toMatchObject({ managerName: "Billy Kim", wins: 4, losses: 10, pointsFor: 1341.32 });
  expect(regular[11]).toMatchObject({ managerName: "Mario Padilla", wins: 3, losses: 11, pointsFor: 1426.50 });
  expect(season.finalStandings.map(s => s.managerName)).toEqual([
    "LD Lu", "Albert Feeny", "Richard Li", "Chad Howard", "Josh Charest", "Sai Vangala",
    "Thomas Du", "Mario Padilla", "Nick Bello", "Tony Zheng", "Billy Kim", "Mao Zhong",
  ]);
});

it("updates career records, rivalries and the saved bench-swap results", () => {
  const profile = (id: string) => getManagerProfile(league, "manager-" + id)!;
  expect(profile("chad-howard").career).toMatchObject({ wins: 70, losses: 83 });
  expect(profile("nick-bello").career).toMatchObject({ wins: 67, losses: 63 });
  expect(profile("billy-kim").career).toMatchObject({ wins: 67, losses: 87 });
  expect(profile("mario-padilla").career).toMatchObject({ wins: 36, losses: 61 });
  const games = buildGameResults(league).filter(isRecordEligibleGame);
  const series = (a: string, b: string) => games.filter(g => g.managerName === a && g.opponentManagerName === b);
  for (const [a, b, wins, losses] of [
    ["Chad Howard", "Nick Bello", 5, 9], ["Richard Li", "Billy Kim", 7, 6],
    ["Richard Li", "Mario Padilla", 8, 1], ["Richard Li", "Chad Howard", 8, 5],
    ["Richard Li", "Nick Bello", 9, 4], ["LD Lu", "Chad Howard", 12, 3], ["LD Lu", "Nick Bello", 7, 6],
  ] as const) {
    expect(series(a, b).filter(g => g.outcome === "win")).toHaveLength(wins);
    expect(series(a, b).filter(g => g.outcome === "loss")).toHaveLength(losses);
  }
  const flips = funStats.managers["manager-nick-bello"].flips;
  expect(flips).toHaveLength(23);
  expect(flips.map(g => g.matchupId)).toEqual(expect.arrayContaining(["matchup-2021-w02-04", "matchup-2021-w03-01"]));
});
