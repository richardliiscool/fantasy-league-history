"use client";

import { useSyncExternalStore } from "react";
import { BoxScoreOrigin } from "../BoxScoreLink";
import { FeatureIcon, FeatureSymbols } from "./Artwork";
import { Rivalries, BenchRegrets } from "./Matchups";
import { Badges, Wrapped, HallOfShame } from "./Highlights";
import { featureViews } from "@/lib/navigation";
import type { ClubhouseBook } from "@/lib/stats/clubhouseGames";

const screens = { rivalries: Rivalries, bench: BenchRegrets, badges: Badges, wrapped: Wrapped, shame: HallOfShame };

function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("vault:filters", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("vault:filters", refresh);
  };
}

export function ClubhouseDashboard({ book, initial }: { book: ClubhouseBook; initial: string }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search.slice(1), () => initial);
  const query = new URLSearchParams(search);
  const view = featureViews.find(([key]) => key === query.get("view"))?.[0] ?? "rivalries";
  const resolve = (id: string | null) => book.managers.find(m => m.id === id);
  const manager = resolve(query.get("manager")) ?? resolve("manager-richard-li") ?? book.managers[0];
  const rivals = book.managers.filter(m => m.id !== manager.id);
  const opponent = rivals.find(m => m.id === query.get("opponent")) ??
    rivals.find(m => m.id === "manager-josh-charest") ?? rivals.find(m => m.id === "manager-richard-li") ?? rivals[0];
  const current = new URLSearchParams({ view, manager: manager.id, opponent: opponent.id });
  for (const key of ["season", "scope", "game", "badge", "category", "period", "rank", "highlight", "swap", "simulate"]) {
    const value = query.get(key);
    if (value && value.length <= 120) current.set(key, value);
  }

  // Keep selections shareable, including the exact game to restore after a box score.
  function update(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams(current);
    if (changes.manager && changes.manager !== manager.id) {
      for (const key of ["game", "swap", "simulate", "highlight"]) next.delete(key);
      if (changes.manager === opponent.id) next.set("opponent", manager.id);
    }
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const url = "/clubhouse?" + next;
    if (changes.view && changes.view !== view) {
      window.history.pushState(null, "", url);
      window.scrollTo(0, 0);
    } else window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event("vault:filters"));
  }

  const Screen = screens[view];
  return (
    <div className="feature-shell">
      <FeatureSymbols />
      <div className="fv">
        <header>
          <nav aria-label="Clubhouse features">
            {featureViews.map(([key, label], index) => (
              <button type="button" key={key} aria-current={key === view ? "page" : undefined}
                onClick={() => update({ view: key })}>
                <FeatureIcon index={index} /><span>{label}</span>
              </button>
            ))}
          </nav>
        </header>
        <BoxScoreOrigin href={"/clubhouse?" + current}>
          <Screen book={book} manager={manager} opponent={opponent} query={current} update={update} />
        </BoxScoreOrigin>
      </div>
    </div>
  );
}
