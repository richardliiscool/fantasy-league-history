import { expect, it } from "vitest";
import { historicalLeagueData } from "../data/historicalLeagueData";
import { getChampionships } from "./championships";

it("lists one final per completed season, including the shared 2022 title", () => {
  const games = getChampionships(historicalLeagueData);
  expect(games).toHaveLength(11);
  expect(games[0].winner?.managerName).toBe("Josh Charest");
  expect(games.map(g => g.seasonYear)).toEqual([...historicalLeagueData.seasons].reverse().filter(s => !s.playoffs).map(s => s.year));
  expect(games.find(g => g.seasonYear === 2022)).toMatchObject({
    first: { points: 103.66 }, second: { points: 103.66 }, winner: null,
  });
});
