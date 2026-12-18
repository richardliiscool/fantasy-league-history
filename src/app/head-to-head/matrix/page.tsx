import { SectionTabs } from "@/components/SectionTabs";
import type { Metadata } from "next";
import { HeadToHeadMatrixDashboard } from "@/components/HeadToHeadMatrixDashboard";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import { getHeadToHeadMatrixProfile } from "@/lib/stats/headToHeadMatrixProfile";

export const metadata: Metadata = {
  title: "Head-to-Head Matrix | Fantasy League History",
};

export default function HeadToHeadMatrixPage() {
  const profile = getHeadToHeadMatrixProfile(historicalLeagueData);

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="vault-heading">
          <h1>Head-to-Head</h1>
          <SectionTabs label="Head-to-head views" active="Matrix" items={[
            ["Compare", "/head-to-head"], ["Matrix", "/head-to-head/matrix"],
          ]} />
        </header>

        <HeadToHeadMatrixDashboard profile={profile} />
      </div>
    </main>
  );
}
