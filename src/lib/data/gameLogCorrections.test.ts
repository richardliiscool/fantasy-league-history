import { expect, it } from "vitest";
import { applyGameLogCorrections } from "./gameLogCorrections";
import { gameLogAudit } from "./gameLogAudit";
import { gameLogCorrections, archivedLeagueData as league } from "./historicalLeagueData";
import { getSeasonProfile } from "../stats/seasonProfile";
import { getManagerProfile } from "../stats/managerProfile";
import { buildGameResults, isRecordEligibleGame } from "../stats/leagueStats";
import funStats from "./careerFunStats.json";

it("retains both sides of the original and corrected Game Log entries", () => {
  const lines = gameLogCorrections.map(({ source, week, espnGameId, original, corrected }) => [
    source.rowNumber, week, espnGameId,
    ...[original, corrected].map(pair => pair.map(s => [s.teamId.slice(10), s.points])),
  ]);
  expect(lines).toEqual([
    [67, 11, 61, [["mao-zhong", 91.06], ["tony-zheng", 107.40]], [["mao-zhong", 91.06], ["tony-zheng", 107.44]]],
    [584, 1, 4, [["chad-howard", 111.96], ["nick-bello", 88.46]], [["chad-howard", 88.46], ["nick-bello", 111.96]]],
    [585, 1, 5, [["tony-zheng", 112.94], ["thomas-du", 84.44]], [["tony-zheng", 122.94], ["thomas-du", 84.44]]],
    [590, 2, 9, [["chad-howard", 94.62], ["ld-lu", 96.12]], [["nick-bello", 94.62], ["ld-lu", 96.12]]],
    [593, 3, 16, [["richard-li", 113.24], ["chad-howard", 106.42]], [["richard-li", 113.24], ["nick-bello", 106.42]]],
    [659, 14, 82, [["mario-padilla", 93.06], ["richard-li", 152.64]], [["billy-kim", 93.06], ["richard-li", 152.64]]],
    [663, 14, 83, [["albert-feeny", 115.72], ["nick-bello", 85.04]], [["albert-feeny", 115.74], ["nick-bello", 85.04]]],
  ]);
  expect(() => applyGameLogCorrections(league)).toThrow("row 67");
  const restored = league.matchups.map(game => game.id === "matchup-2015-w11-04"
    ? { ...game, scores: gameLogCorrections[0].original } : game);
  expect(() => applyGameLogCorrections({ ...league, matchups: restored })).toThrow("row 584");
});

it("credits Tony's 2015 win and Mao's points against without moving their finishes", () => {
  const season = getSeasonProfile(league, 2015)!;
  const regular = season.standingsByScope.regular;
  expect(regular[6]).toMatchObject({ managerName: "Tony Zheng", wins: 7, losses: 6, pointsFor: 1513.80 });
  expect(regular[7]).toMatchObject({ managerName: "Mao Zhong", wins: 6, losses: 7, pointsAgainst: 1524.40 });
  expect(season.finalStandings[4].managerName).toBe("Tony Zheng");
  expect(season.finalStandings[9].managerName).toBe("Mao Zhong");
  expect(getManagerProfile(league, "manager-mao-zhong")!.career.pointsAgainst).toBe(17553.18);
  expect(buildGameResults(league).find(g => g.matchupId === "matchup-2015-w11-04" && g.managerName === "Tony Zheng"))
    .toMatchObject({ pointsFor: 107.44, pointsAgainst: 91.06, margin: 16.38, outcome: "win" });
});

it("keeps ESPN's 2022 title game scores in the audit only", () => {
  const final = getSeasonProfile(league, 2022)!;
  expect(gameLogAudit.filter(row => row.officialSource === "workbook")).toEqual([
    expect.objectContaining({
      matchupId: "matchup-2022-w17-01", year: 2022, week: 17,
      source: expect.objectContaining({ rowNumber: 777 }),
      original: [{ teamId: "team-2022-ld-lu", points: 103.66 }, { teamId: "team-2022-josh-charest", points: 103.66 }],
      espn: [{ teamId: "team-2022-ld-lu", points: 78.60 }, { teamId: "team-2022-josh-charest", points: 103.66 }],
    }),
  ]);
  expect(final.champions.map(t => t.managerName)).toEqual(["LD Lu", "Josh Charest"]);
  expect(final.championshipMatchup).toMatchObject({ winner: null, margin: 0 });
  expect(final.standingsByScope.official.find(t => t.managerName === "LD Lu"))
    .toMatchObject({ wins: 9, losses: 7, ties: 1, pointsFor: 1822.94 });
  expect(final.standingsByScope.official.find(t => t.managerName === "Josh Charest"))
    .toMatchObject({ wins: 11, losses: 5, ties: 1, pointsAgainst: 1682.52 });
});

it("counts the verified ESPN points on both sides without changing either winner", () => {
  const regular = getSeasonProfile(league, 2021)!.standingsByScope.regular;
  expect(regular[8]).toMatchObject({ managerName: "Tony Zheng", wins: 5, losses: 9, pointsFor: 1488.12 });
  expect(regular[0]).toMatchObject({ managerName: "Albert Feeny", wins: 11, losses: 3, pointsFor: 1517.24 });
  expect(regular.find(r => r.managerName === "Thomas Du")?.pointsAgainst).toBe(1417.54);
  expect(regular.find(r => r.managerName === "Nick Bello")?.pointsAgainst).toBe(1512.50);
  const scores = [...regular].sort((a, b) => b.pointsFor - a.pointsFor);
  expect(scores.slice(7, 9).map(r => r.managerName)).toEqual(["Tony Zheng", "Mao Zhong"]);
  expect(getManagerProfile(league, "manager-tony-zheng")!.career)
    .toMatchObject({ pointsFor: 18597.16, wins: 89, losses: 70 });
  expect(getManagerProfile(league, "manager-albert-feeny")!.career)
    .toMatchObject({ pointsFor: 18123.88, wins: 80, losses: 78 });
});

it("includes the two newly eligible losses in Fun Stats without counting either as flippable", () => {
  const { flipLeaders, winLeaders } = funStats.leagueStarts.seasons["2021"];
  expect(flipLeaders.find(m => m.managerName === "Thomas Du")).toMatchObject({ losses: 6, count: 1 });
  expect(flipLeaders.find(m => m.managerName === "Nick Bello")).toMatchObject({ losses: 10, count: 3 });
  expect(winLeaders.find(m => m.managerName === "Tony Zheng")).toMatchObject({ wins: 6, count: 0 });
  expect(winLeaders.find(m => m.managerName === "Albert Feeny")).toMatchObject({ wins: 12, count: 5 });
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

it("updates 2015–2025 career records, rivalries and the saved bench-swap results", () => {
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
