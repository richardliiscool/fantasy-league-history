"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavigationIndex } from "@/lib/clubhouseNavigation";
import { featureViews } from "@/lib/navigation";
import { JumpButton } from "./JumpButton";
import { useLeagueLinks } from "./NavigationContext";

const mobileIcons: Record<string, string> = {
  Managers: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M22 21v-2q0-3-4-4M16 3q6 4 0 8",
  Seasons: "M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7M8 15H10M14 15H16",
  Matchups: "M2 5H22V19H2ZM12 5V19M6 5V9M18 5V9M6 15V19M18 15V19",
  "Head-to-Head": "M3 3L7 4L19 16L16 19L4 7ZM14 21L21 14M18 18L22 22M14 8L18 4L21 3L20 7L16 11M3 14L10 21M2 22L10 14",
  "Fun Stats": "M10 3L12 10L19 12L12 14L10 21L8 14L1 12L8 10ZM19 2V8M16 5H22M19 17V21M17 19H21",
};

type Destination = { name: string; href: string; hints?: string };

export function AppNavigation({ index }: { index: NavigationIndex }) {
  const path = usePathname();
  const links = useLeagueLinks();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const current = path === "/audit" ? "/data-sources" : path.includes("/matchups/") ? "/matchups" : path;
  const pages = [
    { name: "Home", href: "/" }, { name: "Managers", href: "/managers" },
    { name: "Seasons", href: "/seasons" }, { name: "Matchups", href: links.matchups },
    { name: "Head-to-Head", href: links.comparison }, { name: "Records", href: "/records" },
    { name: "Clubhouse", href: links.clubhouse },
    { name: "Fun Stats", href: links.stats }, { name: "Data", href: "/data-sources" },
  ];
  function active(href: string) {
    const base = href.split("?")[0];
    return current === base || current.startsWith(base + "/") ? "page" : undefined;
  }
  return (
    <>
      <nav aria-label="League" className="vault-nav" onKeyDown={event => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}>
        <div className="vault-bar mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <Link href="/" className="vault-logo" onClick={() => setOpen(false)}>
            <svg viewBox="0 0 24 28" width="24" height="28" aria-hidden="true">
              <path fill="currentColor" fillRule="evenodd" d="M12 0 23 4V14Q23 22 12 28Q1 22 1 14V4ZM6 6H9L12 16 15 6H18L13.5 21H10.5Z" />
            </svg>
            League Vault
          </Link>
          <div id="league-links" className={open ? "is-open" : ""}>
            {pages.map(({ name, href }) => (
              <Link key={name} href={href} onClick={() => setOpen(false)} aria-current={active(href)}>{name}</Link>
            ))}
          </div>
          <JumpButton />
          <button type="button" ref={button} className="vault-action vault-toggle"
            aria-expanded={open} aria-controls="league-links" onClick={() => setOpen(!open)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>
      <nav className="club-dock" aria-label="Quick access">
        {pages.filter(p => mobileIcons[p.name]).map(({ name, href }) => (
          <Link key={name} href={href} aria-current={active(href)} onClick={() => setOpen(false)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={mobileIcons[name]} /></svg>
            {name === "Head-to-Head" ? "Rivalries" : name}
          </Link>
        ))}
      </nav>
      <JumpMenu index={index} pages={pages} closeMenu={() => setOpen(false)} />
    </>
  );
}

function JumpMenu({ index, pages, closeMenu }: { index: NavigationIndex; pages: Destination[]; closeMenu: () => void }) {
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const links = useLeagueLinks();
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else dialog.current?.showModal();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);

  const term = query.trim().toLowerCase().replaceAll("-", " ");
  const weekQuery = term.match(/^(?:(\d{4})\s+)?w(?:eek)?\s*(\d{1,2})$/);
  const weeks = weekQuery ? index.seasons.filter(s => (!weekQuery[1] || weekQuery[1] === s.year) && s.weeks.includes(weekQuery[2]))
    .map(s => ({ name: s.year + " · Week " + weekQuery[2], href: "/matchups?season=" + s.year + "&week=" + weekQuery[2], hints: term })) : [];
  const managers = index.managers.map(m => ({ name: m.displayName, href: "/managers/" + m.id }));
  const seasons = index.seasons.map(s => ({ name: s.year + " season", href: "/seasons/" + s.year, hints: s.bracket ? "regular standings" : "standings trophy room" }));
  const resume = [...managers, ...seasons].filter(item => item.href === links.profile || item.href === links.standings);
  const week = new URLSearchParams(links.weekly.split("?")[1]).get("week");
  if (week && week !== "all") resume.push({ name: "Week " + week, href: links.weekly });
  const groups: [string, Destination[]][] = [
    ["Continue", term ? [] : resume],
    ["Weeks", weeks], ["Managers", managers], ["Seasons", [...seasons, ...index.seasons.filter(s => s.bracket).map(s => ({
      name: s.year + " playoff bracket", hints: "playoffs in progress", href: "/seasons/" + s.year + "#bracket",
    }))]],
    ["Clubhouse", featureViews.map(([key, label]) => ({
      name: key === "badges" ? "Achievement badges" : key === "rivalries" ? "Rivalry poster" : label,
      hints: label, href: links.clubhouse + (links.clubhouse.includes("?") ? "&" : "?") + "view=" + key,
    }))],
    ["Pages", [...pages,
      { name: "By week", href: links.weekly },
      { name: "Manager matchups", href: links.managerGames },
      { name: "Championships", href: "/matchups?view=championships" },
      { name: "Rivalry matrix", href: "/head-to-head/matrix" },
      { name: "League leaders", href: "/fun-stats?manager=all&season=all" },
      { name: "All-time standings", href: "/#all-time" },
      { name: "Trophy tallies", href: "/records#titles" },
      { name: "Bench regrets leaderboard", href: "/fun-stats?season=all&manager=all#regrets" },
      { name: "Data audit", href: "/audit" },
    ]],
  ];
  const results = groups.map(([label, items]) => ({
    label, items: items.filter(item => (item.name + " " + (item.hints ?? "")).toLowerCase().replaceAll("-", " ").includes(term)),
  })).filter(group => group.items.length);

  return (
    <dialog id="vault-jump" aria-labelledby="jump-title" ref={dialog}
      onClose={() => setQuery("")} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className="jump-panel">
        <div className="club-row">
          <h2 id="jump-title">Jump to</h2>
          <button className="vault-action" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <input type="search" autoFocus placeholder="Manager, season or page" value={query}
          aria-label="Find a manager, season or page" onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter") {
              e.preventDefault();
              dialog.current?.querySelector("a")?.click();
            }
          }} />
        <div className="jump-results" key={term}>
          {!results.length && <p role="status">No matches found.</p>}
          {results.map(group => (
            <section key={group.label}>
              <h3 className="club-label">{group.label}</h3>
              <div>{group.items.map(item => (
                <Link key={item.name} href={item.href} prefetch={false}
                  onClick={() => { closeMenu(); dialog.current?.close(); }}>{item.name}</Link>
              ))}</div>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
}
