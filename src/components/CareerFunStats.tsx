import data from "@/lib/data/careerFunStats.json";
import { BenchSwapWins, BiggestBenchRegrets, Leaderboard, MostStartedNflTeams } from "./LineupLeaderboards";

export function CareerFunStats({ managerId, managerName }: { managerId: string; managerName: string }) {
  const stats = data.managers[managerId as keyof typeof data.managers];
  if (!stats?.years.length) return <p>No archived lineups for this manager.</p>;
  return (
    <section aria-labelledby="manager-stats" className="grid gap-4">
      <header>
        <h2 id="manager-stats" className="text-2xl font-semibold">{managerName} · All seasons</h2>
        <p className="mt-1 text-sm text-[#58606a]">
          {stats.years.length} {stats.years.length === 1 ? "season" : "seasons"} of recorded starts · {stats.years.join(", ")}
        </p>
        <a href={`/managers/${managerId}#matchup-history`} className="text-sm font-semibold text-[#2f6f50] underline">Matchup history</a>
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <MostStartedNflTeams teams={stats.nflTeams} />
        <Leaderboard title="Most Started Players" description="Counts one start per player per week across this manager’s seasons."
          columns={["Player", "Pos", "Starts"]}
          rows={stats.players.map(p => ({id:p.id, cells:[p.name,p.position,p.starts]}))} empty="No recorded starts." />
      </div>
      <p className="text-sm text-[#58606a]">Weekly bench records begin in 2018. In 2025, Sleeper groups bench and reserve players together.</p>
      <BiggestBenchRegrets upgrades={stats.regrets} />
      <BenchSwapWins games={stats.flips} />
      <Leaderboard title="Most Traveled · League-wide" description="Counts in-season changes of fantasy manager observed since 2018. The managers column counts distinct owners across those seasons."
        columns={["Player", "Manager changes", "Managers"]}
        rows={data.mostTraveled.map(p=>({id:p.id,cells:[p.name,p.changes,p.owners]}))} empty="No recorded changes." />
    </section>
  );
}

export function LeagueStartStats({ season, sort }: { season: number | "all"; sort: "count" | "count-asc" | "rate" | "rate-asc" }) {
  const seasons: Partial<Record<number, typeof data.leagueStarts.all>> = data.leagueStarts.seasons;
  const stats = season === "all" ? data.leagueStarts.all : seasons[season];
  if (!stats) return <p>No archived starts for this season.</p>;
  const byRate = sort.startsWith("rate");
  const ascending = sort.endsWith("-asc");
  const flipLeaders = [...stats.flipLeaders].sort((a, b) => {
    const left = byRate ? a.percentage : a.count;
    const right = byRate ? b.percentage : b.count;
    if (left == null && right != null) return 1;
    if (right == null && left != null) return -1;
    const difference = (left ?? 0) - (right ?? 0);
    return (ascending ? difference : -difference) || a.managerName.localeCompare(b.managerName);
  });
  function sortHeader(key: "count" | "rate") {
    const active = byRate === (key === "rate");
    const direction = ascending ? "ascending" as const : "descending" as const;
    const next = active && !ascending ? key + "-asc" : key;
    return { direction: active ? direction : undefined, href: `/fun-stats?season=${season}&manager=all&sort=${next}#flip-leaders` };
  }
  return (
    <section className="grid gap-4" aria-labelledby="league-starts">
      <h2 id="league-starts" className="text-2xl font-semibold">All managers · {season === "all" ? "All seasons" : season}</h2>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <MostStartedNflTeams teams={stats.nflTeams} />
        <Leaderboard title="Most Started Players" description="Top 10 by recorded starts across every manager’s weekly lineup, including D/ST."
          columns={["Player", "Pos", "Starts"]}
          rows={stats.players.map(player => ({id: player.id, cells: [player.name, player.position, player.starts]}))}
          empty="No player starts recorded." />
      </div>
      {season === "all" || season >= 2018 ? (
        <>
          {(season === "all" || season === 2025) && <p className="text-sm text-[#58606a]">
            {season === "all" && "Moves and bench-swap rankings cover 2018–2025. "}
            {(season === "all" || season === 2025) && "Sleeper groups bench and reserve players together in 2025."}
          </p>}
          <Leaderboard title="Most Traveled · League-wide"
            description="Ranks players by observed changes of fantasy manager within a season. Offseason redrafts are excluded."
            columns={["Player", "Manager changes", "Managers"]}
            rows={stats.mostTraveled.map(p => ({id:p.id, cells:[p.name,p.changes,p.owners]}))}
            empty="No manager changes recorded." />
          <Leaderboard sectionId="flip-leaders" title="Losses Flipped by a Bench Swap"
            sortableHeaders={{"Flippable losses": sortHeader("count"), "% flippable": sortHeader("rate")}}
            description="One position-eligible swap must beat the opponent’s recorded score. The percentage uses losses with weekly bench records and matching archive and platform scores for both teams. Select a manager to see the flippable games."
            columns={["Manager", "Flippable losses", "Evaluated losses", "% flippable"]}
            rows={flipLeaders.map(row => ({
              id:row.managerId,
              cells:[
                <a key={row.managerId} href={`/fun-stats?season=${season}&manager=${row.managerId}#bench-swap-losses`} className="text-[#2f6f50] underline underline-offset-4">{row.managerName}</a>,
                row.count, row.losses, row.percentage == null ? "—" : row.percentage.toFixed(1) + "%",
              ],
            }))}
            empty="No managers with weekly bench records." />
          <BiggestBenchRegrets upgrades={stats.regrets} seasonYear={season === "all" ? undefined : season} showManager />
        </>
      ) : <p className="text-sm text-[#58606a]">Move and bench-swap rankings begin in 2018, when weekly bench records become available.</p>}
    </section>
  );
}
