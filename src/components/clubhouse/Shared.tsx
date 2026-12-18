import type { ReactNode } from "react";
import Link from "next/link";
import { BoxScoreLink } from "../BoxScoreLink";
import { difference, result, type ClubhouseBook, type Game } from "@/lib/stats/clubhouseGames";

type Manager = ClubhouseBook["managers"][number];
export type ScreenProps = {
  book: ClubhouseBook;
  manager: Manager;
  opponent: Manager;
  query: URLSearchParams;
  update: (changes: Record<string, string | undefined>) => void;
};

const numberFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const points = (value: number) => numberFormat.format(value);
export const initials = (name: string) => name.split(" ").map(word => word[0]).join("");
export const week = (game: Game) => game.year + " · Week " + game.week;
export const kind = (g: Game) => g.final ? "Championship" :
  ({ regular: "Regular season", playoff: "Playoffs", consolation: "Consolation" })[g.kind];
export const nameOf = (book: ClubhouseBook, id: string) => book.managers.find(m => m.id === id)!.displayName;

export function Heading({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <div id="fv-controls">
      <div><span className="caps eyebrow">{label}</span><h1>{title}</h1></div>
      <div className="pickers">{children}</div>
    </div>
  );
}

export function Picker({ label, value, onChange, children }: {
  label: string; value: string | number; onChange: (next: string) => void; children: ReactNode;
}) {
  return (
    <label className="picker">
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>{children}</select>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 9L12 15L18 9" />
      </svg>
    </label>
  );
}

export function ManagerPicker({ book, manager, update }: ScreenProps) {
  return (
    <Picker label="Manager" value={manager.id} onChange={id => update({ manager: id })}>
      {book.managers.map(m => <option key={m.id} value={m.id}>{m.displayName}</option>)}
    </Picker>
  );
}

export function GameStrip({ games, active, choose, byWeek = false, book }: {
  games: Game[]; active: Game; choose: (id: string) => void; byWeek?: boolean; book: ClubhouseBook;
}) {
  return (
    <div className="event-list">
      {games.map(g => (
        <button type="button" key={g.id} data-r={result(g)} onClick={() => choose(g.id)}
          aria-label={week(g) + " vs " + nameOf(book, g.opponent) + " · " + points(g.points) + " to " + points(g.against)}
          aria-pressed={active.id === g.id}>
          <b>{result(g)}</b><span>{byWeek ? "W" + g.week : "’" + String(g.year).slice(-2)}</span>
        </button>
      ))}
    </div>
  );
}

export function Result({ game, book }: { game: Game; book: ClubhouseBook }) {
  const g = game;
  const winner = g.points > g.against ? g.manager : g.opponent;
  const margin = Math.abs(difference(g.points, g.against));
  return (
    <div className="game-detail" aria-live="polite">
      <div className="match">
        <span><Link href={"/managers/" + g.manager}>{nameOf(book, g.manager)}</Link></span>
        <b className={g.points > g.against ? "score win" : "score"}>{points(g.points)}</b>
        <span className="dash">–</span>
        <b className={g.points < g.against ? "score win" : "score"}>{points(g.against)}</b>
        <span><Link href={"/managers/" + g.opponent}>{nameOf(book, g.opponent)}</Link></span>
      </div>
      <div className="row">
        <span className="sub">{week(g)} · {kind(g)}</span>
        <span className="lv-result">{margin ? nameOf(book, winner) + " by " + points(margin) : g.final ? "Shared title" : "Tie"}</span>
        <BoxScoreLink year={g.year} id={g.id} />
      </div>
    </div>
  );
}
