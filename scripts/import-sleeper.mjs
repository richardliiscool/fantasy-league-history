import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { regularSeason } from "./sleeper-season.mjs";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const { values: args } = parseArgs({ options: {
  "league-id": { type:"string", default:process.env.SLEEPER_LEAGUE_ID },
  "from-cache": { type:"boolean" }, "fetch-only": { type:"boolean" },
  apply: { type:"boolean" },
}});
const id = args["league-id"];
if (!/^\d+$/.test(id)) throw Error("Pass --league-id <Sleeper league ID> or set SLEEPER_LEAGUE_ID.");
const read = async file => JSON.parse(await readFile(file,"utf8"));
const dir = "reference/sleeper/raw";
const cache = dir + "/regular-" + id + ".json";
const base = "https://api.sleeper.app/v1";
async function get(url, csv=false) {
  const response = await fetch(url,{signal:AbortSignal.timeout(60000)});
  if (!response.ok) throw Error(url + " returned " + response.status);
  return csv ? response.text() : response.json();
}

async function download() {
  const url = base+"/league/"+id;
  const league = await get(url);
  if (!Number.isInteger(league.settings?.start_week) || league.settings.start_week < 1) throw Error("Invalid league start");
  const end = league.settings.playoff_week_start - 1;
  if (league.league_id !== id || league.sport !== "nfl" || !Number.isInteger(end) ||
      end < 1 || end > 18 || !(league.settings.last_scored_leg >= end)) {
    throw Error("Regular season not verified complete. Nothing imported.");
  }
  const [rosters, users, bracket] = await Promise.all(["rosters","users","winners_bracket"].map(key=>get(url+"/"+key)));
  const matchups = {};
  for(let w=league.settings.start_week; w<=end; w++) matchups[w]=await get(url+"/matchups/"+w);
  const ids = new Set(Object.values(matchups).flatMap(rows=>rows.flatMap(r=>r.players)));
  const database = await get(base+"/players/nfl");
  const players = Object.fromEntries([...ids].map(pid=>{
    const p=database[pid];
    if(!p) throw Error("Unknown player "+pid);
    return [pid,{name:p.full_name,position:p.position,gsis:p.gsis_id?.trim()}];
  }));
  const year = Number(league.season);
  const source = "https://github.com/nflverse/nflverse-data/releases/download/weekly_rosters/roster_weekly_"+year+".csv";
  const csv = await get(source,true);
  const [header,...lines] = csv.trim().split(/\r?\n/);
  const fields = header.split(",");
  const gsis = new Map(Object.entries(players).filter(([,p])=>p.gsis).map(([pid,p])=>[p.gsis,pid]));
  const weekly = {};
  for (const line of lines) {
    const cells = line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
    const col = name => cells[fields.indexOf(name)]?.replace(/^"|"$/g,"");
    if (col("game_type") !== "REG" || Number(col("week"))>end) continue;
    const pid = ids.has(col("sleeper_id")) ? col("sleeper_id") : gsis.get(col("gsis_id"));
    if (!pid) continue;
    const n = col("jersey_number");
    (weekly[pid] ??= {})[col("week")] = {
      team: col("team"), source:"nflverse-weekly",
      number: n && Number.isInteger(+n) ? +n : undefined,
    };
  }
  const missing = new Set();
  for (const [week,rows] of Object.entries(matchups)) for(const row of rows) {
    for(const pid of row.players) if(players[pid].position!=="DEF" && !weekly[pid]?.[week]) missing.add(pid);
  }
  console.log("Weekly roster matches",Object.keys(weekly).length,"players needing supplemental lookups",missing.size);
  for(const pid of missing){
    const weeks = await get("https://api.sleeper.com/stats/nfl/player/"+pid+"?season_type=regular&season="+year+"&grouping=week");
    for(const [week,detail] of Object.entries(weeks??{})){
      if (detail?.team && +week<=end) (weekly[pid]??={})[week]??={team:detail.team,source:"sleeper-weekly"};
    }
  }
  return {league,rosters,users,bracket,matchups,players,weekly,source};
}
const input = args["from-cache"] ? await read(cache) : await download();
if(!args["from-cache"]){
  await mkdir(dir,{recursive:true});
  await writeFile(cache,JSON.stringify(input));
}
console.log("Sleeper",input.league.season,input.league.status,"regular season weeks",Object.keys(input.matchups).length);
if(args["fetch-only"]) process.exit(0);
const year=Number(input.league.season);
const owners=(await read("scripts/sleeper_manager_map.json")).ownerManagers[year];
const {teamNames}=await read("reference/lineups/nfl-teams-2025.json");
const {snapshot,lineups,nfl}=regularSeason(input,owners,teamNames);
const path="src/lib/data/sleeperRegular.json";
const current=await read(path);
if(current.season && (current.leagueId!==id || current.season.year!==year)) {
  throw Error("Archive the previous season with final standings before switching leagues.");
}
if (year<=2025 || snapshot.leagueId!==id) throw Error("Cannot overwrite an archived season or use a different league");
console.log(snapshot.teams.length,"verified teams,",snapshot.matchups.length,"matchups,",snapshot.season.playoffs.qualifiers.length,"playoff teams");
if(args.apply){
  await mkdir("reference/lineups",{recursive:true});
  const lineupsPath="reference/lineups/sleeper-"+year+".json";
  const teamsPath="reference/lineups/nfl-teams-"+year+".json";
  // Restore all five derived files together if the career rebuild fails.
  const previous=new Map();
  for (const file of [lineupsPath, teamsPath, path, "src/lib/data/careerFunStats.json", "src/lib/data/sleeperNumbers.json"]) {
    try { previous.set(file,await readFile(file)); }
    catch (error) {
      if (error.code!=="ENOENT") throw error;
      previous.set(file,null);
    }
  }
  try {
    await writeFile(lineupsPath,JSON.stringify(lineups)+"\n");
    await writeFile(teamsPath,JSON.stringify(nfl)+"\n");
    await writeFile(path,JSON.stringify(snapshot,null,2)+"\n");
    execFileSync(process.execPath,["scripts/generate-career-stats.mjs"],{stdio:"inherit"});
  } catch (error) {
    for (const [file,bytes] of previous) {
      if (bytes===null) await rm(file,{force:true});
      else await writeFile(file,bytes);
    }
    throw error;
  }
} else console.log("Validated only. Use --apply to update data and recalculate career stats.");
