import { expect, it } from "vitest";
import { readSeasonLineups, readWeeklyNflTeams } from "./seasonLineups";
import { historicalLeagueData } from "./historicalLeagueData";
import career from "./careerFunStats.json";
import { getMostStarted, getNflTeamStarts } from "../stats/lineupLeaders";

it("reconciles 168 Sleeper box scores and 1,680 starts with weekly NFL teams", async () => {
  const lineups = (await readSeasonLineups(2026))!;
  const nfl = (await readWeeklyNflTeams(2026))!;
  const games = historicalLeagueData.matchups.filter(g => g.seasonId === "season-2026");
  expect(Object.keys(lineups.matchups).sort()).toEqual(games.map(g => g.id).sort());
  for (const game of games) {
    for (const {teamId, points} of game.scores) {
      const lineup = lineups.matchups[game.id].teams[teamId];
      expect(lineup.starters).toHaveLength(10);
      expect(lineup.nonStarters.length).toBeGreaterThan(0);
      expect(lineup.starters.reduce((s, p) => s + p.points!, 0)).toBeCloseTo(points, 2);
      expect(lineup.sourcePoints).toEqual(points);
      expect(lineup.archivedPoints).toEqual(points);
    }
  }
  for (const team of historicalLeagueData.teams.filter(t => t.seasonId === "season-2026")) {
    expect(getMostStarted(lineups, team.id).reduce((s, p) => s + p.starts, 0)).toBe(140);
    expect(getNflTeamStarts(lineups, nfl, team.id).reduce((s, p) => s + p.starts, 0)).toBe(140);
  }
  expect(Object.values(career.managers).filter(m => m.years.includes(2026))).toHaveLength(12);
  expect(Object.values(career.managers).flatMap(m => m.flips).filter(g => g.seasonYear === 2026)).toHaveLength(7);
});
