import type { GameScope } from "./stats/gameFilters";

export type Query = Record<string, string | string[] | undefined>;

export const featureViews = [
  ["rivalries", "Rivalries"], ["bench", "Bench regrets"], ["badges", "Badges"],
  ["wrapped", "Season Wrapped"], ["shame", "Hall of Shame"],
] as const;

export function comparisonUrl(manager: string, opponent?: string, scope?: GameScope) {
  const params = new URLSearchParams({ manager });
  if (opponent) params.set("opponent", opponent);
  if (scope) params.set("scope", scope);
  return "/head-to-head?" + params;
}

export function boxScoreUrl(year: number, id: string, from?: string) {
  const path = `/seasons/${year}/matchups/${id}`;
  return from ? path + "?" + new URLSearchParams({ from }) : path;
}

// The return destination comes from the address bar. Only accept league views.
export function boxScoreReturn(from: Query["from"], year: number) {
  const fallback = { href: `/seasons/${year}#matchups`, label: `${year} matchups` };
  if (typeof from !== "string") return fallback;
  const [path] = from.split(/[?#]/);
  const pages = new Map([
    ["/", "home"], ["/matchups", from.includes("view=championships") ? "championships" : "matchups"],
    ["/head-to-head", "head-to-head"], ["/fun-stats", "Fun Stats"],
    ["/records", "records"], ["/audit", "audit"], ["/clubhouse", "Clubhouse"],
  ]);
  if (/^\/managers\/manager-[a-z0-9-]+$/.test(path)) return { href: from, label: "manager profile" };
  pages.set(`/seasons/${year}`, `${year} season`);
  const label = pages.get(path);
  if (!label) return fallback;
  const params = new URLSearchParams(from.split("#")[0].split("?")[1] ?? "");
  const week = Number(params.get("week"));
  if (week >= 1 && week <= 18 && Number.isInteger(week)) {
    return { href: from, label: `${year} · Week ${week}` };
  }
  return { href: from, label };
}

export function option<T extends string>(value: Query[string], options: readonly T[], fallback: T): T {
  return options.find(item => item === value) ?? fallback;
}

export function batchSize(value: Query[string], step: number, max: number) {
  const size = Number(value);
  return Number.isInteger(size) && size >= step && size <= max + step ? size : step;
}
