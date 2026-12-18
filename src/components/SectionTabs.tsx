"use client";

import { useLeagueLinks } from "./NavigationContext";
import Link from "next/link";
import { useSyncExternalStore } from "react";

function listen(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export function SectionTabs({ label, items, active }: {
  label: string;
  items: [string, string, ("standings" | "managerStats")?][];
  active?: string;
}) {
  const links = useLeagueLinks();
  const hash = useSyncExternalStore(listen, () => window.location.hash, () => "");
  const contextual: Record<string, string> = {
    "/matchups?view=manager": links.managerGames,
    "/matchups": links.weekly,
    "/head-to-head": links.comparison,
    "/fun-stats": links.stats,
    "/clubhouse": links.clubhouse,
  };
  const current = items.find(([, href]) => href === hash)?.[0] ?? active;
  return (
    <nav aria-label={label} className="section-tabs">
      {items.map(([title, href, resume]) => {
        const destination = resume ? links[resume] ?? href : contextual[href] ?? href;
        const selected = current === title;
        return href.startsWith("#") ? (
          <a key={title} href={href} aria-current={selected ? "location" : undefined}>{title}</a>
        ) : (
          <Link key={title} href={destination} aria-current={selected ? "page" : undefined}>{title}</Link>
        );
      })}
    </nav>
  );
}
