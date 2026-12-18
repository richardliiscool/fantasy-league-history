import { boxScoreReturn, type Query } from "@/lib/navigation";
import { comparisonUrl } from "@/lib/navigation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import { gameLogAudit } from "@/lib/data/gameLogAudit";
import {
  readSeasonLineups,
  readWeeklyNflTeams,
  type LineupPlayer,
  type SeasonLineups,
  type TeamLineup,
  type WeeklyNflTeams,
} from "@/lib/data/seasonLineups";
import {
  getSeasonProfile,
  type SeasonMatchupParticipant,
} from "@/lib/stats/seasonProfile";

export const metadata = { title: "Matchup Box Score | Fantasy League History" };

export default async function BoxScorePage({
  params,
  searchParams,
}: {
  searchParams: Promise<Query>;
  params: Promise<{ seasonYear: string; matchupId: string }>;
}) {
  const { seasonYear, matchupId } = await params;
  const matchup = getSeasonProfile(historicalLeagueData, Number(seasonYear))
    ?.matchups.find((game) => game.matchupId === matchupId);
  if (!matchup) notFound();
  const review = gameLogAudit.find(item => item.matchupId === matchupId);

  const [archive, nflTeams] = await Promise.all([
    readSeasonLineups(Number(seasonYear)),
    readWeeklyNflTeams(Number(seasonYear)),
  ]);
  const back = boxScoreReturn((await searchParams).from, matchup.seasonYear);
  const round = archive?.roundsByMatchup?.[matchupId];
  const boxScore = round ?? archive?.matchups[matchupId];
  const weekLabel = round ? `Weeks ${round.weeks.join("–")}` : `Week ${matchup.weekNumber}`;

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <nav className="section-tabs" data-box-week={matchup.weekNumber} aria-label="Box score views">
          <Link href={back.href} className="vault-action">Back to {back.label}</Link>
          <Link href={"/seasons/" + seasonYear + "#standings"}>{seasonYear} standings</Link>
          <Link href={"/matchups?season=" + seasonYear + "&week=" + matchup.weekNumber}>Week {matchup.weekNumber} games</Link>
          <Link href={comparisonUrl(matchup.first.managerId, matchup.second.managerId)}>Head-to-Head</Link>
        </nav>
        <header className="mt-5 border-b border-[#d9dee4] pb-5">
          <p className="text-sm font-semibold capitalize text-[#58606a]">
            {seasonYear} · {weekLabel} · {matchup.gameType}
          </p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Matchup box score</h1>
        </header>
        {review && (
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-[#c7dfd2] bg-[#eef5f1] px-4 py-3 text-sm">
            <span>{review.note ?? `${review.reason} using ESPN game ${review.espnGameId}.`}</span>
            <Link className="font-semibold text-[#235f44] underline" href={"/audit#row-" + review.source.rowNumber}>
              View original Game Log row {review.source.rowNumber}
            </Link>
          </div>
        )}
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
          {[matchup.first, matchup.second].map((team) => (
            <TeamBoxScore
              key={team.teamId}
              team={team}
              lineup={boxScore?.teams[team.teamId]}
              players={archive?.players ?? {}}
              nflTeams={round ? null : nflTeams}
              week={matchup.weekNumber}
              isRound={Boolean(round)}
            />
          ))}
        </div>
        {Number(seasonYear) >= 2025 && (
          <p className="mt-4 text-sm text-[#58606a]">
            Sleeper groups bench, IR, and taxi players together in historical matchups.
          </p>
        )}
      </div>
    </main>
  );
}

function TeamBoxScore({
  team,
  lineup,
  players,
  nflTeams,
  week,
  isRound,
}: {
  team: SeasonMatchupParticipant;
  lineup: TeamLineup | undefined;
  players: SeasonLineups["players"];
  nflTeams: WeeklyNflTeams | null;
  week: number;
  isRound: boolean;
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-[#d9dee4] bg-white shadow-sm">
      <header className="flex items-start justify-between gap-4 border-b border-[#d9dee4] bg-[#eef5f1] p-4">
        <div>
          <h2 className="text-xl font-semibold">{team.teamName}</h2>
          <Link href={"/managers/" + team.managerId} className="text-sm font-semibold text-[#235f44] hover:underline">{team.managerName}</Link>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tabular-nums">
            {(isRound ? lineup?.sourcePoints ?? team.points : team.points).toFixed(2)}
          </p>
          {isRound && <p className="text-sm text-[#58606a]">Weekly workbook average {team.points.toFixed(2)}</p>}
        </div>
      </header>
      {lineup ? (
        <>
          <LineupTable title={isRound ? "Archived round starters" : "Starters"} players={players} entries={lineup.starters} nflTeams={nflTeams} week={week} />
          {lineup.benchAvailable === false ? (
            <p className="p-4 text-sm text-[#58606a]">Weekly bench and reserve records are unavailable.</p>
          ) : (
            <LineupTable title="Bench and reserves" players={players} entries={lineup.nonStarters} nflTeams={nflTeams} week={week} />
          )}
          {!isRound && lineup.sourcePoints != null && lineup.sourcePoints !== team.points && (
            <p className="p-4 text-sm text-[#58606a]">
              Platform total {lineup.sourcePoints.toFixed(2)}. The score above comes from the league records.
            </p>
          )}
          {lineup.starterTotal != null && lineup.sourcePoints != null && lineup.starterTotal !== lineup.sourcePoints && (
            <p className="px-4 pb-4 text-sm text-[#58606a]">
              Archived starter sum {lineup.starterTotal.toFixed(2)}. Platform total {lineup.sourcePoints.toFixed(2)}.
            </p>
          )}
        </>
      ) : (
        <p className="p-4 text-sm text-[#58606a]">Lineup unavailable.</p>
      )}
    </section>
  );
}

function LineupTable({
  title,
  entries,
  players,
  nflTeams,
  week,
}: {
  title: string;
  entries: (LineupPlayer & { slotIndex?: number })[];
  players: SeasonLineups["players"];
  nflTeams: WeeklyNflTeams | null;
  week: number;
}) {
  const showSlots = entries.some((entry) => entry.slot != null);

  return (
    <div className="overflow-x-auto">
    <table className="w-full border-collapse text-left text-sm">
      <caption className="px-4 pb-2 pt-4 text-left font-semibold">{title}</caption>
      <thead className="bg-[#f8f9fb] text-[#58606a]">
        <tr>
          {showSlots && <th scope="col" className="px-2 py-2 sm:px-4">Slot</th>}
          <th scope="col" className="px-2 py-2 sm:px-4">Player</th>
          <th scope="col" className="px-2 py-2 sm:px-4">Pos</th>
          {nflTeams && <th scope="col" className="px-2 py-2 sm:px-4">NFL</th>}
          <th scope="col" className="px-2 py-2 sm:px-4 text-right">Pts</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const player = entry.playerId ? players[entry.playerId] : undefined;
          const nflTeam = entry.playerId ? nflTeams?.players[entry.playerId]?.[week]?.team : undefined;
          return (
            <tr key={entry.slotIndex ?? entry.playerId} className="border-t border-[#e8ebef]">
              {showSlots && <td className="px-2 py-2 sm:px-4 font-medium">{formatPosition(entry.slot)}</td>}
              <td className="px-2 py-2 sm:px-4">
                {player?.name ?? (entry.playerId ? "Unknown player" : "Empty slot")}
              </td>
              <td className="px-2 py-2 sm:px-4 text-[#58606a]">{formatPosition(player?.listedPosition)}</td>
              {nflTeams && <td className="px-2 py-2 sm:px-4 text-[#58606a]">{nflTeam ?? "—"}</td>}
              <td className="px-2 py-2 sm:px-4 text-right tabular-nums">
                {entry.points?.toFixed(2) ?? "—"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
    </div>
  );
}

function formatPosition(position: string | null | undefined) {
  return position === "DEF" ? "D/ST" : position ?? "—";
}
