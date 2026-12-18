import type { LeagueData } from "../domain/types";
import { buildGameResults } from "./leagueStats";
import { getSeasonProfile } from "./seasonProfile";

export function getChampionships(league: LeagueData) {
  const results = buildGameResults(league);
  return [...league.seasons].sort((a, b) => b.year - a.year).flatMap(({ year }) =>
    getSeasonProfile(league, year, results)?.championshipMatchup ?? []
  );
}
