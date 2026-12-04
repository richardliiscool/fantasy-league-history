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
