import { ClubhouseDashboard } from "@/components/clubhouse/Dashboard";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import career from "@/lib/data/careerFunStats.json";
import { buildClubhouse } from "@/lib/stats/clubhouseGames";
import type { Query } from "@/lib/navigation";
import "./features.css";

export const metadata = { title: "Clubhouse | League Vault" };

const book = buildClubhouse(historicalLeagueData, career.managers);

export default async function ClubhousePage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const initial = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") initial.set(key, value);
  }
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      <ClubhouseDashboard book={book} initial={initial.toString()} />
    </main>
  );
}
