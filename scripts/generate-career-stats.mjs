import { createServer } from "vite";
import { writeFile } from "node:fs/promises";

// Run from the repository root after changing the historical lineup archives.
const server = await createServer({configFile:false,server:{middlewareMode:true},appType:"custom"});
try {
  const { historicalLeagueData: league } = await server.ssrLoadModule("/src/lib/data/historicalLeagueData.ts");
  const { normalizeEspnLineups } = await server.ssrLoadModule("/src/lib/data/espnSeasonLineups.ts");
  const { buildCareerStats } = await server.ssrLoadModule("/src/lib/stats/careerStats.ts");
  const { readFile } = await import("node:fs/promises");
  const read = async file => JSON.parse(await readFile(file,"utf8"));
  const archives = [];
  for (const {year,id} of league.seasons) {
    const {lineups,weeklyNflTeams} = year >= 2025 ? {
      lineups:await read(`reference/lineups/sleeper-${year}.json`),
      weeklyNflTeams:await read(`reference/lineups/nfl-teams-${year}.json`),
    } : normalizeEspnLineups(await read(`reference/espn/raw/espn-${year}-season-lineups.json`),league.matchups.filter(m=>m.seasonId===id));
    archives.push({year,lineups,weeklyTeams:weeklyNflTeams});
  }
  const career=buildCareerStats(league,archives);
  const numbers={};
  for(const {year,lineups,weeklyTeams} of archives){
    if (!league.seasons.find(s=>s.year===year)?.playoffs) continue;
    for (const [manager,stats] of Object.entries(career.managers)) {
      const team=league.teams.find(t=>t.managerId===manager && t.seasonId==="season-"+year);
      for(const game of stats.flips.filter(g=>g.seasonYear===year && g.swap.slot!=="DEF")){
        const lineup=lineups.matchups[game.matchupId].teams[team.id];
        const byName={};
        for(const [name,rows] of [[game.swap.starter,lineup.starters],[game.swap.replacement,lineup.nonStarters]]){
          const matches=rows.filter(p=>lineups.players[p.playerId]?.name===name);
          const number=weeklyTeams.players[matches[0]?.playerId]?.[game.weekNumber]?.number;
          if(matches.length!==1 || !Number.isInteger(number)) throw Error("Check weekly jersey for "+name+" in "+game.matchupId);
          byName[name]=number;
        }
        numbers[game.matchupId]=byName;
      }
    }
  }
  await writeFile("src/lib/data/sleeperNumbers.json",JSON.stringify(numbers,null,2)+"\n");
  await writeFile("src/lib/data/careerFunStats.json",JSON.stringify(career)+"\n");
} finally {
  await server.close();
}
