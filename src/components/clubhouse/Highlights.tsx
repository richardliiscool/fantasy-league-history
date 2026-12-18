import Link from "next/link";
import { useMemo } from "react";
import { Helmet, Trophy } from "../ClubhouseArt";
import { BoxScoreLink } from "../BoxScoreLink";
import { awardFor } from "@/lib/stats/clubhouse";
import { achievements, badges } from "@/lib/stats/achievements";
import { categories, hallOfShame, recaps } from "@/lib/stats/clubhouseGames";
import { Confetti, Patch, ShameTrophy } from "./Artwork";
import { bannerStyle } from "./teamColors";
import {
  GameStrip, Heading, ManagerPicker, Picker, Result, initials, kind, nameOf, points, week, type ScreenProps,
} from "./Shared";

export function Badges(props: ScreenProps) {
  const { manager, book, query, update } = props;
  const cabinet = useMemo(() => new Map(book.managers.map(m => [m.id, achievements(book, m.id)])), [book]);
  const list = cabinet.get(manager.id)!;
  const index = Math.max(0, badges.findIndex(([title]) => title === query.get("badge")));
  const [title, rule] = badges[index];
  const { earned, progress, detail, evidence } = list[index];
  const holders = book.managers.filter(m => cabinet.get(m.id)![index].earned);
  const total = list.filter(item => item.earned).length;
  return (
    <>
      <Heading label={"Career · " + total + " of " + badges.length + " earned"} title="Achievement badges">
        <ManagerPicker {...props} />
      </Heading>
      <div id="fv-content">
        <div className="patches">
          {badges.map(([label], i) => (
            <button key={label} aria-pressed={i === index} className={list[i].earned ? "" : "locked"}
              onClick={() => update({ badge: label })}>
              <Patch index={i} locked={!list[i].earned} />
              <strong>{label}</strong><small>{list[i].earned ? list[i].progress : "Locked"}</small>
            </button>
          ))}
        </div>
        <div className="pitch earned" aria-live="polite">
          <Patch index={index} />
          <div>
            <div className="caps gilt">{earned ? "Earned" : "Locked"} · {manager.displayName}</div>
            <h2>{title}</h2>
            <p>{rule}</p>
            <p className="detail">
              {detail ?? progress}
              {evidence && <> · {week(evidence)} vs {nameOf(book, evidence.opponent)} · {points(evidence.points)} – {points(evidence.against)}</>}
            </p>
          </div>
        </div>
        <section className="panel">
          <div className="row"><h2>Badge holders</h2><span className="sub">{holders.length} of {book.managers.length} managers</span></div>
          <div className="owners">
            {holders.map(m => <button key={m.id} aria-pressed={m.id === manager.id} onClick={() => update({ manager: m.id })}>
              {m.displayName}
            </button>)}
          </div>
        </section>
        <div className="foot-links">
          <Link className="vault-action" href={"/managers/" + manager.id}>Manager profile</Link>
          {evidence && <BoxScoreLink year={evidence.year} id={evidence.id}>{week(evidence)} box score</BoxScoreLink>}
        </div>
      </div>
    </>
  );
}

export function Wrapped(props: ScreenProps) {
  const { manager, book, query, update } = props;
  const seasons = recaps(book, manager.id);
  const season = seasons.find(s => String(s.year) === query.get("season")) ?? seasons[0];
  const { year, games, finish, high, closest, wins, losses, ties } = season;
  const selected = games.find(g => g.id === query.get("highlight")) ?? high;
  const award = awardFor(finish);
  const place = award === "Gold" ? season.shared ? "Co-champion" : "Champion" : award === "Last" ? "Last place" :
    finish === 2 ? "2nd place" : finish === 3 ? "3rd place" : finish ? finish + "th place" : "Unranked";
  const measures = [
    [[wins, losses, ...(ties ? [ties] : [])].join("–"), "Record"],
    [points(season.points), "Points for"], [points(season.average), "Per game"],
  ];
  const choose = (highlight: string) => update({ highlight, season: String(year) });
  return (
    <>
      <Heading label="Personal recap" title="Season Wrapped">
        <ManagerPicker {...props} />
        <Picker label="Season" value={year} onChange={season => update({ season, highlight: undefined })}>
          {seasons.map(s => <option key={s.year} value={s.year}>{s.year} season</option>)}
        </Picker>
      </Heading>
      <div id="fv-content">
        <div className="pitch wrapped" style={bannerStyle(manager.signatureTeam)}>
          <Confetti />
          <div>
            <span className="caps gilt">League Vault &nbsp; ★ &nbsp; {manager.displayName}</span>
            <div className="athletic year">{year}</div>
            <h2>WRAPPED</h2>
            <div className="team">{season.teamName}</div>
          </div>
          <div className="prize">
            {award ? <Trophy award={award} /> : <Helmet initials={initials(manager.displayName)} />}
            <div className="sash">{place}</div>
          </div>
          <div className="brief">
            {measures.map(([value, label]) => <div key={label}><strong>{value}</strong><span className="caps">{label}</span></div>)}
          </div>
        </div>
        <section className="panel">
          <div className="row">
            <h2>The season in {games.length} games</h2>
            <div className="roll">
              <button aria-pressed={selected.id === high.id} onClick={() => choose(high.id)}>Season high</button>
              <button aria-pressed={selected.id === closest.id} onClick={() => choose(closest.id)}>Closest game</button>
            </div>
          </div>
          <GameStrip games={games} active={selected} book={book} byWeek choose={choose} />
          <Result game={selected} book={book} />
        </section>
        <div className="foot-links">
          <Link className="vault-action" href={"/managers/" + manager.id}>Manager profile</Link>
          <Link className="vault-action" href={"/seasons/" + year + "#standings"}>{year} standings</Link>
        </div>
      </div>
    </>
  );
}

export function HallOfShame({ book, query, update }: ScreenProps) {
  const year = book.seasons.find(s => String(s.year) === query.get("period"))?.year;
  const category = categories.find(c => c === query.get("category")) ?? categories[0];
  const rows = hallOfShame(book, category, year);
  const row = rows[Number(query.get("rank"))] ?? rows[0];
  const g = row.game;
  const unit = row.first ? "straight losses" : category === "Lowest scores" ? "points scored" :
    category === "Closest losses" ? "point heartbreaker" : "point defeat";
  const value = (r: typeof row) => r.first ? r.value : points(r.value);
  const note = (r: typeof row) => r.first ? week(r.first) + " – " + week(r.game) :
    week(r.game) + " vs " + nameOf(book, r.game.opponent);
  return (
    <>
      <Heading label="League records · Official games" title="Hall of Shame">
        <Picker label="Period" value={year ?? "all"} onChange={period => update({ period, rank: undefined })}>
          <option value="all">All seasons</option>
          {book.seasons.map(s => <option key={s.year} value={s.year}>{s.year} season</option>)}
        </Picker>
      </Heading>
      <div id="fv-content">
        <div className="segment">
          {categories.map(c => <button key={c} aria-pressed={category === c}
            onClick={() => update({ category: c, rank: undefined })}>{c}</button>)}
        </div>
        <div className="shame">
          <div className="pitch stage" aria-live="polite">
            <span className="caps gilt">{year ?? "All-time"} · No. {row.rank}</span>
            <ShameTrophy rank={row.rank} />
            <h2>{nameOf(book, g.manager)}</h2>
            <strong className="large">{value(row)}</strong>
            <span className="caps gilt">{unit}</span>
            <span className="tag">
              {row.first ? "Last loss · " + points(g.points) + " vs " + nameOf(book, g.opponent) + "’s " + points(g.against)
                : points(g.points) + " – " + points(g.against) + " · " + kind(g)}
            </span>
          </div>
          <div className="shame-list">
            {rows.map((r, i) => (
              <button key={r.game.id + r.game.manager} className="rank" aria-pressed={r === row}
                onClick={() => update({ rank: String(i) })}>
                <span className="num">{String(r.rank).padStart(2, "0")}</span>
                <span><strong>{nameOf(book, r.game.manager)}</strong><small>{note(r)}</small></span>
                <span className="pts">{value(r)}<small>{r.first ? "L" : "pts"}</small></span>
              </button>
            ))}
          </div>
        </div>
        <div className="row">
          <span className="sub">{note(row)}</span>
          <div className="toolbar">
            <BoxScoreLink year={g.year} id={g.id} />
            <button className="switch-link" onClick={() => update({
              view: "rivalries", manager: g.manager, opponent: g.opponent, game: g.id, scope: undefined,
            })}>View rivalry</button>
          </div>
        </div>
      </div>
    </>
  );
}
