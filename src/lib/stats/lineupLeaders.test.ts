import { describe, expect, it } from "vitest";
import type { SeasonLineups } from "../data/seasonLineups";
import { getMostStarted, getMostTraveled, getNflTeamStarts } from "./lineupLeaders";

const starter = { playerId: "p", slot: "FLEX", slotIndex: 0, points: 0 };
const bench = { playerId: "p", points: null };
const archive: SeasonLineups = {
  players: { p: { name: "Player", listedPosition: "WR" } },
  matchups: {
    late: { week: 5, teams: { a: { starters: [starter], nonStarters: [] } } },
    early: { week: 1, teams: { a: { starters: [], nonStarters: [bench] } } },
    middle: { week: 3, teams: { b: { starters: [], nonStarters: [bench] } } },
    repeat: { week: 5, teams: { a: { starters: [starter], nonStarters: [] } } },
  },
};

describe("lineup leaders", () => {
  it("uses the NFL team from the start week and leaves missing teams out", () => {
    const teamNames = { MIN: "Minnesota Vikings", JAX: "Jacksonville Jaguars" };
    const withTrade: SeasonLineups = {
      ...archive,
      matchups: {
        ...archive.matchups,
        beforeTrade: { week: 2, teams: { a: { starters: [starter], nonStarters: [] } } },
        missingTeam: { week: 4, teams: { a: { starters: [starter], nonStarters: [] } } },
      },
    };
    expect(getNflTeamStarts(withTrade, {
      teamNames,
      players: { p: { 1: { team: "MIN" }, 2: { team: "MIN" }, 4: null, 5: { team: "JAX" } } },
    }, "a")).toEqual([
      { team: "JAX", name: "Jacksonville Jaguars", starts: 1 },
      { team: "MIN", name: "Minnesota Vikings", starts: 1 },
    ]);
  });

  it("counts a zero-point start and deduplicates repeat observations in the same week", () => {
    expect(getMostStarted(archive, "a")).toMatchObject([
      { playerId: "p", starts: 1, weeksRostered: 2 },
    ]);
    expect(getMostStarted(archive, "b")).toEqual([]);
  });

  it("counts a return to a prior team as another change across weekly observations", () => {
    expect(getMostTraveled(archive)).toMatchObject([
      { playerId: "p", changes: 2, distinctTeams: 2, teamRuns: ["a", "b", "a"] },
    ]);
  });
});

describe("Most Traveled position eligibility", () => {
  it.each(["K", "DEF"])("excludes a %s even when they changed teams twice", position => {
    const lineups = { ...archive, players: { p: { name: "Player", listedPosition: position } } };
    expect(getMostTraveled(lineups)).toEqual([]);
    expect(getMostStarted(lineups, "a")[0].starts).toBe(1);
  });
});
