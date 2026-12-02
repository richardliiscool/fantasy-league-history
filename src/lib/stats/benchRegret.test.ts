import { describe, expect, it } from "vitest";
import type { SeasonLineups } from "../data/seasonLineups";
import { getBenchSwapWins, getBiggestBenchRegrets } from "./benchRegret";

const archive: SeasonLineups = {
  players: {
    qb: { name: "Quarterback", listedPosition: "QB" },
    "bench-qb": { name: "Bench QB", listedPosition: "QB" },
    wr: { name: "Receiver", listedPosition: "WR" },
    rb: { name: "Running back", listedPosition: "RB" },
    low: { name: "Actual starter", listedPosition: "TE" },
  },
  matchups: {
    game: {
      week: 1,
      teams: {
        team: {
          starters: [
            { playerId: "low", slot: "FLEX", slotIndex: 0, points: 0 },
            { playerId: "wr", slot: "WR", slotIndex: 1, points: -2 },
            { playerId: "qb", slot: "QB", slotIndex: 2, points: null },
            { playerId: null, slot: "RB", slotIndex: 3, points: null },
          ],
          nonStarters: [
            { playerId: "bench-qb", points: 35 },
            { playerId: "rb", points: 20.15 },
          ],
        },
      },
    },
  },
};
describe("bench regret", () => {
  it("counts only 2025 losses flipped to outright wins by the best single swap", () => {
    const swap = { ...getBiggestBenchRegrets(archive, "team")[0], gain: 0.2 };
    const loss = {
      seasonYear: 2025,
      outcome: "loss" as const,
      opponentManagerName: "Opponent",
      pointsFor: 100.1,
      pointsAgainst: 100.29,
    };
    expect(getBenchSwapWins(
      [swap, { ...swap, matchupId: "tie" }, { ...swap, matchupId: "prior" }, { ...swap, matchupId: "win" }],
      [
        { ...loss, matchupId: "game" },
        { ...loss, matchupId: "tie", pointsAgainst: 100.3 },
        { ...loss, matchupId: "prior", seasonYear: 2024 },
        { ...loss, matchupId: "win", outcome: "win", pointsAgainst: 99 },
        { ...loss, matchupId: "missing" },
      ],
    )).toMatchObject([{ matchupId: "game", revisedScore: 100.3 }]);
  });

  it("finds one upgrade using the actual slot, skips empty and unknown scores, and preserves zero", () => {
    expect(getBiggestBenchRegrets(archive, "team")).toEqual([{
      matchupId: "game",
      week: 1,
      slot: "FLEX",
      replacement: "Running back",
      replacementPoints: 20.15,
      starter: "Actual starter",
      starterPoints: 0,
      gain: 20.15,
    }]);
  });

  it("recognizes an additional position when the player started there in 2025", () => {
    const withDualEligibility: SeasonLineups = {
      ...archive,
      matchups: {
        ...archive.matchups,
        second: {
          week: 2,
          teams: {
            other: {
              starters: [{ playerId: "rb", slot: "WR", slotIndex: 0, points: 15 }],
              nonStarters: [],
            },
          },
        },
      },
    };
    expect(getBiggestBenchRegrets(withDualEligibility, "team")).toMatchObject([
      { slot: "WR", gain: 22.15 },
    ]);
  });
});
