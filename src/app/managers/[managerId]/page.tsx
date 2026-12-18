import { ManagerClubhouse } from "@/components/Clubhouse";
import { BoxScoreLink } from "@/components/BoxScoreLink";
import { SectionTabs } from "@/components/SectionTabs";
import type { Metadata } from "next";
import { comparisonUrl, type Query } from "@/lib/navigation";
import { notFound } from "next/navigation";
import { ManagerProfileTables } from "@/components/ManagerProfileTables";
import { ManagerSeasonBreakdownTable } from "@/components/ManagerSeasonBreakdownTable";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import {
  getManagerProfile,
  type ManagerRecordSummary,
  type ManagerStreak,
} from "@/lib/stats/managerProfile";

type ManagerPageProps = {
  searchParams: Promise<Query>;
  params: Promise<{
    managerId: string;
  }>;
};

export function generateStaticParams() {
  return historicalLeagueData.managers.map((manager) => ({
    managerId: manager.id,
  }));
}

export async function generateMetadata({
  params,
}: ManagerPageProps): Promise<Metadata> {
  const { managerId } = await params;
  const profile = getManagerProfile(historicalLeagueData, managerId);

  return {
    title: profile
      ? `${profile.managerName} | Fantasy League History`
      : "Manager | Fantasy League History",
  };
}

export default async function ManagerPage({ params, searchParams }: ManagerPageProps) {
  const { managerId } = await params;
  const profile = getManagerProfile(historicalLeagueData, managerId);

  if (!profile) {
    notFound();
  }

  const highlightCards = [
    {
      label: "Best Regular Season",
      value: profile.bestRegularSeason
        ? String(profile.bestRegularSeason.seasonYear)
        : "N/A",
      detail: profile.bestRegularSeason
        ? formatRecord(profile.bestRegularSeason.record)
        : "No season data",
    },
    {
      label: "Worst Regular Season",
      value: profile.worstRegularSeason
        ? String(profile.worstRegularSeason.seasonYear)
        : "N/A",
      detail: profile.worstRegularSeason
        ? formatRecord(profile.worstRegularSeason.record)
        : "No season data",
    },
    {
      label: "Highest Score",
      game: profile.records.highestScore,
      value: formatOptionalScore(profile.records.highestScore?.points),
      detail: profile.records.highestScore
        ? `${profile.records.highestScore.seasonYear} Week ${profile.records.highestScore.weekNumber} vs ${profile.records.highestScore.opponentManagerName}`
        : "No games logged",
    },
    {
      label: "Lowest Score",
      game: profile.records.lowestScore,
      value: formatOptionalScore(profile.records.lowestScore?.points),
      detail: profile.records.lowestScore
        ? `${profile.records.lowestScore.seasonYear} Week ${profile.records.lowestScore.weekNumber} vs ${profile.records.lowestScore.opponentManagerName}`
        : "No games logged",
    },
    {
      label: "Longest Win Streak",
      value: formatStreakLength(profile.longestWinningStreak),
      detail: formatStreakRange(profile.longestWinningStreak),
    },
    {
      label: "Longest Loss Streak",
      value: formatStreakLength(profile.longestLosingStreak),
      detail: formatStreakRange(profile.longestLosingStreak),
    },
  ];

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header id="profile" className="border-b border-[#d9dee4] pb-6">
          <SectionTabs label="Manager views" active="Profile" items={[
            ["Directory", "/managers"], ["Profile", "#profile"], ["Seasons", "#splits"],
            ["Opponent records", "#opponents"], ["Matchup history", "#matchup-history"],
            ["Compare", comparisonUrl(managerId)], ["Fun Stats", "/fun-stats?season=all&manager=" + managerId],
          ]} />
          <ManagerClubhouse profile={profile} />
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {highlightCards.map((card) => (
            <article
              key={card.label}
              className="rounded-lg border border-[#d9dee4] bg-white p-4 shadow-sm"
            >
              <p className="text-sm font-semibold text-[#58606a]">
                {card.label}
              </p>
              <p className="mt-2 text-3xl font-semibold text-[#17191f]">
                {card.value}
              </p>
              <p className="mt-2 min-h-10 text-sm leading-5 text-[#66707a]">
                {card.detail}
              </p>
              {card.game && <BoxScoreLink year={card.game.seasonYear} id={card.game.matchupId} from={"/managers/" + managerId} />}
            </article>
          ))}
        </section>

        <div id="splits"><ManagerSeasonBreakdownTable seasons={profile.seasonSplits} /></div>

        <ManagerProfileTables
          managerId={managerId}
          query={await searchParams}
          headToHead={profile.headToHead}
          games={profile.games}
        />
      </div>
    </main>
  );
}

function formatRecord(record: ManagerRecordSummary) {
  return `${record.wins}-${record.losses}${record.ties > 0 ? `-${record.ties}` : ""}`;
}

function formatOptionalScore(score: number | null | undefined) {
  return score === null || score === undefined ? "N/A" : score.toFixed(1);
}

function formatStreakLength(streak: ManagerStreak | null) {
  return streak ? String(streak.games) : "N/A";
}

function formatStreakRange(streak: ManagerStreak | null) {
  if (!streak) {
    return "No streak logged";
  }

  return `${streak.start.seasonYear} W${streak.start.weekNumber} to ${streak.end.seasonYear} W${streak.end.weekNumber}`;
}
