import { describe, expect, it } from "vitest";
import { readSeasonLineups, readWeeklyNflTeams } from "./seasonLineups";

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

  it("keeps a matched 2021 participant without attaching a conflicting ESPN team", async () => {
    const lineups = await readSeasonLineups(2021);
    const teams = lineups?.matchups["matchup-2021-w02-04"]?.teams ?? {};
    expect(Object.keys(teams)).toHaveLength(1);
    expect(teams["team-2021-nick-bello"]).toBeUndefined();
  });
});
