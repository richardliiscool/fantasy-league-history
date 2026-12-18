import Link from "next/link";
import { BoxScoreLink } from "../BoxScoreLink";
import { Helmet, Jersey } from "../ClubhouseArt";
import { comparisonUrl } from "@/lib/navigation";
import { scopes, series } from "@/lib/stats/clubhouseGames";
import { FeatureIcon, Versus } from "./Artwork";
import { bannerStyle } from "./teamColors";
import {
  GameStrip, Heading, ManagerPicker, Picker, Result, initials, kind, nameOf, points, week, type ScreenProps,
} from "./Shared";

function Fighter({ name, wins, away }: { name: string; wins: number; away?: boolean }) {
  const [first, ...last] = name.split(" ");
  return (
    <div className="fighter">
      <div>
        <h2 className="athletic"><span>{first}</span>{last.join(" ")}</h2>
        <div className="record"><strong>{wins}</strong><span>{wins === 1 ? "win" : "wins"}</span></div>
      </div>
      <Helmet initials={initials(name)} away={away} />
    </div>
  );
}

export function Rivalries(props: ScreenProps) {
  const { book, manager, opponent, query, update } = props;
  const scope = scopes.find(s => s === query.get("scope")) ?? scopes[0];
  const { games, wins, losses, ties, points: differential } = series(book, manager.id, opponent.id, scope);
  const selected = games.find(g => g.id === query.get("game")) ?? games.at(-1);
  const first = games[0]?.year;
  const last = games.at(-1)?.year;
  const leader = wins > losses ? manager : opponent;
  const scoringLeader = differential > 0 ? manager : opponent;
  const comparison = comparisonUrl(manager.id, opponent.id,
    scope === "Official" ? "official" : scope === "Regular" ? "regular" : "playoff");
  return (
    <>
      <Heading label="Head-to-Head" title="Rivalry poster">
        <ManagerPicker {...props} /><span className="pair-label mini">VS</span>
        <Picker label="Opponent" value={opponent.id} onChange={id => update({ opponent: id, game: undefined })}>
          {book.managers.filter(m => m.id !== manager.id).map(m => <option key={m.id} value={m.id}>{m.displayName}</option>)}
        </Picker>
      </Heading>
      <div id="fv-content">
        <div className="pitch poster" style={bannerStyle(manager.bannerTeam, opponent.bannerTeam)}>
          <div className="marquee">
            {first ? first === last ? first : first + "–" + last : scope} &nbsp; ★ &nbsp;
            {games.length} {games.length === 1 ? "meeting" : "meetings"}{ties > 0 && " · " + ties + " tied"}
          </div>
          <div className="fighters">
            <Fighter name={manager.displayName} wins={wins} />
            <Versus />
            <Fighter name={opponent.displayName} wins={losses} away />
          </div>
          <div className="summary">
            {!games.length ? "No meetings in this view" : wins === losses ? "Even series" :
              leader.displayName + " leads " + Math.max(wins, losses) + "–" + Math.min(wins, losses)}
            {differential !== 0 && <> &nbsp; · &nbsp; {scoringLeader.displayName.split(" ")[0]} +{points(Math.abs(differential))} pts</>}
          </div>
        </div>
        <section className="panel">
          <div className="row">
            <h2>Series history</h2>
            <div className="segment">
              {scopes.map(s => <button key={s} aria-pressed={scope === s}
                onClick={() => update({ scope: s, game: undefined })}>{s}</button>)}
            </div>
          </div>
          {selected ? <>
            <GameStrip games={games} active={selected} book={book} choose={game => update({ game })} />
            <Result game={selected} book={book} />
          </> : <p className="sub">No games for this pairing and filter. Try another opponent or game type.</p>}
        </section>
        <div className="foot-links">
          <span className="sub">Official games include regular season and playoffs.</span>
          <Link className="vault-action" href={comparison}>Full head-to-head</Link>
        </div>
      </div>
    </>
  );
}

function SwapCard({ name, slot, score, active, jerseyNumber }: {
  name: string; slot: string; score: number; active: boolean; jerseyNumber?: number;
}) {
  return (
    <div className="swap-card" data-live={active ? "" : undefined}>
      <Jersey name={name} jerseyNumber={jerseyNumber} defense={slot === "DEF"} bench={!active} />
      <div>
        <span className="caps">{active ? "Starter" : "Bench"} · {slot}</span>
        <h3>{name}</h3><strong>{points(score)}</strong><span className="sub">points</span>
      </div>
    </div>
  );
}

export function BenchRegrets(props: ScreenProps) {
  const { book, manager, query, update } = props;
  const { swaps } = manager;
  const choice = swaps.find(s => s.game.id === query.get("swap")) ??
    swaps.find(s => String(s.game.year) === query.get("season")) ??
    swaps.find(s => manager.id === "manager-richard-li" && s.game.year === 2022 && s.game.week === 16) ?? swaps[0];
  const flipped = query.get("simulate") === "1";
  const g = choice?.game;
  return (
    <>
      <Heading label={"Fun Stats · 2018–" + book.seasons[0].year} title="Bench regrets">
        <ManagerPicker {...props} />
        {choice && <Picker label="Game" value={g.id} onChange={swap => update({ swap, simulate: undefined })}>
          {swaps.map(({ game }) => <option key={game.id} value={game.id}>{week(game)} vs {nameOf(book, game.opponent)}</option>)}
        </Picker>}
      </Heading>
      <div id="fv-content">
        {!choice ? <p className="empty">No verified one-swap wins for {manager.displayName} in the available bench archive.</p> : <>
          <div className="pitch scoreboard" aria-live="polite">
            <div><h2>{manager.displayName}</h2><b className={flipped ? "leading" : ""}>{points(flipped ? choice.revised : g.points)}</b></div>
            <div className="verdict">
              <span className="caps gilt">{flipped ? "What if" : "Official"}</span>
              <strong>{flipped ? "Win by " + points(choice.win) : "Loss by " + points(choice.loss)}</strong>
            </div>
            <div><h2>{nameOf(book, g.opponent)}</h2><b className={flipped ? "" : "leading"}>{points(g.against)}</b></div>
          </div>
          <section className="panel">
            <div className="row"><h2>One swap away</h2><span className="sub">{kind(g)} · {week(g)}</span></div>
            <div className="swap">
              <SwapCard name={choice.starter} jerseyNumber={choice.starterNumber}
                slot={choice.slot} score={choice.starterPoints} active={!flipped} />
              <div className="move"><FeatureIcon index={1} size={31} /></div>
              <SwapCard name={choice.replacement} jerseyNumber={choice.replacementNumber}
                slot={choice.slot} score={choice.replacementPoints} active={flipped} />
            </div>
            <div className="choice">
              <button className="primary" onClick={() => update({ simulate: flipped ? undefined : "1", swap: g.id })}>
                {flipped ? "Restore lineup" : "Start " + choice.replacement}
              </button>
              <b className="tag pos">+{points(choice.gain)} pts</b>
            </div>
            <p className="note">
              Official result stays {points(g.points)} – {points(g.against)} · {swaps.length} {swaps.length === 1 ? "game" : "games"} with a winning swap, including consolation
              {g.year >= 2025 && <><br />Sleeper groups bench and reserve players together.</>}
            </p>
          </section>
        </>}
        <div className="foot-links">
          {choice ? <Link className="vault-action" href={"/fun-stats?season=all&manager=" + manager.id + "#bench-swap-losses"}>All flippable losses</Link>
            : <Link className="vault-action" href="/fun-stats?season=all&manager=all#flip-leaders">League bench leaderboard</Link>}
          {choice && <BoxScoreLink year={g.year} id={g.id} />}
        </div>
      </div>
    </>
  );
}
