import { describe, expect, it } from "vitest";
import { readSeasonLineups, readWeeklyNflTeams } from "./seasonLineups";
import { historicalLeagueData } from "./historicalLeagueData";

describe("historical lineup archives", () => {
  it("keeps Sleeper's existing matchup and weekly NFL team identifiers", async () => {
    const lineups = await readSeasonLineups(2025);
    const nflTeams = await readWeeklyNflTeams(2025);
    expect(Object.keys(lineups?.matchups ?? {})).toHaveLength(98);
    expect(lineups?.players["17"]?.name).toBe("Matt Prater");
    expect(nflTeams?.players["17"]?.[2]?.team).toBe("BUF");
  });

  it("retains ESPN starters while leaving unavailable 2015 lineup data absent", async () => {
    const lineups = await readSeasonLineups(2015);
    const firstMatchup = lineups?.matchups["matchup-2015-w01-01"];
    const teams = Object.values(firstMatchup?.teams ?? {});
    expect(teams).toHaveLength(2);
    expect(teams[0].starters[0].slot).toBeNull();
    expect(teams[0].benchAvailable).toBe(false);
    expect(lineups?.matchups["matchup-2015-w14-01"]).toBeUndefined();
    const round = lineups?.roundsByMatchup?.["matchup-2015-w14-01"];
    expect(round?.weeks).toEqual([14, 15]);
    expect(Object.values(round?.teams ?? {}).map((team) => team.sourcePoints)).toContain(194.84);
  });

  it("reconciles all 2021 game scores with the ESPN totals and individual starter points", async () => {
    const lineups = await readSeasonLineups(2021);
    const games = historicalLeagueData.matchups.filter(game => game.seasonId === "season-2021");
    expect(games).toHaveLength(101);
    expect(Object.values(lineups!.matchups)).toHaveLength(101);
    for (const { id, scores } of games) {
      const { teams } = lineups!.matchups[id];
      expect(Object.keys(teams)).toHaveLength(2);
      for (const { teamId, points } of scores) {
        const team = teams[teamId];
        expect(team).toMatchObject({ archivedPoints: points, sourcePoints: points, starterTotal: points });
        expect(team.starters.reduce((total, p) => total + Math.round(p.points! * 100), 0))
          .toBe(Math.round(points * 100));
      }
    }
  });
});
