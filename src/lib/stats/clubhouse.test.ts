import { describe, expect, it } from "vitest";
import { historicalLeagueData as league } from "../data/historicalLeagueData";
import stats from "../data/careerFunStats.json";
import { clubhouse, trophyRoom } from "./clubhouse";
import { getManagerProfile } from "./managerProfile";
import { getSeasonProfile } from "./seasonProfile";

describe("Clubhouse", () => {
  const years = league.seasons.map(s => getSeasonProfile(league, s.year)!);

  it("matches all 132 team finishes and manager trophy totals to the season archive", () => {
    expect(years.flatMap(y => y.finalStandings)).toHaveLength(132);
    for (const { id } of league.managers) {
      const profile = getManagerProfile(league, id)!;
      const { timeline, trophies } = clubhouse(profile);
      const standings = years.flatMap(season => season.finalStandings
        .filter(row => row.managerId === id)
        .map(row => ({ year: season.seasonYear, finish: row.finish })));
      expect(timeline.map(({year, finish}) => ({ year, finish }))).toEqual(standings.sort((a, b) => a.year - b.year));
      const tally = profile.trophyTally;
      expect(trophies.map(t => t.years.length)).toEqual([
        tally.gold, tally.silver, tally.bronze, standings.filter(row => row.finish === 12).length,
      ]);
    }
  });

  it("gives both 2022 winners gold and skips silver", () => {
    const season = years.find(s => s.seasonYear === 2022)!;
    expect(trophyRoom(season.finalStandings).map(row => [row.managerName, row.award, row.title])).toEqual([
      ["LD Lu", "Gold", "Co-champion"], ["Josh Charest", "Gold", "Co-champion"],
      ["Tony Zheng", "Bronze", "3rd place"], ["Nick Bello", "Last", "Last place"],
    ]);
  });

  it("uses recorded starts, keeps tied leaders and handles missing archives", () => {
    const richard = getManagerProfile(league, "manager-richard-li")!;
    const result = clubhouse(richard, stats.managers["manager-richard-li"]);
    expect(result.players).toMatchObject([{ name: "Keenan Allen", starts: 37 }]);
    expect(result.teams).toMatchObject([{ team: "LAC", starts: 135 }]);
    expect(clubhouse(richard)).toMatchObject({ players: [], teams: [] });
    const billy = getManagerProfile(league, "manager-billy-kim")!;
    const tied = clubhouse(billy, stats.managers["manager-billy-kim"]);
    expect(tied.players.map(p => p.name)).toEqual(["Broncos", "Christian McCaffrey"]);
  });
});
