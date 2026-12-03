import type { LeagueData } from "../domain/types";
import type { SeasonLineups, TeamLineup, WeeklyNflTeams } from "./seasonLineups";

type EspnPlayer = {
  espnPlayerId?: number;
  playerId?: string | null;
  name: string | null;
  position?: string | null;
  slot?: string | null;
  starter: boolean;
  points: number | null;
  reconstructed?: number | null;
  stats?: Record<string, [number, number]> | null;
  team?: string | null;
  teamEvidence?: string;
};

export type EspnSeasonArchive = {
  season: number;
  roundLineups?: {
    roundId: string;
    weeks: number[];
    appTeamId: string;
    espn: number;
    starterSum: number | null;
    roster: EspnPlayer[];
  }[];
  weeks: {
    week: number;
    matchups: {
      matchupId: string;
      teams: {
        appTeamId: string;
        espn: number | null;
        starterSum?: number | null;
        verification?: string;
        roundId?: string;
        roster: EspnPlayer[] | null;
      }[];
    }[];
  }[];
};

const dedicatedSlots = new Set(["QB", "RB", "WR", "TE", "K", "DEF"]);
const slotOrder = ["QB", "RB", "WR", "TE", "FLEX", "K", "DEF"];
const toSlot = (slot: string | null | undefined) => slot === "D/ST" ? "DEF" : slot ?? null;

export function normalizeEspnLineups(archive: EspnSeasonArchive, official: LeagueData["matchups"]) {
  const lineups: SeasonLineups = { players: {}, matchups: {} };
  const weeklyNflTeams: WeeklyNflTeams = { teamNames: {}, players: {} };
  const byMatchupId = new Map(official.map((matchup) => [matchup.id, matchup]));
  const conflictedTeams = new Set<string>();
  const roundsById = new Map(archive.roundLineups?.map((round) => [round.roundId, round]));
  const roundsByMatchup: NonNullable<SeasonLineups["roundsByMatchup"]> = {};

  for (const { week, matchups } of archive.weeks) {
    for (const matchup of matchups) {
      const officialMatchup = byMatchupId.get(matchup.matchupId);
      if (!officialMatchup || officialMatchup.weekId !== `week-${archive.season}-${week}`) continue;
      const teams: Record<string, TeamLineup> = {};
      for (const team of matchup.teams) {
        const score = officialMatchup.scores.find(({ teamId }) => teamId === team.appTeamId);
        if (!score) continue;
        const round = team.roundId ? roundsById.get(team.roundId) : undefined;
        if (round?.appTeamId === team.appTeamId) {
          const box = roundsByMatchup[matchup.matchupId] ??= { weeks: round.weeks, teams: {} };
          box.teams[team.appTeamId] = {
            starters: round.roster.map((player, slotIndex) => {
              const playerId = player.name ? getPlayerId(player, false) : null;
              if (playerId) lineups.players[playerId] ??= { name: player.name, listedPosition: toSlot(player.position) };
              return { playerId, slot: null, slotIndex, points: player.points };
            }),
            nonStarters: [],
            benchAvailable: false,
            archivedPoints: score.points,
            sourcePoints: round.espn,
            starterTotal: round.starterSum,
          };
        }
        if (!team.roster) continue;

        const starters: TeamLineup["starters"] = [];
        const nonStarters: TeamLineup["nonStarters"] = [];
        for (const player of team.roster) {
          const slot = toSlot(player.slot);
          const defense = player.position === "D/ST" || slot === "DEF" || player.name?.startsWith("@")
            || (player.team && !player.playerId && "sacks" in (player.stats ?? {}));
          const playerId = player.name ? getPlayerId(player, Boolean(defense)) : null;
          if (playerId && player.name) {
            const name = defense && player.name.startsWith("@") ? `${player.team ?? player.name.slice(1)} D/ST` : player.name;
            const position = defense ? "DEF" : toSlot(player.position)
              ?? (slot && dedicatedSlots.has(slot) ? slot : null);
            const previous = lineups.players[playerId];
            lineups.players[playerId] = { name: previous?.name ?? name, listedPosition: previous?.listedPosition ?? position };
            if (player.team) {
              const weeks = weeklyNflTeams.players[playerId] ??= {};
              const key = `${playerId}:${week}`;
              if (weeks[week] && weeks[week]?.team !== player.team) conflictedTeams.add(key);
              weeks[week] = conflictedTeams.has(key) ? null : { team: player.team, source: player.teamEvidence };
            }
          }
          const entry = { playerId, points: player.points, reconstructedPoints: player.reconstructed, scoringStats: player.stats, slot };
          if (player.starter) starters.push({ ...entry, slotIndex: starters.length });
          else if (playerId) nonStarters.push({ ...entry, playerId });
        }
        starters.sort((a, b) => slotOrder.indexOf(a.slot ?? "") - slotOrder.indexOf(b.slot ?? ""));
        teams[team.appTeamId] = {
          starters,
          nonStarters,
          benchAvailable: archive.season >= 2018,
          archivedPoints: score.points,
          sourcePoints: team.espn,
          starterTotal: team.starterSum,
          verification: team.verification,
        };
      }
      if (Object.keys(teams).length) {
        lineups.matchups[matchup.matchupId] = { week, gameType: officialMatchup.gameType, teams };
      }
    }
  }
  if (Object.keys(roundsByMatchup).length) lineups.roundsByMatchup = roundsByMatchup;
  return { lineups, weeklyNflTeams };
}

function getPlayerId(player: EspnPlayer, defense: boolean) {
  if (defense && player.team) return `def:${player.team}`;
  if (player.espnPlayerId !== undefined) return `espn:${player.espnPlayerId}`;
  if (player.playerId) return `gsis:${player.playerId}`;
  return `espn-name:${player.name}`;
}
