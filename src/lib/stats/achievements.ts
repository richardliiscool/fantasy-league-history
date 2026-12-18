import { gamesFor, result, runs, difference, type ClubhouseBook, type Game } from "./clubhouseGames";

export const badges = [
  ["Century club", "Win 100 official games."],
  ["Back-to-back", "Win championships in consecutive seasons. Shared titles count."],
  ["Giant killer", "Beat an eventual champion in that year’s regular season."],
  ["Comeback king", "Follow two straight losses with three wins in the same season."],
  ["Photo finish", "Win by less than a point."],
  ["On fire", "Win six official games in a row, even across seasons."],
  ["Bridesmaid", "Finish second at least twice."],
  ["Two rings", "Win two league championships. Shared titles count."],
] as const;

export type Achievement = {
  earned: boolean;
  progress: string;
  evidence?: Game;
  detail?: string;
};

export function achievements(book: ClubhouseBook, manager: string): Achievement[] {
  const games = gamesFor(book, manager);
  const wins = games.filter(g => result(g) === "W");
  const yearsAt = (finish: number) => book.seasons.filter(s =>
    s.standings.some(t => t.managerId === manager && t.finish === finish)).map(s => s.year).reverse();
  const titles = yearsAt(1);
  const silver = yearsAt(2);
  const consecutive = titles.find(year => titles.includes(year - 1));
  const giants = wins.filter(g => g.kind === "regular" && book.seasons.some(s =>
    s.year === g.year && s.standings.some(t => t.managerId === g.opponent && t.finish === 1)));
  const rallies = games.filter((g, i) => i >= 4 && games[i - 4].year === g.year &&
    games.slice(i - 4, i + 1).map(result).join("") === "LLWWW");
  const closest = wins.slice().sort((a, b) => difference(a.points, a.against) - difference(b.points, b.against))[0];
  const edge = closest && difference(closest.points, closest.against);
  const streak = runs(games, "W")[0] ?? [];
  const titleYears = titles.length ? "Titles · " + titles.join(", ") : "No titles yet";
  const date = (g: Game) => g.year + " W" + g.week;
  return [
    { earned: wins.length >= 100, progress: wins.length + " wins", evidence: wins[99],
      detail: wins.length >= 100 ? "Win #100" : (100 - wins.length) + (wins.length === 99 ? " more win needed" : " more wins needed") },
    { earned: !!consecutive, progress: consecutive ? (consecutive - 1) + " & " + consecutive : "Locked", detail: titleYears },
    { earned: giants.length > 0, progress: giants.length + (giants.length === 1 ? " win" : " wins"), evidence: giants.at(-1) },
    { earned: rallies.length > 0, progress: rallies.length + (rallies.length === 1 ? " run" : " runs"),
      detail: rallies.length ? "L L W W W" : undefined, evidence: rallies.at(-1) },
    { earned: !!closest && edge < 1, progress: closest ? edge.toFixed(2) + " pts" : "No wins", evidence: closest, detail: closest ? "Closest win" : undefined },
    { earned: streak.length >= 6, progress: streak.length + " straight",
      detail: streak.length ? date(streak[0]) + " to " + date(streak.at(-1)!) : "No wins yet", evidence: streak.at(-1) },
    { earned: silver.length >= 2, progress: silver.length + (silver.length === 1 ? " silver" : " silvers"), detail: silver.length ? "Second place · " + silver.join(", ") : "No silver trophies yet" },
    { earned: titles.length >= 2, progress: titles.length + " titles", detail: titleYears },
  ];
}
