import type { LeagueData } from "./domain/types";
import { comparisonUrl } from "./navigation";

export function navigationIndex(league: LeagueData) {
  const managers = [...league.managers].sort((a, b) => a.displayName.localeCompare(b.displayName));
  const seasons = league.seasons.map(({ year, id, playoffs }) => ({
    bracket: !!playoffs,
    year: String(year),
    weeks: league.weeks.filter(w => w.seasonId === id).map(w => String(w.number)),
    managers: league.teams.filter(t => t.seasonId === id).map(t => t.managerId),
  })).sort((a, b) => Number(b.year) - Number(a.year));
  return { managers, seasons };
}

export type NavigationIndex = ReturnType<typeof navigationIndex>;
export type Selection = { manager?: string; season?: string; week?: string; opponent?: string; statsSeason?: string };

export function rememberSelection(index: NavigationIndex, previous: Selection, url: URL, boxWeek?: string): Selection {
  const [, section, slug] = url.pathname.split("/");
  const query = url.searchParams;
  const validManager = (value: unknown) => index.managers.find(m => m.id === value)?.id;
  const manager = validManager(section === "managers" ? slug : query.get("manager")) ?? validManager(previous.manager);
  const rival = validManager(section === "head-to-head" || section === "clubhouse" ? query.get("opponent") : null) ?? validManager(previous.opponent);
  const year = section === "seasons" ? slug : query.get("season") ?? query.get("year");
  const season = index.seasons.find(s => s.year === year) ?? index.seasons.find(s => s.year === previous.season);
  const week = boxWeek ?? query.get("week");
  const isWeeklyView = section === "matchups" && !query.has("manager") && !query.has("view");
  const savedWeek = season?.year === previous.season ? previous.week : undefined;
  const selectedWeek = week === "all" && isWeeklyView ? "all"
    : season?.weeks.find(w => w === week) ?? savedWeek;
  return {
    manager, opponent: rival !== manager ? rival : undefined, season: season?.year,
    statsSeason: section === "fun-stats" ? index.seasons.find(s => s.year === year)?.year ?? "all" : undefined,
    week: selectedWeek === "all" || (selectedWeek && season?.weeks.includes(selectedWeek)) ? selectedWeek : undefined,
  };
}

export function navigationLinks(index: NavigationIndex, selection: Selection, path: string) {
  const { manager, season, week, opponent } = selection;
  const selectedSeason = index.seasons.find(s => s.year === season);
  const managerGames = manager ? "/matchups?manager=" + manager : "/matchups?view=manager";
  const weekly = season ? "/matchups?season=" + season + (week ? "&week=" + week : "") : "/matchups";
  const inProfile = path.startsWith("/managers/");
  const funYear = inProfile || (manager && !selectedSeason?.managers.includes(manager)) ? "all" : season ?? "all";
  const statsYear = selection.statsSeason ?? "all";
  const filters = new URLSearchParams();
  if (manager) filters.set("manager", manager);
  if (opponent) filters.set("opponent", opponent);
  if (season) filters.set("season", season);
  const canResume = manager && (statsYear === "all" || index.seasons.some(s => s.year === statsYear && s.managers.includes(manager)));
  return {
    weekly, managerGames,
    clubhouse: filters.size ? "/clubhouse?" + filters : "/clubhouse",
    matchups: inProfile ? managerGames : weekly,
    comparison: manager ? comparisonUrl(manager, opponent) : "/head-to-head",
    stats: manager || season ? "/fun-stats?season=" + funYear + "&manager=" + (manager ?? "all") : "/fun-stats",
    managerStats: canResume ? "/fun-stats?manager=" + manager + "&season=" + statsYear : undefined,
    profile: manager ? "/managers/" + manager : undefined,
    standings: season ? "/seasons/" + season : undefined,
  };
}
