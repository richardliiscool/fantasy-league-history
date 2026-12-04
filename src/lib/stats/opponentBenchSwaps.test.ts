import { expect, it } from "vitest";
import { getOpponentBenchSwaps } from "./opponentBenchSwaps";
import data from "../data/careerFunStats.json";

it("reconciles every winner’s detail list to the ranking in the same season scope", () => {
  for (const [scope, stats] of Object.entries({all:data.leagueStarts.all,...data.leagueStarts.seasons})) {
    for (const row of stats.winLeaders) {
      const games = getOpponentBenchSwaps(row.managerId, scope === "all" ? undefined : Number(scope));
      expect(games.length).toBe(row.count);
      for (const game of games) {
        expect(game.opponentManagerName).not.toBe(row.managerName);
        expect(game.pointsAgainst).toBeGreaterThan(game.pointsFor);
        expect(game.revisedScore).toBeGreaterThan(game.pointsAgainst);
      }
    }
  }
});
