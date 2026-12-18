import { featuredUniforms } from "../data/jerseyNumbers";
import type { ManagerProfile } from "./managerProfile";
import type { SeasonFinalStandingRow } from "./seasonProfile";
import { getFinishBadge } from "./seasonsIndexProfile";

export const awards = ["Gold", "Silver", "Bronze", "Last"] as const;
export type Award = typeof awards[number];

export function awardFor(finish: number | null): Award | null {
  const badge = finish === null ? null : getFinishBadge(finish);
  return badge === "💩" ? "Last" : badge;
}

export function trophyRoom(standings: SeasonFinalStandingRow[]) {
  const shared = standings.filter(row => row.finish === 1).length > 1;
  return standings.flatMap(row => {
    const award = awardFor(row.finish);
    if (!award) return [];
    const titles = {
      Gold: shared ? "Co-champion" : "Champion",
      Silver: "2nd place", Bronze: "3rd place", Last: "Last place",
    };
    return [{ ...row, award, title: titles[award] }];
  });
}

export type PlayerStart = { id: string; name: string; position: string | null; starts: number };

export type NflTeamStart = { name: string; team: string; starts: number };
type Starts = { players: PlayerStart[]; nflTeams: NflTeamStart[] };

// The career leaderboards already resolve player identities and team relocations.
function leaders<T extends { starts: number }>(rows: T[]) {
  const max = Math.max(0, ...rows.map(r => r.starts));
  return rows.filter(row => max > 0 && row.starts === max);
}

export function playerBanner(rows: Starts["players"] = []) {
  const players = leaders(rows);
  // Keep every tied leader on the card. The existing jersey prefers a
  // player over a D/ST, then follows the career leaderboard's order.
  const player = players.find(p => p.position !== "DEF") ?? players[0];
  const uniform = player && featuredUniforms[player.id];
  const signatureTeam = player?.position === "DEF" ? player.id.split(":")[1] : uniform?.team;
  return { players, player, signatureTeam, jerseyNumber: uniform?.number };
}

export function teamBanner(rows: NflTeamStart[] = []) {
  const teams = leaders(rows);
  // On a tie, match the pennant while keeping every leader in the caption.
  return { teams, bannerTeam: teams[0]?.team };
}

export function clubhouse(profile: ManagerProfile, starts?: Starts) {
  const timeline = profile.seasonSplits.map(({ seasonYear, finalFinish }) => ({
    year: seasonYear, finish: finalFinish, award: awardFor(finalFinish),
  })).sort((a, b) => a.year - b.year);
  const trophies = awards.map(award => ({
    award, years: timeline.filter(row => row.award === award).map(row => row.year),
  }));
  return {
    timeline, trophies,
    ...playerBanner(starts?.players),
    ...teamBanner(starts?.nflTeams),
  };
}
