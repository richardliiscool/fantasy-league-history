import { describe, expect, it } from "vitest";
import { historicalLeagueData as league } from "../data/historicalLeagueData";
import stats from "../data/careerFunStats.json";
import { clubhouse, playerBanner, trophyRoom } from "./clubhouse";
import { teamColors } from "../../components/clubhouse/teamColors";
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
    expect(result.signatureTeam).toBe("LAC");
    expect(teamColors(result.signatureTeam).slice(0, 2)).toEqual(["#0080c6", "#ffc20e"]);
    expect(result.teams).toMatchObject([{ team: "LAC", starts: 135 }]);
    expect(clubhouse(richard)).toMatchObject({ players: [], teams: [] });
    const billy = getManagerProfile(league, "manager-billy-kim")!;
    const tied = clubhouse(billy, stats.managers["manager-billy-kim"]);
    expect(tied.players.map(p => p.name)).toEqual(["Broncos", "Christian McCaffrey"]);
    expect(tied.player.name).toBe("Christian McCaffrey");
    expect(tied.signatureTeam).toBe("SF");
    expect(tied.teams[0].team).toBe("PHI");
  });

  it("uses the featured player for all managers, keeping player and NFL team leaders separate", () => {
    for (const { players } of Object.values(stats.managers)) {
      const banner = playerBanner(players);
      expect(banner.signatureTeam, banner.player.name).toBeTruthy();
      expect(teamColors(banner.signatureTeam)).not.toEqual(teamColors());
    }
    const joana = playerBanner(stats.managers["manager-joana-karanxha"].players);
    expect(joana.players.map(p => p.name)).toEqual(["Golden Tate", "Travis Kelce"]);
    expect(joana.signatureTeam).toBe("DET");
    expect(playerBanner(stats.managers["manager-josh-charest"].players).signatureTeam).toBe("CIN");
  });

  it("follows player IDs when the leader changes and falls back safely without a signature team", () => {
    const allen = { id: "WR:keenanallen", name: "K. Allen", starts: 3, position: "WR" };
    const tate = { id: "WR:goldentate", name: "Golden Tate", starts: 2, position: "WR" };
    expect(playerBanner([tate, allen]).signatureTeam).toBe("LAC");
    expect(playerBanner([{ ...tate, starts: 4 }, allen]).signatureTeam).toBe("DET");
    expect(playerBanner([{ ...tate, id: "def:BUF", position: "DEF" }]).signatureTeam).toBe("BUF");
    expect(playerBanner([{ ...allen, id: "WR:other" }]).signatureTeam).toBeUndefined();
    expect(playerBanner().signatureTeam).toBeUndefined();
  });
});
