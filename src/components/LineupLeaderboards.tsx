import Link from "next/link";
import type { ReactNode } from "react";
import type { getBenchSwapWins, getBiggestBenchRegrets } from "@/lib/stats/benchRegret";
import type { getMostStarted, getMostTraveled, getNflTeamStarts } from "@/lib/stats/lineupLeaders";

export function BenchSwapWins({
  games,
  winnerName,
  seasonYear,
}: {
  winnerName?: string;
  games: Pick<ReturnType<typeof getBenchSwapWins>[number], "matchupId" | "seasonYear" | "opponentManagerName" | "swap" | "pointsFor" | "pointsAgainst" | "revisedScore">[];
  seasonYear?: number;
}) {
  const title = winnerName ? `${games.length} ${games.length === 1 ? "Win" : "Wins"} an Opponent Could Have Flipped` : games.length === 1
    ? "1 Loss Flipped by a Bench Swap"
    : `${games.length} Losses Flipped by a Bench Swap`;

  return (
    <Leaderboard
      sectionId={winnerName ? "bench-swap-wins" : "bench-swap-losses"}
      title={title}
      description={winnerName ? `Scores show ${winnerName} first and the opponent second. Only the opponent makes a swap.` : "Potential wins using the best position-eligible swap per matchup. The opponent’s score stays the same."}
      columns={["Matchup", "Opponent", winnerName ? "Opponent’s swap (in for out)" : "Swap", "Actual score", "With swap"]}
      rows={games.map((game) => ({
        id: game.matchupId,
        cells: [
          <Link
            key={game.matchupId}
            href={`/seasons/${game.seasonYear}/matchups/${game.matchupId}`}
            className="text-[#2f6f50] underline underline-offset-4"
          >
            {seasonYear == null && `${game.seasonYear} · `}Week {game.swap.week}
          </Link>,
          game.opponentManagerName,
          `${game.swap.replacement} for ${game.swap.starter} (${game.swap.slot === "DEF" ? "D/ST" : game.swap.slot}, +${game.swap.gain.toFixed(2)})`,
          winnerName ? `${game.pointsAgainst.toFixed(2)} – ${game.pointsFor.toFixed(2)}` : `${game.pointsFor.toFixed(2)} – ${game.pointsAgainst.toFixed(2)}`,
          winnerName ? `${game.pointsAgainst.toFixed(2)} – ${game.revisedScore.toFixed(2)}` : `${game.revisedScore.toFixed(2)} – ${game.pointsAgainst.toFixed(2)}`,
        ],
      }))}
      empty={winnerName ? "No opponent could have flipped a recorded win with one eligible swap." : "No recorded loss becomes a win with one eligible swap."}
    />
  );
}

export function BiggestBenchRegrets({
  upgrades,
  seasonYear,
  showManager = false,
}: {
  upgrades: (ReturnType<typeof getBiggestBenchRegrets>[number] & {seasonYear?: number; managerId?: string; managerName?: string})[];
  seasonYear?: number;
  showManager?: boolean;
}) {
  return (
    <Leaderboard
      title="Biggest Bench Regrets"
      description={seasonYear === 2025
        ? "Best position-eligible swap per lineup. Sleeper groups bench and reserves together. Lineup-lock status is unavailable."
        : "Best position-eligible swap per lineup from recorded bench scores. Lineup-lock status is unavailable."}
      columns={["Matchup", ...(showManager ? ["Manager"] : []), "Slot", "Potential replacement", "Actual starter", "Point gain"]}
      rows={upgrades.slice(0, 10).map((upgrade) => ({
        id: [upgrade.managerId, upgrade.matchupId].join("/"),
        cells: [
          <Link
            key={upgrade.matchupId}
            href={`/seasons/${upgrade.seasonYear ?? seasonYear}/matchups/${upgrade.matchupId}`}
            className="text-[#2f6f50] underline underline-offset-4"
          >
            {seasonYear == null && `${upgrade.seasonYear} · `}Week {upgrade.week}
          </Link>,
          ...(showManager ? [upgrade.managerName] : []),
          upgrade.slot === "DEF" ? "D/ST" : upgrade.slot,
          `${upgrade.replacement} (${upgrade.replacementPoints.toFixed(2)})`,
          `${upgrade.starter} (${upgrade.starterPoints.toFixed(2)})`,
          `+${upgrade.gain.toFixed(2)}`,
        ],
      }))}
      empty="No position-eligible upgrades found in the recorded matchups."
    />
  );
}

export function MostStartedNflTeams({
  teams,
}: {
  teams: ReturnType<typeof getNflTeamStarts>;
}) {
  return (
    <Leaderboard
      title="Most Started NFL Teams"
      description="Counts each starter toward their NFL team that week, including D/ST. Starts with an unknown NFL team are excluded."
      columns={["NFL team", "Starts"]}
      rows={teams.slice(0, 10).map((team) => ({
        id: team.team,
        cells: [team.name, team.starts],
      }))}
      empty="No NFL team starts recorded for this manager and season."
    />
  );
}

export function MostStarted({
  players,
}: {
  players: ReturnType<typeof getMostStarted>;
}) {
  return (
    <Leaderboard
      title="Most Started Players"
      description="Starts and weeks rostered across recorded matchups."
      columns={["Player", "Pos", "Starts", "Weeks rostered"]}
      rows={players.slice(0, 10).map((player) => ({
        id: player.playerId,
        cells: [player.name, player.position ?? "—", player.starts, player.weeksRostered],
      }))}
      empty="No player starts recorded for this manager and season."
    />
  );
}

export function MostTraveled({
  seasonYear,
  players,
  managerNames,
}: {
  seasonYear: number;
  players: ReturnType<typeof getMostTraveled>;
  managerNames: ReadonlyMap<string, string>;
}) {
  return (
    <Leaderboard
      title={`Most Traveled · ${seasonYear}`}
      description="Fantasy-team changes observed across recorded weekly lineups. Kickers and team defenses are excluded. Moves between snapshots can be missed."
      columns={["Player", "Changes", "Unique teams", "Roster history"]}
      rows={players.slice(0, 10).map((player) => ({
        id: player.playerId,
        cells: [
          player.name,
          player.changes,
          player.distinctTeams,
          player.teamRuns.map((id) => managerNames.get(id) ?? id).join(" → "),
        ],
      }))}
      empty={`No fantasy-team changes recorded in ${seasonYear}.`}
    />
  );
}

export function Leaderboard({
  sectionId,
  title,
  description,
  columns,
  sortableHeaders,
  rows,
  empty,
}: {
  sectionId?: string;
  title: string;
  description: string;
  columns: string[];
  sortableHeaders?: Record<string, { href: string; direction?: "ascending" | "descending" }>;
  rows: { id: string; cells: ReactNode[] }[];
  empty: string;
}) {
  return (
    <section id={sectionId} aria-label={title} className="overflow-hidden rounded-lg border border-[#d9dee4] bg-white shadow-sm">
      <div className="px-4 py-4">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-[#58606a]">{description}</p>
      </div>
      {rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#f8f9fb] text-[#58606a]">
              <tr>
                {columns.map(label => {
                  const header = sortableHeaders?.[label];
                  return (
                    <th scope="col" key={label} aria-sort={header?.direction} className="px-4 py-2 font-semibold">
                      {header ? <a href={header.href} className="text-[#2f6f50] underline underline-offset-4">
                        {label} <span aria-hidden="true">{header.direction === "ascending" ? "↑" : header.direction === "descending" ? "↓" : "↕"}</span>
                      </a> : label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ id, cells }) => (
                <tr key={id} className="border-t border-[#e8ebef]">
                  <th scope="row" className="px-4 py-2 font-semibold">{cells[0]}</th>
                  {columns.slice(1).map((label, index) => (
                    <td key={label} className="px-4 py-2 tabular-nums text-[#424a53]">
                      {cells[index + 1]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-4 pb-4 text-sm text-[#58606a]">{empty}</p>
      )}
    </section>
  );
}
