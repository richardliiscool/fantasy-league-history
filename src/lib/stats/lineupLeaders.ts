import type { SeasonLineups, WeeklyNflTeams } from "../data/seasonLineups";

export function getNflTeamStarts(
  archive: SeasonLineups,
  weeklyTeams: WeeklyNflTeams,
  teamId: string,
) {
  const totals = new Map<string, number>();
  const countedStarts = new Set<string>();
  for (const { week, teams } of Object.values(archive.matchups)) {
    for (const { playerId } of teams[teamId]?.starters ?? []) {
      if (!playerId) continue;
      const nflTeam = weeklyTeams.players[playerId]?.[week]?.team;
      const key = `${week}:${playerId}`;
      if (!nflTeam || countedStarts.has(key)) continue;
      countedStarts.add(key);
      totals.set(nflTeam, (totals.get(nflTeam) ?? 0) + 1);
    }
  }

  return Array.from(totals, ([team, starts]) => ({
    team,
    starts,
    name: weeklyTeams.teamNames[team] ?? team,
  })).sort((a, b) => b.starts - a.starts || a.name.localeCompare(b.name));
}

export function getMostStarted(archive: SeasonLineups, teamId: string) {
  const totals = new Map<string, { starts: Set<number>; rostered: Set<number> }>();

  for (const { week, teams } of Object.values(archive.matchups)) {
    const lineup = teams[teamId];
    if (!lineup) continue;

    const starters = new Set(lineup.starters.map(({ playerId }) => playerId));
    const roster = new Set([...starters, ...lineup.nonStarters.map(({ playerId }) => playerId)]);
    for (const playerId of roster) {
      if (!playerId) continue;
      const total = totals.get(playerId) ?? { starts: new Set<number>(), rostered: new Set<number>() };
      total.rostered.add(week);
      if (starters.has(playerId)) total.starts.add(week);
      totals.set(playerId, total);
    }
  }

  return Array.from(totals, ([playerId, total]) => ({
    playerId,
    name: archive.players[playerId]?.name ?? playerId,
    position: archive.players[playerId]?.listedPosition,
    starts: total.starts.size,
    weeksRostered: total.rostered.size,
  }))
    .filter((player) => player.starts > 0)
    .sort((a, b) => b.starts - a.starts || a.name.localeCompare(b.name));
}

export function getMostTraveled(archive: SeasonLineups) {
  const histories = new Map<string, Map<number, Set<string>>>();
  for (const { week, teams } of Object.values(archive.matchups)) {
    for (const [teamId, lineup] of Object.entries(teams)) {
      for (const { playerId } of [...lineup.starters, ...lineup.nonStarters]) {
        if (!playerId) continue;
        const position = archive.players[playerId]?.listedPosition;
        if (position === "K" || position === "DEF") continue;
        const history = histories.get(playerId) ?? new Map<number, Set<string>>();
        const observedTeams = history.get(week) ?? new Set<string>();
        observedTeams.add(teamId);
        history.set(week, observedTeams);
        histories.set(playerId, history);
      }
    }
  }

  return Array.from(histories, ([playerId, history]) => {
    const teamRuns: string[] = [];
    for (const [, teams] of [...history].sort(([a], [b]) => a - b)) {
      if (teams.size !== 1) continue;
      const [teamId] = teams;
      if (teamRuns.at(-1) !== teamId) teamRuns.push(teamId);
    }
    return {
      playerId,
      name: archive.players[playerId]?.name ?? playerId,
      changes: teamRuns.length - 1,
      distinctTeams: new Set(teamRuns).size,
      teamRuns,
    };
  })
    .filter((player) => player.changes > 0)
    .sort((a, b) => b.changes - a.changes || b.distinctTeams - a.distinctTeams || a.name.localeCompare(b.name));
}
