import { ManagerProfileTables } from "@/components/ManagerProfileTables";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import { getManagerProfile } from "@/lib/stats/managerProfile";

export const metadata = { title: "Matchups | Fantasy League History" };

export default async function MatchupsPage({
  searchParams,
}: {
  searchParams: Promise<{ manager?: string | string[] }>;
}) {
  const { manager } = await searchParams;
  const managers = [...historicalLeagueData.managers].sort((a, b) =>
    a.displayName.localeCompare(b.displayName),
  );
  const selected = managers.find(({ id }) => id === manager);
  const profile = selected ? getManagerProfile(historicalLeagueData, selected.id) : null;

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-end justify-between gap-5 border-b border-[#d9dee4] pb-5">
          <h1 className="text-4xl font-semibold sm:text-5xl">Matchups</h1>
          <form className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1.5 text-sm font-semibold">
              Manager
              <select
                name="manager"
                defaultValue={selected?.id ?? ""}
                required
                className="min-h-10 rounded-md border border-[#d9dee4] bg-white px-3 py-2 text-sm"
              >
                <option value="" disabled>Select a manager</option>
                {managers.map(({ id, displayName }) => <option key={id} value={id}>{displayName}</option>)}
              </select>
            </label>
            <button className="min-h-10 rounded-md bg-[#2f6f50] px-4 py-2 text-sm font-semibold text-white hover:bg-[#234e3d]">
              View matchups
            </button>
          </form>
        </header>
        {profile ? (
          <ManagerProfileTables key={profile.managerId} games={profile.games} />
        ) : (
          <p className="text-sm text-[#58606a]">Choose a manager to find their games and box scores.</p>
        )}
      </div>
    </main>
  );
}
