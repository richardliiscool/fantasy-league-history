import { expect, it } from "vitest";
import { historicalLeagueData } from "./data/historicalLeagueData";
import { navigationIndex, navigationLinks, rememberSelection } from "./clubhouseNavigation";

const index = navigationIndex(historicalLeagueData);
const url = (path: string) => new URL(path, "https://league.invalid");

it("resumes manager, season and week after switching views and visiting a box score", () => {
  const manager = rememberSelection(index, {}, url("/managers/manager-richard-li"));
  expect(navigationLinks(index, manager, "/managers/manager-richard-li").matchups)
    .toBe("/matchups?manager=manager-richard-li");
  const game = rememberSelection(index, manager, url("/seasons/2022/matchups/game"), "16");
  const links = navigationLinks(index, rememberSelection(index, game, url("/records")), "/records");
  expect(links.weekly).toBe("/matchups?season=2022&week=16");
  expect(links.comparison).toBe("/head-to-head?manager=manager-richard-li");
  expect(links.stats).toBe("/fun-stats?season=2022&manager=manager-richard-li");
  const allYears = rememberSelection(index, game, url("/fun-stats?manager=all&season=all"));
  expect(navigationLinks(index, allYears, "/fun-stats").managerStats)
    .toBe("/fun-stats?manager=manager-richard-li&season=all");
  expect(rememberSelection(index, game, url("/seasons/2015")).week).toBeUndefined();
});

it("validates saved values and respects an explicit all-weeks filter", () => {
  const invalid = rememberSelection(index, { manager: "//external", week: "30" }, url("/matchups?season=2030"));
  expect(navigationLinks(index, invalid, "/").weekly).toBe("/matchups");
  const all = rememberSelection(index, {}, url("/matchups?season=2021&week=all"));
  expect(navigationLinks(index, all, "/").weekly).toBe("/matchups?season=2021&week=all");
  const rivals = rememberSelection(index, {}, url("/head-to-head?manager=manager-tony-zheng&opponent=manager-tony-zheng"));
  expect(rivals.opponent).toBeUndefined();
});
