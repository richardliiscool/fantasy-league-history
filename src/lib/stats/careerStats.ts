import type { LeagueData } from "../domain/types";
import type { SeasonLineups, WeeklyNflTeams } from "../data/seasonLineups";
import { getMostStarted, getMostTraveled, getNflTeamStarts } from "./lineupLeaders";
import { getManagerProfile } from "./managerProfile";
import { getBenchSwapWins, getBiggestBenchRegrets } from "./benchRegret";

const aliases: Record<string, string> = {
  ARZ: "ARI", BLT: "BAL", HST: "HOU", LA: "LAR", SL: "LAR", STL: "LAR", OAK: "LV", SD: "LAC",
};

export function franchise(code: string) {
  return aliases[code] ?? code;
}

type Player = SeasonLineups["players"][string];
function playerKey(id: string, player: Player) {
  if (player.listedPosition === "DEF") return "def:" + franchise(id.replace(/^def:/, ""));
  if (!player.name || !player.listedPosition) return id;
  const name = player.name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return player.listedPosition + ":" + name;
}

type Archive = { year: number; lineups: SeasonLineups; weeklyTeams: WeeklyNflTeams };
function startTotals() {
  return {
    teams: new Map<string, number>(),
    players: new Map<string, {name: string; position: string | null; starts: number}>(),
  };
}

function rankStarts(totals: ReturnType<typeof startTotals>, names: Record<string, string>) {
  const byStarts = (a: {starts: number; name: string}, b: {starts: number; name: string}) =>
    b.starts - a.starts || a.name.localeCompare(b.name);
  return {
    nflTeams: Array.from(totals.teams, ([team, starts]) => ({team, starts, name: names[team] ?? team}))
      .sort(byStarts).slice(0, 10),
    players: Array.from(totals.players, ([id, player]) => ({id, ...player})).sort(byStarts).slice(0, 10),
  };
}

type ManagerFlips = {
  eligibleLossesByYear: Record<number, number>;
  years: number[];
  flips: {seasonYear: number; matchupId: string}[];
};

export function rankBenchSwapLosses(
  managers: LeagueData["managers"],
  records: Record<string, ManagerFlips>,
  year?: number,
) {
  return managers.flatMap(({id, displayName}) => {
    const record = records[id];
    if (!record?.years.some(y => y >= 2018 && (year === undefined || y === year))) return [];
    const games = record.flips.filter(game => year === undefined || game.seasonYear === year);
    const count = new Set(games.map(game => game.seasonYear + "/" + game.matchupId)).size;
    const losses = year === undefined
      ? Object.values(record.eligibleLossesByYear).reduce((sum, losses) => sum + losses, 0)
      : record.eligibleLossesByYear[year] ?? 0;
    return [{managerId:id, managerName:displayName, count, losses, percentage:losses ? 100 * count / losses : null}];
  }).sort((a, b) => b.count - a.count || a.managerName.localeCompare(b.managerName));
}

type EvaluatedWin = {year:number; managerId:string; flippable:boolean};

export function rankOpponentBenchSwaps(
  managers: LeagueData["managers"], records: Record<string, {years:number[]}>,
  games: EvaluatedWin[], year?: number,
) {
  const totals = new Map<string, {wins:number; count:number}>();
  for (const game of games) {
    if (year !== undefined && game.year !== year) continue;
    const total = totals.get(game.managerId) ?? {wins:0, count:0};
    total.wins++;
    if (game.flippable) total.count++;
    totals.set(game.managerId, total);
  }
  return managers.flatMap(({id, displayName}) => {
    if (!records[id]?.years.some(y => y >= 2018 && (year === undefined || year === y))) return [];
    const {count, wins} = totals.get(id) ?? {count:0, wins:0};
    return [{managerId:id, managerName:displayName, count, wins, percentage:wins ? 100 * count / wins : null}];
  }).sort((a,b) => b.count-a.count || a.managerName.localeCompare(b.managerName));
}

export function buildCareerStats(league: LeagueData, archives: Archive[]) {
  const ordered = [...archives].sort((a,b) => a.year - b.year);
  const names = Object.assign({}, ...ordered.map(a => a.weeklyTeams.teamNames)) as Record<string,string>;
  const ambiguous = new Set<string>();
  for (const { lineups } of ordered) {
    const seen = new Set<string>();
    for (const [id, player] of Object.entries(lineups.players)) {
      const key = playerKey(id, player);
      if (seen.has(key) && player.listedPosition !== "DEF") ambiguous.add(key);
      seen.add(key);
    }
  }
  const defenses = new Map(Object.entries(names).map(([code, name]) => [name.split(" ").at(-1), code]));
  defenses.set("Redskins", "WAS");
  const teamHistory = new Map<string, Set<string>>();
  for (const {lineups, weeklyTeams} of ordered) {
    for (const [id, player] of Object.entries(lineups.players)) {
      if (!ambiguous.has(playerKey(id,player))) continue;
      const teams = teamHistory.get(id) ?? new Set<string>();
      for (const week of Object.values(weeklyTeams.players[id] ?? {})) {
        if (week?.team) teams.add(franchise(week.team));
      }
      teamHistory.set(id,teams);
    }
  }
  function identity(id: string, player: Player) {
    if (player.listedPosition === "DEF" && id.startsWith("espn:")) {
      const team = defenses.get(player.name?.replace(/ D\/ST$/, ""));
      if (team) return "def:" + team;
    }
    const key = playerKey(id, player);
    if (!ambiguous.has(key)) return key;
    const teams = teamHistory.get(id);
    return teams?.size === 1 ? key + ":" + [...teams][0] : id;
  }

  const movesByYear = new Map<number, {id:string; name:string; changes:number; owners:number}[]>();
  type LeagueRegret = ReturnType<typeof getBiggestBenchRegrets>[number] & {
    seasonYear: number; managerId: string; managerName: string;
  };
  const leagueRegrets: LeagueRegret[] = [];
  function topRegrets(rows: LeagueRegret[]) {
    return rows.sort((a,b) => b.gain-a.gain || b.seasonYear-a.seasonYear || a.week-b.week ||
      a.matchupId.localeCompare(b.matchupId) || a.managerId.localeCompare(b.managerId)).slice(0,10);
  }
  const travelers = new Map<string, {name: string; changes: number; managers: Set<string>}>();
  for (const {year,lineups} of ordered.filter(a => a.year >= 2018)) {
    const teams = new Map(league.teams.filter(t => t.seasonId === "season-"+year).map(t => [t.id,t.managerId]));
    for (const matchup of Object.values(lineups.matchups)) {
      for (const [teamId, lineup] of Object.entries(matchup.teams)) {
        const manager = teams.get(teamId);
        if (!manager) continue;
        for (const {playerId} of [...lineup.starters,...lineup.nonStarters]) {
          if (!playerId || !lineups.players[playerId]) continue;
          const player = lineups.players[playerId];
          const key = identity(playerId,player);
          let entry = travelers.get(key);
          if (!entry) {
            entry = {name:player.name ?? playerId, changes:0, managers:new Set()};
            travelers.set(key,entry);
          }
          entry.managers.add(manager);
        }
      }
    }
    const moves = getMostTraveled(lineups);
    movesByYear.set(year, moves.slice(0,10).map(row => ({
      id:row.playerId, name:row.name, changes:row.changes, owners:row.distinctTeams,
    })));
    for (const row of moves) {
      const entry = travelers.get(identity(row.playerId,lineups.players[row.playerId]));
      if (entry) entry.changes += row.changes;
    }
  }
  const mostTraveled = Array.from(travelers, ([id, p]) => ({id,name:p.name,changes:p.changes,owners:p.managers.size}))
    .filter(p=>p.changes>0).sort((a,b)=>b.changes-a.changes || b.owners-a.owners || a.name.localeCompare(b.name)).slice(0,10);

  const allYears = startTotals();
  const seasons = new Map(ordered.map(({year}) => [year, startTotals()]));

  const evaluatedWins = new Map<string, EvaluatedWin>();
  const managers = Object.fromEntries(league.managers.map(manager => {
    const games = getManagerProfile(league,manager.id)?.games ?? [];
    const career = startTotals();
    const regrets: (ReturnType<typeof getBiggestBenchRegrets>[number] & {seasonYear:number})[] = [];
    const eligibleLossesByYear: Record<number, number> = {};
    const flips: ReturnType<typeof getBenchSwapWins> = [];
    const years: number[] = [];
    for (const {year,lineups,weeklyTeams} of ordered) {
      const team = league.teams.find(t=>t.managerId===manager.id && t.seasonId==="season-"+year);
      if (!team) continue;
      years.push(year);
      const scopes = [career, seasons.get(year)!, allYears];
      for (const row of getNflTeamStarts(lineups,weeklyTeams,team.id)) {
        const key = franchise(row.team);
        for (const {teams} of scopes) teams.set(key, (teams.get(key) ?? 0) + row.starts);
      }
      for (const row of getMostStarted(lineups,team.id)) {
        const player = lineups.players[row.playerId];
        if (!player) continue;
        const key = identity(row.playerId,player);
        for (const {players} of scopes) {
          const starts = (players.get(key)?.starts ?? 0) + row.starts;
          players.set(key, { name: row.name, position: player.listedPosition, starts });
        }
      }
      if (year < 2018) continue;
      const upgrades = getBiggestBenchRegrets(lineups,team.id);
      const weeklyRegrets = upgrades.map(swap => ({...swap, seasonYear:year}));
      regrets.push(...weeklyRegrets);
      leagueRegrets.push(...weeklyRegrets.map(swap => ({...swap, managerId:manager.id, managerName:manager.displayName})));
      const comparable = games.filter(game=>{
        const matchup=lineups.matchups[game.matchupId];
        if (game.seasonYear !== year || game.outcome !== "loss" || !matchup?.teams[team.id] || matchup.teams[team.id].benchAvailable === false) return false;
        const sides=Object.values(matchup.teams);
        return sides.length===2 && sides.every(t=>t.sourcePoints!=null && t.sourcePoints===t.archivedPoints);
      });
      eligibleLossesByYear[year] = new Set(comparable.map(game => game.matchupId)).size;
      const swappedWins = getBenchSwapWins(upgrades, comparable, year);
      flips.push(...swappedWins);
      const flipped = new Set(swappedWins.map(game => game.matchupId));
      for (const game of comparable) {
        evaluatedWins.set(year + "/" + game.matchupId, {
          year, managerId:game.opponentManagerId, flippable:flipped.has(game.matchupId),
        });
      }
    }
    return [manager.id,{
      years, eligibleLossesByYear,
      ...rankStarts(career, names),
      regrets:regrets.sort((a,b)=>b.gain-a.gain || b.seasonYear-a.seasonYear || a.week-b.week).slice(0,10),
      flips:flips.sort((a,b)=>b.seasonYear-a.seasonYear || a.swap.week-b.swap.week),
    }] as const;
  }));
  const wins = Array.from(evaluatedWins.values());
  const leagueStarts = {
    all: {...rankStarts(allYears, names), regrets:topRegrets([...leagueRegrets]), winLeaders:rankOpponentBenchSwaps(league.managers, managers, wins), flipLeaders:rankBenchSwapLosses(league.managers, managers), mostTraveled},
    seasons: Object.fromEntries(Array.from(seasons, ([year, totals]) => [year, {
      ...rankStarts(totals, names), regrets:topRegrets(leagueRegrets.filter(row=>row.seasonYear===year)),
      mostTraveled:movesByYear.get(year) ?? [],
      winLeaders:rankOpponentBenchSwaps(league.managers, managers, wins, year),
      flipLeaders:rankBenchSwapLosses(league.managers, managers, year),
    }])),
  };
  return {managers, mostTraveled, leagueStarts};
}
