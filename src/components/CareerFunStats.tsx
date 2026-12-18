import { getOpponentBenchSwaps } from "@/lib/stats/opponentBenchSwaps";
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
          {stats.years.length} {stats.years.length === 1 ? "season" : "seasons"} of recorded starts · {stats.years.join(", ")}. Starts count available lineups. Some early lineups are incomplete.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={"/managers/" + managerId} className="vault-action">Profile</a>
          <a href={"/managers/" + managerId + "#matchup-history"} className="vault-action">Matchup history</a>
        </div>
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <MostStartedNflTeams teams={stats.nflTeams} />
        <Leaderboard sectionId="player-starts" title="Most Started Players" description="Counts one start per player per week across this manager’s seasons."
          columns={["Player", "Pos", "Starts"]}
          rows={stats.players.map(p => ({id:p.id, cells:[p.name,p.position,p.starts]}))} empty="No recorded starts." />
      </div>
      <p className="text-sm text-[#58606a]">Weekly bench records begin in 2018. In 2025, Sleeper groups bench and reserve players together.</p>
      <BiggestBenchRegrets upgrades={stats.regrets} />
      <BenchSwapWins games={stats.flips} />
      <BenchSwapWins winnerName={managerName} games={getOpponentBenchSwaps(managerId)} />
      <Leaderboard sectionId="moves" title="Most Traveled · League-wide" description="Counts in-season changes of fantasy manager observed since 2018. Excludes kickers and team defenses. The managers column counts distinct owners across those seasons."
        columns={["Player", "Manager changes", "Managers"]}
        rows={data.mostTraveled.map(p=>({id:p.id,cells:[p.name,p.changes,p.owners]}))} empty="No recorded changes." />
    </section>
  );
}

type Sort = "count" | "count-asc" | "rate" | "rate-asc";
type RankingRow = {managerId:string; managerName:string; count:number; evaluated:number; percentage:number|null};

function FlipRanking({rows, wins = false, season, sort, otherSort}: {
  rows:RankingRow[]; wins?:boolean; season:number|"all"; sort:Sort; otherSort:Sort;
}) {
  const sectionId = wins ? "win-flip-leaders" : "flip-leaders";
  const countLabel = wins ? "Flippable wins" : "Flippable losses";
  const byRate = sort.startsWith("rate");
  const ascending = sort.endsWith("-asc");
  const leaders = [...rows].sort((a, b) => {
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
    return { direction: active ? direction : undefined, href: `/fun-stats?season=${season}&manager=all&sort=${wins ? otherSort : next}&winSort=${wins ? next : otherSort}#${sectionId}` };
  }
  return (
    <Leaderboard sectionId={sectionId} title={wins ? "Wins an Opponent Could Have Flipped" : "Losses Flipped by a Bench Swap"}
            sortableHeaders={{[countLabel]: sortHeader("count"), "% flippable": sortHeader("rate")}}
            description={wins ? "Wins where the losing opponent could have finished ahead with one position-eligible bench swap. The percentage uses wins with evaluable opponent lineups and verified scores." : "One position-eligible swap must beat the opponent’s recorded score. The percentage uses losses with weekly bench records and matching archive and platform scores for both teams. Select a manager to see the flippable games."}
            columns={["Manager", countLabel, wins ? "Evaluated wins" : "Evaluated losses", "% flippable"]}
            rows={leaders.map(row => ({
              id:row.managerId,
              cells:[
                <a key={row.managerId} href={`/fun-stats?season=${season}&manager=${row.managerId}#${wins ? "bench-swap-wins" : "bench-swap-losses"}`} className="text-[#2f6f50] underline underline-offset-4">{row.managerName}</a>,
                row.count, row.evaluated, row.percentage == null ? "—" : row.percentage.toFixed(1) + "%",
              ],
            }))}
            empty="No managers with weekly bench records." />
  );
}

export function LeagueStartStats({ season, sort, winSort }: { season: number | "all"; sort: Sort; winSort: Sort }) {
  const seasons: Partial<Record<number, typeof data.leagueStarts.all>> = data.leagueStarts.seasons;
  const stats = season === "all" ? data.leagueStarts.all : seasons[season];
  if (!stats) return <p>No archived starts for this season.</p>;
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
          <Leaderboard sectionId="moves" title="Most Traveled · League-wide"
            description="Ranks players by observed changes of fantasy manager within a season. Excludes kickers, team defenses, and offseason redrafts."
            columns={["Player", "Manager changes", "Managers"]}
            rows={stats.mostTraveled.map(p => ({id:p.id, cells:[p.name,p.changes,p.owners]}))}
            empty="No manager changes recorded." />
          <FlipRanking season={season} rows={stats.flipLeaders.map(row => ({...row,evaluated:row.losses}))} sort={sort} otherSort={winSort} />
          <FlipRanking wins season={season} rows={stats.winLeaders.map(row => ({...row,evaluated:row.wins}))} sort={winSort} otherSort={sort} />
          <BiggestBenchRegrets upgrades={stats.regrets} seasonYear={season === "all" ? undefined : season} showManager />
        </>
      ) : <p className="text-sm text-[#58606a]">Move and bench-swap rankings begin in 2018, when weekly bench records become available.</p>}
    </section>
  );
}
