import type { SeasonLineups } from "../data/seasonLineups";
import type { ManagerGameSummary } from "./managerProfile";

const flexPositions = new Set(["RB", "WR", "TE"]);

type BenchUpgrade = {
  matchupId: string;
  week: number;
  slot: string;
  replacement: string;
  replacementPoints: number;
  starter: string;
  starterPoints: number;
  gain: number;
};

export function getBiggestBenchRegrets(
  archive: SeasonLineups,
  teamId: string,
): BenchUpgrade[] {
  // A player observed starting in a dedicated slot had eligibility there.
  const observedPositions = new Map<string, Set<string>>();
  for (const { teams } of Object.values(archive.matchups)) {
    for (const lineup of Object.values(teams)) {
      for (const { playerId, slot } of lineup.starters) {
        if (!playerId || !slot || slot === "FLEX") continue;
        const positions = observedPositions.get(playerId) ?? new Set<string>();
        positions.add(slot);
        observedPositions.set(playerId, positions);
      }
    }
  }

  const upgrades: BenchUpgrade[] = [];
  for (const [matchupId, { week, teams }] of Object.entries(archive.matchups)) {
    const lineup = teams[teamId];
    if (!lineup) continue;

    let best: BenchUpgrade | undefined;
    for (const candidate of lineup.nonStarters) {
      if (candidate.slot === "IR" || candidate.points === null || candidate.points <= 0) continue;

      const player = archive.players[candidate.playerId];
      const positions = Array.from(observedPositions.get(candidate.playerId) ?? []);
      if (player?.listedPosition) positions.push(player.listedPosition);

      for (const starter of lineup.starters) {
        if (!starter.playerId || !starter.slot || starter.points === null) continue;
        const eligible = starter.slot === "FLEX"
          ? positions.some((position) => flexPositions.has(position))
          : positions.includes(starter.slot);
        if (!eligible) continue;

        const gain = Number((candidate.points - starter.points).toFixed(2));
        if (gain <= (best?.gain ?? 0)) continue;
        best = {
          matchupId,
          week,
          slot: starter.slot,
          replacement: player?.name ?? candidate.playerId,
          replacementPoints: candidate.points,
          starter: archive.players[starter.playerId]?.name ?? starter.playerId,
          starterPoints: starter.points,
          gain,
        };
      }
    }
    if (best) upgrades.push(best);
  }

  return upgrades.sort((a, b) => b.gain - a.gain || a.week - b.week);
}

type BenchSwapGame = Pick<
  ManagerGameSummary,
  "matchupId" | "seasonYear" | "opponentManagerName" |
  "pointsFor" | "pointsAgainst" | "outcome"
>;

export function getBenchSwapWins(
  upgrades: readonly BenchUpgrade[],
  games: readonly BenchSwapGame[],
  seasonYear = 2025,
) {
  const upgradesByMatchup = new Map(upgrades.map((upgrade) => [upgrade.matchupId, upgrade]));

  return games.flatMap((game) => {
    if (game.seasonYear !== seasonYear || game.outcome !== "loss") return [];

    const swap = upgradesByMatchup.get(game.matchupId);
    if (!swap) return [];

    const revisedScore = Number((game.pointsFor + swap.gain).toFixed(2));
    return revisedScore > game.pointsAgainst ? [{ ...game, swap, revisedScore }] : [];
  }).sort((a, b) => a.swap.week - b.swap.week || a.matchupId.localeCompare(b.matchupId));
}
