import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { historicalLeagueData } from "./historicalLeagueData";
import { getRecoveredLineup, recoveredLineups } from "./recoveredLineups";
import { readSeasonLineups } from "./seasonLineups";

it("keeps all three ESPN rosters separate from authoritative results and the stats input", async () => {
  const raw = JSON.parse(await readFile("reference/espn/raw/espn-2021-season-lineups.json", "utf8"));
  const stats = await readSeasonLineups(2021);
  expect(recoveredLineups.map(r => [r.week, r.officialManager, r.espnManager, r.points])).toEqual([
    [2, "Chad Howard", "Nick Bello", 94.62],
    [3, "Chad Howard", "Nick Bello", 106.42],
    [14, "Mario Padilla", "Billy Kim", 93.06],
  ]);
  for (const r of recoveredLineups) {
    const match = historicalLeagueData.matchups.find(m => m.id === r.matchupId)!;
    expect(match.scores).toContainEqual({ teamId: r.officialTeamId, points: r.points });
    const source = raw.weeks[r.week - 1].matchups.find((g: {espnMatchupId: number}) => g.espnMatchupId === r.espnGameId);
    const team = source.teams.find((t: {espnTeamId: number}) => t.espnTeamId === r.espnTeamId);
    expect(team).toMatchObject({managerName:r.espnManager, team:r.espnTeam, espn:r.points, starterSum:r.points});
    expect(match.scores.some(s => s.teamId === team.appTeamId)).toBe(false);
    const opponent = source.teams.find((t: {espnTeamId: number}) => t.espnTeamId !== r.espnTeamId);
    expect(match.scores).toContainEqual({ teamId: opponent.appTeamId, points: opponent.espn });
    expect(r.players).toHaveLength(team.roster.length);
    for (const p of team.roster) expect(r.players).toContainEqual([p.slot, p.name, p.position, p.team, p.points]);
    const starters = r.players.filter(([slot]) => slot !== "Bench" && slot !== "IR");
    expect(starters).toHaveLength(9);
    expect(starters.reduce((sum, p) => sum + Math.round(Number(p[4]) * 100), 0)).toBe(Math.round(r.points * 100));
    expect(Object.keys(stats!.matchups[r.matchupId].teams)).toEqual([opponent.appTeamId]);
    expect(getRecoveredLineup(r.matchupId, r.officialTeamId, r.points)).toBe(r);
    expect(getRecoveredLineup(r.matchupId, r.officialTeamId, r.points + 1)).toBeUndefined();
    expect(getRecoveredLineup(r.matchupId, opponent.appTeamId, r.points)).toBeUndefined();
  }
});
