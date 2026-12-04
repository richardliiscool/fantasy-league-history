import data from "../data/careerFunStats.json";
import { historicalLeagueData } from "../data/historicalLeagueData";

export function getOpponentBenchSwaps(winnerId: string, year?: number) {
  const names = new Map(historicalLeagueData.managers.map(manager => [manager.id, manager.displayName]));
  return Object.entries(data.managers).flatMap(([loserId, record]) =>
    record.flips.filter(game => game.opponentManagerId === winnerId && (year === undefined || game.seasonYear === year))
      .map(game => ({...game, opponentManagerName: names.get(loserId) ?? loserId}))
  ).sort((a,b) => b.seasonYear - a.seasonYear || a.swap.week - b.swap.week || a.matchupId.localeCompare(b.matchupId));
}
