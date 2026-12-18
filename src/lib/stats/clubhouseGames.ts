import type { LeagueData, MatchupGameType } from "../domain/types";
import { matchupNumbers } from "../data/jerseyNumbers";
import { buildGameResults, isRecordEligibleGame } from "./leagueStats";
import { getSeasonProfile } from "./seasonProfile";
import { teamBanner, type NflTeamStart } from "./clubhouse";

export type Game = {
  id: string;
  year: number;
  week: number;
  kind: MatchupGameType;
  final: boolean;
  manager: string;
  opponent: string;
  points: number;
  against: number;
};

type Flip = {
  matchupId: string;
  pointsFor: number;
  pointsAgainst: number;
  opponentManagerId: string;
  revisedScore: number;
  swap: {
    starter: string;
    starterPoints: number;
    replacement: string;
    replacementPoints: number;
    slot: string;
  };
};

export function reverseGame(game: Game): Game {
  return { ...game, manager: game.opponent, opponent: game.manager, points: game.against, against: game.points };
}

export function difference(a: number, b: number) {
  return Math.round(a * 100 - b * 100) / 100;
}

export function result(game: Game) {
  return game.points > game.against ? "W" : game.points < game.against ? "L" : "T";
}

// Keep the archived scores authoritative. Skip stale or mismatched swap suggestions.
export function winningSwap(game: Game, flip: Flip) {
  if (game.id !== flip.matchupId || game.opponent !== flip.opponentManagerId ||
      game.points !== flip.pointsFor || game.against !== flip.pointsAgainst ||
      result(game) !== "L") return null;
  const { starter, starterPoints, replacement, replacementPoints, slot } = flip.swap;
  const gain = difference(replacementPoints, starterPoints);
  const revised = difference(game.points, -gain);
  if (revised !== flip.revisedScore || revised <= game.against) return null;
  const numbers = matchupNumbers[game.id];
  return { game, starter, starterPoints, replacement, replacementPoints, slot, gain, revised,
    starterNumber: numbers?.[starter], replacementNumber: numbers?.[replacement],
    loss: difference(game.against, game.points), win: difference(revised, game.against) };
}

// Build once from normalized seasons. Keep the browser data independent of the
// workbook, the raw weekly archives and the full bench leaderboards.
type Career = { flips: Flip[]; nflTeams?: NflTeamStart[] };

export function buildClubhouse(league: LeagueData, career: Record<string, Career>) {
  const results = buildGameResults(league);
  const games: Game[] = [];
  const seasons = league.seasons.map(({ year }) => {
    const profile = getSeasonProfile(league, year, results)!;
    for (const matchup of profile.matchups) {
      games.push({
        id: matchup.matchupId, year, week: matchup.weekNumber, kind: matchup.gameType,
        final: profile.championshipMatchup?.matchupId === matchup.matchupId,
        manager: matchup.first.managerId, opponent: matchup.second.managerId,
        points: matchup.first.points, against: matchup.second.points,
      });
    }
    return {
      year,
      standings: profile.finalStandings.map(({ managerId, teamName, finish, official }) => ({
        managerId, teamName, finish, shared: finish === 1 && profile.champions.length > 1,
        wins: official.wins, losses: official.losses, ties: official.ties,
        // Wrapped shows hundredths, while the standings average is rounded to tenths.
        points: official.pointsFor, average: official.games ? official.pointsFor / official.games : 0,
      })),
    };
  }).sort((a, b) => b.year - a.year);
  games.sort((a, b) => a.year - b.year || a.week - b.week || a.id.localeCompare(b.id));
  const byId = new Map(games.map(g => [g.id, g]));
  const managers = league.managers.map(({ id, displayName }) => {
    const swaps = (career[id]?.flips ?? []).flatMap(flip => {
      const g = byId.get(flip.matchupId);
      if (!g || (g.manager !== id && g.opponent !== id)) return [];
      return winningSwap(g.manager === id ? g : reverseGame(g), flip) ?? [];
    }).sort((a, b) => b.game.year - a.game.year || b.game.week - a.game.week);
    return { id, displayName, swaps, bannerTeam: teamBanner(career[id]?.nflTeams).bannerTeam };
  }).sort((a, b) => a.displayName.localeCompare(b.displayName));
  return { managers, seasons, games: games.filter(g => isRecordEligibleGame({ gameType: g.kind })) };
}

export type ClubhouseBook = ReturnType<typeof buildClubhouse>;

export function gamesFor(book: ClubhouseBook, id: string) {
  return book.games.flatMap(g => g.manager === id ? [g] : g.opponent === id ? [reverseGame(g)] : []);
}

export const scopes = ["Official", "Regular", "Playoffs", "Finals"] as const;
export function series(book: ClubhouseBook, manager: string, opponent: string, scope: typeof scopes[number]) {
  const games = gamesFor(book, manager).filter(g => g.opponent === opponent &&
    (scope === "Official" || (scope === "Regular" && g.kind === "regular") ||
      (scope === "Playoffs" && g.kind === "playoff") || (scope === "Finals" && g.final)));
  const wins = games.filter(g => result(g) === "W").length;
  const losses = games.filter(g => result(g) === "L").length;
  const points = games.reduce((sum, g) => sum + Math.round(g.points * 100) - Math.round(g.against * 100), 0) / 100;
  return { games, wins, losses, ties: games.length - wins - losses, points };
}

export function runs(games: Game[], target: "W" | "L") {
  const groups: Game[][] = [];
  let run: Game[] = [];
  for (const game of games) {
    if (result(game) !== target) {
      run = [];
      continue;
    }
    if (!run.length) groups.push(run);
    run.push(game);
  }
  return groups.sort((a, b) => b.length - a.length);
}

export function recaps(book: ClubhouseBook, manager: string) {
  const schedule = gamesFor(book, manager);
  return book.seasons.flatMap(season => {
    const standing = season.standings.find(s => s.managerId === manager);
    if (!standing) return [];
    const games = schedule.filter(g => g.year === season.year);
    if (!games.length) return [];
    const high = games.reduce((a, b) => a.points >= b.points ? a : b);
    const margin = (g: Game) => Math.abs(difference(g.points, g.against));
    const closest = games.reduce((a, b) => margin(a) <= margin(b) ? a : b);
    return [{ year: season.year, ...standing, games, high, closest }];
  });
}

export const categories = ["Biggest blowouts", "Lowest scores", "Losing streaks", "Closest losses"] as const;

export function hallOfShame(book: ClubhouseBook, category: typeof categories[number], year?: number) {
  const games = book.games.filter(g => !year || year === g.year);
  const rows: { game: Game; first?: Game; value: number }[] = [];
  if (category === "Losing streaks") {
    for (const manager of book.managers) {
      const schedule = gamesFor({ ...book, games }, manager.id);
      for (const run of runs(schedule, "L")) {
        rows.push({ game: run.at(-1)!, first: run[0], value: run.length });
      }
    }
  } else {
    for (const g of games) {
      if (category === "Lowest scores") {
        rows.push({ game: g, value: g.points }, { game: reverseGame(g), value: g.against });
      } else if (result(g) !== "T") {
        const loser = g.points < g.against ? g : reverseGame(g);
        rows.push({ game: loser, value: difference(loser.against, loser.points) });
      }
    }
  }
  const order = category === "Lowest scores" || category === "Closest losses" ? 1 : -1;
  rows.sort((a, b) => order * (a.value - b.value) ||
    a.game.year - b.game.year || a.game.week - b.game.week || a.game.id.localeCompare(b.game.id));
  return rows.slice(0, 5).map(row => ({
    ...row, rank: rows.findIndex(other => other.value === row.value) + 1,
  }));
}
