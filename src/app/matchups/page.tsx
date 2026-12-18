import Link from "next/link";
import { ManagerProfileTables } from "@/components/ManagerProfileTables";
import { MatchupRows } from "@/components/MatchupRows";
import { BoxScoreOrigin } from "@/components/BoxScoreLink";
import { SeasonMatchupsTable } from "@/components/SeasonMatchupsTable";
import { SectionTabs } from "@/components/SectionTabs";
import { historicalLeagueData as league } from "@/lib/data/historicalLeagueData";
import type { Query } from "@/lib/navigation";
import { getChampionships } from "@/lib/stats/championships";
import { getManagerActivities } from "@/lib/stats/managerActivity";
import { getManagerProfile } from "@/lib/stats/managerProfile";
import { getSeasonProfile } from "@/lib/stats/seasonProfile";

export const metadata = { title: "Matchups | League Vault" };

export default async function MatchupsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const years = league.seasons.map(s => s.year).sort((a, b) => b - a);
  const year = years.find(y => String(y) === query.season) ?? years[0];
  const managers = [...league.managers].sort((a, b) => a.displayName.localeCompare(b.displayName));
  const selected = managers.find(m => m.id === query.manager);
  const championships = query.view === "championships";
  const byManager = !championships && (selected || query.view === "manager");
  const managerId = selected?.id ?? getSeasonProfile(league, years[0])?.champions[0]?.managerId ?? managers[0].id;
  const manager = byManager ? getManagerProfile(league, managerId) : null;
  const activities = getManagerActivities(league);

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="vault-heading">
        <h1>Matchups</h1>
        <SectionTabs label="Browse matchups"
          active={championships ? "Championships" : manager ? "By manager" : "By week"}
          items={[
            ["By week", "/matchups"],
            ["By manager", "/matchups?view=manager"],
            ["Championships", "/matchups?view=championships"],
          ]} />
      </header>
      {championships ? (
        <BoxScoreOrigin href="/matchups?view=championships">
          <MatchupRows championships games={getChampionships(league)}
            activeIds={activities.filter(m => m.isActive).map(m => m.managerId)} />
        </BoxScoreOrigin>
      ) : manager ? (
        <>
          <form className="vault-controls">
            <label className="grid gap-1 text-sm font-semibold">
              Manager
              <select key={managerId} name="manager" defaultValue={managerId}>
                {managers.map(m => <option key={m.id} value={m.id}>{m.displayName}</option>)}
              </select>
            </label>
            <button className="rounded-md bg-[#235f44] px-4 py-3 text-sm font-semibold text-white">View matchups</button>
            <Link className="vault-action" href={"/managers/" + managerId}>Profile</Link>
            <Link className="vault-action" href={"/fun-stats?season=all&manager=" + managerId}>Fun Stats</Link>
          </form>
          <ManagerProfileTables key={managerId} managerId={managerId} query={query} games={manager.games} />
        </>
      ) : (
        <SeasonMatchupsTable key={year} seasons={years} query={query} managerActivities={activities}
          matchups={getSeasonProfile(league, year)!.matchups} />
      )}
    </main>
  );
}
