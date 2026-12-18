import { SectionTabs } from "@/components/SectionTabs";
import type { Metadata } from "next";
import { HeadToHeadDashboard } from "@/components/HeadToHeadDashboard";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import type { GameScope } from "@/lib/stats/gameFilters";
import { getHeadToHeadProfile } from "@/lib/stats/headToHeadProfile";

export const metadata: Metadata = {
  title: "Head-to-Head | Fantasy League History",
};

type HeadToHeadPageProps = {
  searchParams: Promise<{
    manager?: string | string[];
    opponent?: string | string[];
    scope?: string | string[];
    count?: string;
    sort?: string;
    direction?: string;
  }>;
};

export default async function HeadToHeadPage({
  searchParams,
}: HeadToHeadPageProps) {
  const profile = getHeadToHeadProfile(historicalLeagueData);
  const query = await searchParams;
  const initialFirstManagerId = getSingleQueryValue(query.manager);
  const initialSecondManagerId = getSingleQueryValue(query.opponent);
  const initialGameScope = getGameScopeQueryValue(query.scope);

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="vault-heading">
          <h1>Head-to-Head</h1>
          <SectionTabs label="Head-to-head views" active="Compare" items={[
            ["Compare", "/head-to-head"], ["Matrix", "/head-to-head/matrix"],
          ]} />
        </header>

        <HeadToHeadDashboard
          profile={profile}
          query={query}
          initialFirstManagerId={initialFirstManagerId}
          initialSecondManagerId={initialSecondManagerId}
          initialGameScope={initialGameScope}
        />
      </div>
    </main>
  );
}

function getSingleQueryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getGameScopeQueryValue(value: string | string[] | undefined) {
  const scope = getSingleQueryValue(value);

  return isGameScope(scope) ? scope : null;
}

function isGameScope(value: string | undefined): value is GameScope {
  return (
    value === "official" ||
    value === "regular" ||
    value === "playoff" ||
    value === "consolation"
  );
}
