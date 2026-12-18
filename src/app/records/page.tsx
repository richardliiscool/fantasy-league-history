import { SectionTabs } from "@/components/SectionTabs";
import type { Metadata } from "next";
import type { Query } from "@/lib/navigation";
import { RecordsDashboard } from "@/components/RecordsDashboard";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import { getManagerActivities } from "@/lib/stats/managerActivity";
import { getRecordsProfile } from "@/lib/stats/recordsProfile";

export const metadata: Metadata = {
  title: "Records | Fantasy League History",
};

export default async function RecordsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const profile = getRecordsProfile(historicalLeagueData);
  const managerActivities = getManagerActivities(historicalLeagueData);

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="vault-heading">
          <h1>Records</h1>
          <SectionTabs label="Record views" active="High scores" items={[
            ["High scores", "#scores"], ["Biggest margins", "#margins"],
            ["Closest games", "#closest"], ["Titles", "#titles"],
            ["Hall of Shame", "/clubhouse?view=shame"],
          ]} />
        </header>

        <RecordsDashboard
          query={await searchParams}
          profile={profile}
          managerActivities={managerActivities}
        />
      </div>
    </main>
  );
}
