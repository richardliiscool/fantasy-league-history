import { describe, expect, it } from "vitest";
import { historicalLeagueData as league } from "../data/historicalLeagueData";
import career from "../data/careerFunStats.json";
import { achievements } from "./achievements";
import { buildClubhouse, categories, hallOfShame, recaps, result, series, winningSwap } from "./clubhouseGames";
import { boxScoreReturn } from "../navigation";
import { navigationIndex, navigationLinks, rememberSelection } from "../clubhouseNavigation";

const book = buildClubhouse(league, career.managers);
const richard = "manager-richard-li";
const josh = "manager-josh-charest";
const ld = "manager-ld-lu";

describe("Clubhouse features", () => {
  it("reconciles every personal season with the official schedule and points", () => {
    expect(book.games).toHaveLength(1030);
    expect(book.games.every(g => g.kind !== "consolation")).toBe(true);
    expect(book.managers).toHaveLength(17);
    const summaries = book.managers.flatMap(m => recaps(book, m.id));
    expect(summaries).toHaveLength(132);
    for (const s of summaries) {
      expect(s.games).toHaveLength(s.wins + s.losses + s.ties);
      expect(s.games.filter(g => result(g) === "W")).toHaveLength(s.wins);
      expect(s.games.filter(g => result(g) === "T")).toHaveLength(s.ties);
      expect(s.games.reduce((total, g) => total + g.points, 0)).toBeCloseTo(s.points, 2);
      expect(s.average).toBeCloseTo(s.points / s.games.length, 2);
      expect(s.high.points).toBe(Math.max(...s.games.map(g => g.points)));
      expect(Math.abs(s.closest.points - s.closest.against)).toBeCloseTo(
        Math.min(...s.games.map(g => Math.abs(g.points - g.against))), 2);
    }
  });

  it("orients scores to the chosen manager and respects rivalry filters and the shared final", () => {
    expect(series(book, richard, josh, "Official")).toMatchObject({ wins: 13, losses: 3, points: 295.66 });
    expect(series(book, josh, richard, "Official")).toMatchObject({ wins: 3, losses: 13, points: -295.66 });
    expect(series(book, josh, richard, "Finals")).toMatchObject({ wins: 1, losses: 1 });
    expect(series(book, ld, josh, "Finals")).toMatchObject({ wins: 0, losses: 0, ties: 1 });
    for (const id of [ld, josh]) {
      expect(recaps(book, id).find(s => s.year === 2022)).toMatchObject({ finish: 1, shared: true, ties: 1 });
      expect(achievements(book, id)[7].earned).toBe(true);
    }
  });

  it("retains every winning one-player swap without modifying any game", () => {
    const swaps = book.managers.flatMap(m => m.swaps);
    expect(swaps).toHaveLength(206);
    for (const s of swaps) {
      expect(s.game.points).toBeLessThan(s.game.against);
      expect(s.revised).toBeGreaterThan(s.game.against);
      expect(s.revised).toBeCloseTo(s.game.points - s.starterPoints + s.replacementPoints, 2);
    }
    const game = swaps.find(s => s.game.manager === richard && s.game.year === 2022 && s.game.week === 16)!;
    expect(game).toMatchObject({ replacement: "Cam Akers", gain: 28.1, revised: 94.86, win: 10.76,
      game: { kind: "consolation", points: 66.76, against: 84.1 } });
    const flip = career.managers[richard].flips.find(f => f.matchupId === game.game.id)!;
    expect(winningSwap(game.game, { ...flip, pointsFor: 0 })).toBeNull();
    expect(winningSwap(game.game, { ...flip, revisedScore: 95 })).toBeNull();
    expect(winningSwap(game.game, { ...flip, opponentManagerId: josh })).toBeNull();
    expect(game.game.points).toBe(66.76);
  });

  it("uses the NFL team leader across Clubhouse and the game-week numbers in swaps", () => {
    expect(book.managers.find(m => m.id === josh)?.bannerTeam).toBe("NE");
    const swaps = book.managers.flatMap(m => m.swaps);
    for (const swap of swaps) {
      for (const number of [swap.starterNumber, swap.replacementNumber]) {
        if (swap.slot === "DEF") expect(number).toBeUndefined();
        else expect(Number.isInteger(number) && number >= 0 && number <= 99).toBe(true);
      }
    }
    const game = (id: string) => swaps.find(s => s.game.id === id)!;
    expect(game("matchup-2019-w05-01")).toMatchObject({ starter: "Emmanuel Sanders", starterNumber: 10 });
    expect(game("matchup-2019-w08-04")).toMatchObject({ replacement: "Emmanuel Sanders", replacementNumber: 17 });
    expect(game("matchup-2023-w09-01")).toMatchObject({ starter: "D'Andre Swift", starterNumber: 0 });
    expect(game("matchup-2022-w16-03")).toMatchObject({ starterNumber: 26, replacementNumber: 3 });
  });

  it("awards the eight career badges from wins, finishes, margins and streaks", () => {
    const badges = achievements(book, richard);
    expect(badges[0]).toMatchObject({ progress: "110 wins", earned: true });
    expect(badges.map(b => b.earned)).toEqual([true, false, true, true, true, true, true, true]);
    expect(achievements(book, ld)[1]).toMatchObject({ earned: true, progress: "2021 & 2022" });
    expect(achievements(book, "manager-brian-allen")[0].earned).toBe(false);
  });

  it("ranks actual defeats, excludes ties and limits streaks to the selected season", () => {
    expect(hallOfShame(book, "Biggest blowouts")[0]).toMatchObject({
      rank: 1, value: 107.66, game: { manager: "manager-tony-zheng", year: 2017, week: 8 },
    });
    expect(hallOfShame(book, "Closest losses")[0].value).toBeGreaterThan(0);
    for (const category of categories) {
      for (const season of book.seasons) {
        const rows = hallOfShame(book, category, season.year);
        expect(rows).toHaveLength(5);
        for (const row of rows) {
          expect(row.game.year).toBe(season.year);
          if (row.first) expect(row.first.year).toBe(season.year);
        }
      }
    }
  });

  it("restores a selected Clubhouse view after a box score and remembers the pairing", () => {
    const path = "/clubhouse?view=rivalries&manager=" + richard + "&opponent=" + josh + "&scope=Finals&season=2025";
    expect(boxScoreReturn(path, 2025)).toEqual({ href: path, label: "Clubhouse" });
    const index = navigationIndex(league);
    const selection = rememberSelection(index, {}, new URL(path, "https://league.invalid"));
    const links = navigationLinks(index, selection, "/clubhouse");
    expect(links.comparison).toBe("/head-to-head?manager=" + richard + "&opponent=" + josh);
    expect(links.clubhouse).toBe("/clubhouse?manager=" + richard + "&opponent=" + josh + "&season=2025");
  });
});
