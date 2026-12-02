import Link from "next/link";
import { notFound } from "next/navigation";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import {
  readSeasonLineups,
  type LineupPlayer,
  type SeasonLineups,
  type TeamLineup,
} from "@/lib/data/seasonLineups";
import {
  getSeasonProfile,
  type SeasonMatchupParticipant,
} from "@/lib/stats/seasonProfile";

export const metadata = { title: "Matchup Box Score | Fantasy League History" };

export default async function BoxScorePage({
  params,
}: {
  params: Promise<{ seasonYear: string; matchupId: string }>;
}) {
  const { seasonYear, matchupId } = await params;
  if (seasonYear !== "2025") notFound();

  const archive = await readSeasonLineups(Number(seasonYear));
  const matchup = getSeasonProfile(historicalLeagueData, Number(seasonYear))
    ?.matchups.find((game) => game.matchupId === matchupId);
  if (!archive || !matchup) notFound();

  const boxScore = archive.matchups[matchupId];
  if (!boxScore) notFound();

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href={`/seasons/${seasonYear}#matchups`}
          className="text-sm font-semibold text-[#2f6f50] underline underline-offset-4"
        >
          Back to {seasonYear} matchups
        </Link>
        <header className="mt-5 border-b border-[#d9dee4] pb-5">
          <p className="text-sm font-semibold capitalize text-[#58606a]">
            {seasonYear} · Week {matchup.weekNumber} · {matchup.gameType}
          </p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Matchup box score</h1>
        </header>
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
          {[matchup.first, matchup.second].map((team) => (
            <TeamBoxScore
              key={team.teamId}
              team={team}
              lineup={boxScore.teams[team.teamId]}
              players={archive.players}
            />
          ))}
        </div>
        <p className="mt-4 text-sm text-[#58606a]">
          Sleeper groups bench, IR, and taxi players together in historical matchups.
        </p>
      </div>
    </main>
  );
}

function TeamBoxScore({
  team,
  lineup,
  players,
}: {
  team: SeasonMatchupParticipant;
  lineup: TeamLineup | undefined;
  players: SeasonLineups["players"];
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-[#d9dee4] bg-white shadow-sm">
      <header className="flex items-start justify-between gap-4 border-b border-[#d9dee4] bg-[#eef5f1] p-4">
        <div>
          <h2 className="text-xl font-semibold">{team.teamName}</h2>
          <p className="text-sm text-[#58606a]">{team.managerName}</p>
        </div>
        <p className="text-2xl font-semibold tabular-nums">{team.points.toFixed(2)}</p>
      </header>
      {lineup ? (
        <>
          <LineupTable title="Starters" players={players} entries={lineup.starters} />
          <LineupTable title="Bench and reserves" players={players} entries={lineup.nonStarters} />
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
}: {
  title: string;
  entries: (LineupPlayer & { slot?: string; slotIndex?: number })[];
  players: SeasonLineups["players"];
}) {
  const showSlots = entries.some((entry) => entry.slot !== undefined);

  return (
    <table className="w-full border-collapse text-left text-sm">
      <caption className="px-4 pb-2 pt-4 text-left font-semibold">{title}</caption>
      <thead className="bg-[#f8f9fb] text-[#58606a]">
        <tr>
          {showSlots && <th scope="col" className="px-4 py-2">Slot</th>}
          <th scope="col" className="px-4 py-2">Player</th>
          <th scope="col" className="px-4 py-2">Pos</th>
          <th scope="col" className="px-4 py-2 text-right">Pts</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const player = entry.playerId ? players[entry.playerId] : undefined;
          return (
            <tr key={entry.slotIndex ?? entry.playerId} className="border-t border-[#e8ebef]">
              {showSlots && <td className="px-4 py-2 font-medium">{entry.slot}</td>}
              <td className="px-4 py-2">
                {player?.name ?? (entry.playerId ? "Unknown player" : "Empty slot")}
              </td>
              <td className="px-4 py-2 text-[#58606a]">{player?.listedPosition ?? "—"}</td>
              <td className="px-4 py-2 text-right tabular-nums">
                {entry.points?.toFixed(2) ?? "—"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
