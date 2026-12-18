import { getSeasonProfile } from "@/lib/stats/seasonProfile";
import { SectionTabs } from "@/components/SectionTabs";
import { BoxScoreOrigin } from "@/components/BoxScoreLink";
import { getOpponentBenchSwaps } from "@/lib/stats/opponentBenchSwaps";
import { CareerFunStats, LeagueStartStats } from "@/components/CareerFunStats";
import Link from "next/link";
import {
  BenchSwapWins,
  BiggestBenchRegrets,
  MostStarted,
  MostStartedNflTeams,
  MostTraveled,
} from "@/components/LineupLeaderboards";
import { historicalLeagueData as league } from "@/lib/data/historicalLeagueData";
import { readSeasonLineups, readWeeklyNflTeams } from "@/lib/data/seasonLineups";
import { getBenchSwapWins, getBiggestBenchRegrets } from "@/lib/stats/benchRegret";
import { getMostStarted, getMostTraveled, getNflTeamStarts } from "@/lib/stats/lineupLeaders";
import { getManagerProfile } from "@/lib/stats/managerProfile";

export const metadata = { title: "Fun Stats | Fantasy League History" };

const selectClass = "min-h-10 rounded-md border border-[#d9dee4] bg-white px-3 py-2 text-sm text-[#17191f]";

export default async function FunStatsPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string | string[]; manager?: string | string[]; sort?: string | string[]; winSort?: string | string[] }>;
}) {
  const query = await searchParams;
  const winSort = query.winSort === "rate" || query.winSort === "rate-asc" || query.winSort === "count-asc" ? query.winSort : "count";
  const sort = query.sort === "rate" || query.sort === "rate-asc" || query.sort === "count-asc" ? query.sort : "count";
  const allManagers = !league.managers.some(m => m.id === query.manager);
  const allSeasons = !query.season || query.season === "all";
  const seasons = [...league.seasons].sort((a, b) => b.year - a.year);
  const season = seasons.find(({ year }) => String(year) === query.season)
    ?? seasons.find(({ id }) => league.teams.some((team) => team.seasonId === id && team.managerId === query.manager))
    ?? seasons[0];
  const seasonTeams = league.teams.filter((team) => team.seasonId === season.id);
  const managerNames = new Map(league.managers.map((manager) => [manager.id, manager.displayName]));
  const managers = [...league.managers].sort((a, b) => a.displayName.localeCompare(b.displayName));
  const managerOptions = managers.filter((manager) => seasonTeams.some((team) => team.managerId === manager.id));
  const champion = getSeasonProfile(league, season.year)?.champions[0];
  const manager = managers.find(({ id }) => id === query.manager) ?? managerOptions.find(m => m.id === champion?.managerId) ?? managerOptions[0];
  const team = !allManagers && seasonTeams.find(({ managerId }) => managerId === manager?.id);
  const [lineups, nflTeams] = allSeasons || allManagers ? [null, null] : await Promise.all([
    readSeasonLineups(season.year),
    readWeeklyNflTeams(season.year),
  ]);
  const hasBench = Boolean(lineups && season.year >= 2018);
  const upgrades = lineups && team && hasBench ? getBiggestBenchRegrets(lineups, team.id) : [];
  const managerGames = !allSeasons && team ? getManagerProfile(league, team.managerId)?.games ?? [] : [];
  const comparableGames = managerGames.filter((game) => {
    const matchup = lineups?.matchups[game.matchupId];
    return matchup && Object.values(matchup.teams).length === 2 &&
      Object.values(matchup.teams).every((lineup) => lineup.sourcePoints === lineup.archivedPoints);
  });
  const teamNames = new Map(seasonTeams.map(({ id, managerId, name }) => [id, managerNames.get(managerId) ?? name]));

  const selectedYear = allSeasons ? "all" : String(season.year);
  const selectedManager = allManagers ? "all" : manager.id;
  const featureManager = allManagers ? "" : "&manager=" + selectedManager;
  const origin = "/fun-stats?" + new URLSearchParams({season: selectedYear, manager: selectedManager, sort, winSort});
  const hasRanks = allSeasons || season.year >= 2018;
  const shortcuts: [string, string][] = [["Starts", "#starts"]];
  if (allSeasons && !allManagers) shortcuts.push(["Players", "#player-starts"]);
  if (hasRanks && (allManagers || allSeasons || team)) {
    shortcuts.push(["Most traveled", "#moves"], ["Bench regrets", "#regrets"],
      ["Flippable losses", allManagers ? "#flip-leaders" : "#bench-swap-losses"],
      ["Flippable wins", allManagers ? "#win-flip-leaders" : "#bench-swap-wins"]);
  }

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="vault-heading">
          <h1>Fun Stats</h1>
          <SectionTabs label="Fun Stats views" active={allManagers ? "League leaders" : "By manager"} items={[
            ["League leaders", "/fun-stats?manager=all&season=" + selectedYear],
            ["By manager", "/fun-stats?manager=" + manager.id + "&season=" + selectedYear, allManagers ? "managerStats" : undefined],
            ["Try a bench swap", "/clubhouse?view=bench&season=" + selectedYear + featureManager],
            ["Badges", "/clubhouse?view=badges" + featureManager],
          ]} />
        </header>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <form key={selectedYear + selectedManager} className="vault-controls">
            {allManagers && winSort !== "count" && <input type="hidden" name="winSort" value={winSort} />}
            {allManagers && sort !== "count" && <input type="hidden" name="sort" value={sort} />}
            <label className="grid gap-1.5 text-sm font-semibold">
              Season
              <select name="season" className={selectClass} defaultValue={allSeasons ? "all" : season.year}>
                <option value="all">All seasons</option>
                {seasons.map(({ year }) => <option key={year} value={year}>{year}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Manager
              <select name="manager" className={selectClass} defaultValue={allManagers ? "all" : manager?.id}>
                <option value="all">All managers</option>
                {managers.map(({ id, displayName }) => <option key={id} value={id}>{displayName}</option>)}
              </select>
            </label>
            <button className="min-h-10 rounded-md bg-[#2f6f50] px-4 py-2 text-sm font-semibold text-white hover:bg-[#234e3d]">
              Apply filters
            </button>
          </form>
          {(allManagers || allSeasons || team) && <SectionTabs label="Stat categories" items={shortcuts} />}
        </div>
        <BoxScoreOrigin href={origin}>
        {allManagers && <LeagueStartStats winSort={winSort} sort={sort} season={allSeasons ? "all" : season.year} />}
        {!allManagers && allSeasons && manager && <CareerFunStats managerId={manager.id} managerName={manager.displayName} />}
        {!allManagers && !allSeasons && !lineups && <p>Lineups are unavailable for {season.year}.</p>}
        {lineups && (
          <>
            <section aria-labelledby="manager-stats" className="grid gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="manager-stats" className="text-2xl font-semibold">{manager?.displayName} · {season.year}</h2>
                {manager && <Link className="vault-action" href={"/managers/" + manager.id}>Profile</Link>}
                {manager && (
                  <Link href={`/managers/${manager.id}#matchup-history`} className="vault-action">
                    Matchup history
                  </Link>
                )}
              </div>
              {!team && <p>This manager did not play in {season.year}.</p>}
              {team && (
                <>
                  {!hasBench && (
                    <p className="text-sm text-[#58606a]">
                      Historical starts use the available weekly records. Weekly bench and reserve records are unavailable.
                    </p>
                  )}
                  <div className="grid items-start gap-4 lg:grid-cols-2">
                    <MostStartedNflTeams teams={nflTeams ? getNflTeamStarts(lineups, nflTeams, team.id) : []} />
                    {hasBench && <MostStarted players={getMostStarted(lineups, team.id)} />}
                  </div>
                  {hasBench && (
                    <div className="grid items-start gap-4">
                      <BiggestBenchRegrets upgrades={upgrades} seasonYear={season.year} />
                      <BenchSwapWins winnerName={manager.displayName} games={getOpponentBenchSwaps(manager.id, season.year)} seasonYear={season.year} />
                      <BenchSwapWins games={getBenchSwapWins(upgrades, comparableGames, season.year)} seasonYear={season.year} />
                    </div>
                  )}
                </>
              )}
            </section>
            {hasBench && (
              <MostTraveled players={getMostTraveled(lineups)} managerNames={teamNames} seasonYear={season.year} />
            )}
          </>
        )}
        </BoxScoreOrigin>
      </div>
    </main>
  );
}
