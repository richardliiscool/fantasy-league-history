import Link from "next/link";
import type { ReactNode } from "react";
import type { getBenchSwapWins, getBiggestBenchRegrets } from "@/lib/stats/benchRegret";
import type { getMostStarted, getMostTraveled, getNflTeamStarts } from "@/lib/stats/lineupLeaders";

export function BenchSwapWins({
  games,
}: {
  games: ReturnType<typeof getBenchSwapWins>;
}) {
  const title = games.length === 1
    ? "1 Loss Flipped by a Bench Swap · 2025"
    : `${games.length} Losses Flipped by a Bench Swap · 2025`;

  return (
    <Leaderboard
      title={title}
      description="Potential wins using the best position-eligible swap per matchup. The opponent’s score stays the same."
      columns={["Matchup", "Opponent", "Swap", "Actual score", "With swap"]}
      rows={games.map((game) => ({
        id: game.matchupId,
        cells: [
          <Link
            key={game.matchupId}
            href={`/seasons/2025/matchups/${game.matchupId}`}
            className="text-[#2f6f50] underline underline-offset-4"
          >
            Week {game.swap.week}
          </Link>,
          game.opponentManagerName,
          `${game.swap.replacement} for ${game.swap.starter} (${game.swap.slot === "DEF" ? "D/ST" : game.swap.slot}, +${game.swap.gain.toFixed(2)})`,
          `${game.pointsFor.toFixed(2)} – ${game.pointsAgainst.toFixed(2)}`,
          `${game.revisedScore.toFixed(2)} – ${game.pointsAgainst.toFixed(2)}`,
        ],
      }))}
      empty="No recorded loss becomes a win with one eligible swap."
    />
  );
}

export function BiggestBenchRegrets({
  upgrades,
}: {
  upgrades: ReturnType<typeof getBiggestBenchRegrets>;
}) {
  return (
    <Leaderboard
      title="Biggest Bench Regret · 2025"
      description="Best potential one-player upgrade per matchup, based on Sleeper positions. Weekly snapshots group bench and IR together and omit lineup-lock status."
      columns={["Matchup", "Slot", "Potential replacement", "Actual starter", "Point gain"]}
      rows={upgrades.slice(0, 10).map((upgrade) => ({
        id: upgrade.matchupId,
        cells: [
          <Link
            key={upgrade.matchupId}
            href={`/seasons/2025/matchups/${upgrade.matchupId}`}
            className="text-[#2f6f50] underline underline-offset-4"
          >
            Week {upgrade.week}
          </Link>,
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
      title="Most Started NFL Teams · 2025"
      description="Starts by the player’s NFL team that week, including D/ST."
      columns={["NFL team", "Starts"]}
      rows={teams.slice(0, 10).map((team) => ({
        id: team.team,
        cells: [team.name, team.starts],
      }))}
      empty="No NFL team starts recorded for this manager in 2025."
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
      title="Most Started · 2025"
      description="Starts and weeks rostered across recorded Sleeper matchups."
      columns={["Player", "Pos", "Starts", "Weeks rostered"]}
      rows={players.slice(0, 10).map((player) => ({
        id: player.playerId,
        cells: [player.name, player.position ?? "—", player.starts, player.weeksRostered],
      }))}
      empty="No player starts recorded for this manager in 2025."
    />
  );
}

export function MostTraveled({
  players,
  managerNames,
}: {
  players: ReturnType<typeof getMostTraveled>;
  managerNames: ReadonlyMap<string, string>;
}) {
  return (
    <Leaderboard
      title="Most Traveled · 2025"
      description="Fantasy-team changes observed across recorded weekly lineups. Moves between snapshots can be missed."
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
      empty="No fantasy-team changes recorded in 2025."
    />
  );
}

function Leaderboard({
  title,
  description,
  columns,
  rows,
  empty,
}: {
  title: string;
  description: string;
  columns: string[];
  rows: { id: string; cells: ReactNode[] }[];
  empty: string;
}) {
  return (
    <section aria-label={title} className="overflow-hidden rounded-lg border border-[#d9dee4] bg-white shadow-sm">
      <div className="px-4 py-4">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-[#58606a]">{description}</p>
      </div>
      {rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#f8f9fb] text-[#58606a]">
              <tr>
                {columns.map((label) => (
                  <th scope="col" key={label} className="px-4 py-2 font-semibold">{label}</th>
                ))}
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
