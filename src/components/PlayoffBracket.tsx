import Link from "next/link";
import { Helmet, Trophy } from "./ClubhouseArt";
import { bannerStyle } from "./clubhouse/teamColors";
import { teamBanner } from "@/lib/stats/clubhouse";
import { getPlayoffView } from "@/lib/stats/playoffBracket";
import type { SeasonProfile } from "@/lib/stats/seasonProfile";
import career from "@/lib/data/careerFunStats.json";

export function PlayoffsBadge() {
  return <span className="playoff-badge">Playoffs in Progress</span>;
}

export function PlayoffBracket({ profile, detail = false }: { profile: SeasonProfile; detail?: boolean }) {
  const view = getPlayoffView(profile);
  if (!view) return null;
  const year = profile.seasonYear;
  const season = "/seasons/" + year;
  return <>
    <section id="bracket" className="playoff-board" aria-label={year + " playoff bracket"}>
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h2>{year} playoff bracket</h2>
          <PlayoffsBadge />
        </div>
        {!detail && <div className="flex flex-wrap gap-2">
          <Link className="vault-action" href={season + "#standings"}>Regular standings</Link>
          <Link className="vault-action" href={season + "#matchups"}>Game log</Link>
        </div>}
      </header>
      <div className="bracket-grid">
        {view.rounds.map(({ title, week, games }) => (
          <div className="bracket-round" key={week}>
            <h3>{title} <span>Week {week}</span></h3>
            <div className="bracket-games">
              {games.map(game => (
                <article key={game.id} aria-label={"Game " + game.id}>
                  <div className="bracket-game-label">
                    {title === "Championship" && <Trophy award="Gold" />}
                    Game {game.id}
                  </div>
                  {game.sides.map(({ row, initials, bye, placeholder }, index) => {
                    if (!row) return <div className="bracket-wait" key={index}>{placeholder}</div>;
                    const team = teamBanner(career.managers[row.managerId as keyof typeof career.managers]?.nflTeams).bannerTeam;
                    return <Link href={"/managers/" + row.managerId} key={index} style={bannerStyle(team)}>
                      <Helmet initials={initials} />
                      <strong>{row.managerName}</strong>
                      {game.winner === row.managerId ? <em>Won</em> : bye && <em>Bye</em>}
                      <span>{row.record}</span>
                    </Link>;
                  })}
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
      {detail && view.placements.length > 0 && <div className="mb-4 grid gap-3 border-t border-white/25 pt-3 text-sm sm:grid-cols-2">
        {view.placements.map(game => <div key={game.id}>
          <strong className="block">Game {game.id} · Week {game.week} · {game.place === 3 ? "Third" : game.place === 5 ? "Fifth" : game.place + "th"} place</strong>
          {game.participants.join(" vs. ")}
        </div>)}
      </div>}
      <footer>Sleeper bracket · Records show the regular season only · {profile.regularMatchupCount} games</footer>
    </section>
    {detail && <section className="regular-board" id="standings">
      <h2>Regular-season standings</h2>
      <div className="overflow-x-auto">
        <table>
          <thead><tr><th>Manager</th><th>Record</th><th>Playoffs</th><th>Points for</th><th>Points against</th><th>Team</th></tr></thead>
          <tbody>{view.standings.map(row => (
            <tr key={row.managerId}>
              <td><Link href={"/managers/" + row.managerId}>{row.managerName}</Link></td>
              <td>{row.record}</td>
              <td>{row.bye ? "First-round bye" : row.qualified ? "Qualified" : "—"}</td>
              <td>{row.pointsFor.toFixed(2)}</td><td>{row.pointsAgainst.toFixed(2)}</td>
              <td>{row.teamName}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>}
  </>;
}
