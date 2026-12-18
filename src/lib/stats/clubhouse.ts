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

type Starts = {
  players: PlayerStart[];
  nflTeams: { name: string; team: string; starts: number }[];
};

// A player's signature franchise is a design choice, independent of the
// team in any particular box score. Keys are the career archive's player IDs.
const signatureTeams: Readonly<Record<string, string>> = {
  "WR:keenanallen": "LAC",
  "K:justintucker": "BAL",
  "QB:jalenhurts": "PHI",
  "WR:davanteadams": "GB",
  "RB:joemixon": "CIN",
  "RB:christianmccaffrey": "SF",
  "K:harrisonbutker": "KC",
  "WR:amaricooper": "DAL",
  "WR:courtlandsutton": "DEN",
  "TE:traviskelce": "KC",
  "WR:juliojones": "ATL",
  "QB:patrickmahomes": "KC",
  "WR:goldentate": "DET",
  "K:brandonmcmanus": "DEN",
  "QB:dakprescott": "DAL",
  "WR:demaryiusthomas": "DEN",
  "RB:markingram": "NO",
  "QB:jordanlove": "GB",
};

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
  const signatureTeam = player?.position === "DEF" ? player.id.split(":")[1] :
    player && signatureTeams[player.id];
  return { players, player, signatureTeam };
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
    teams: leaders(starts?.nflTeams ?? []),
  };
}
