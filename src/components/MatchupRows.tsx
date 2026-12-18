import Link from "next/link";
import type { SeasonMatchupSummary } from "@/lib/stats/seasonProfile";
import { BoxScoreLink } from "./BoxScoreLink";
import { ManagerLink } from "./ManagerLink";

export function MatchupRows({ games, activeIds, championships = false }: {
  games: SeasonMatchupSummary[];
  activeIds: string[];
  championships?: boolean;
}) {
  return (
    <ul aria-label="Matchups" className="vault-panel">
      {games.length === 0 && <li className="p-5">No games match these filters.</li>}
      {games.map(game => {
        const title = championships || game.finalSeedingRank === 1;
        return (
          <li className="vault-game" key={game.matchupId}>
            <div className="text-sm">
              <Link className="font-semibold text-[#235f44] hover:underline" href={`/seasons/${game.seasonYear}`}>
                {game.seasonYear}
              </Link> · Week {game.weekNumber}
              <div className="mt-1">
                {title ? <span className="rounded bg-[#fff3d3] px-2 py-1 font-semibold text-[#785312]">Championship</span>
                  : <span className="capitalize">{game.gameType}{game.isFinalSeedingGame && " · Final seeding"}</span>}
              </div>
              <p className="mt-1 text-xs text-[#54615e]">
                {game.winner ? `${game.winner.managerName} by ${game.margin.toFixed(2)}` : "Tie"}
              </p>
            </div>
            <div className="vault-sides">
              {[game.first, game.second].map(team => (
                <div key={team.teamId} className="vault-team">
                  <strong className={game.winner?.teamId === team.teamId ? "text-[#236146]" : ""}>
                    {team.points.toFixed(2)}
                  </strong>
                  <div>
                    <ManagerLink managerId={team.managerId} managerName={team.managerName}
                      isActive={activeIds.includes(team.managerId)} showInactiveBadge={false} />
                    <small>{team.teamName}</small>
                  </div>
                </div>
              ))}
            </div>
            <BoxScoreLink year={game.seasonYear} id={game.matchupId}
              label={`Box score for ${game.first.managerName} vs ${game.second.managerName}, ${game.seasonYear} week ${game.weekNumber}`} />
          </li>
        );
      })}
    </ul>
  );
}
