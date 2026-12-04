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
    const {lineups,weeklyNflTeams} = year === 2025 ? {
      lineups:await read("reference/lineups/sleeper-2025.json"),
      weeklyNflTeams:await read("reference/lineups/nfl-teams-2025.json"),
    } : normalizeEspnLineups(await read(`reference/espn/raw/espn-${year}-season-lineups.json`),league.matchups.filter(m=>m.seasonId===id));
    archives.push({year,lineups,weeklyTeams:weeklyNflTeams});
  }
  await writeFile("src/lib/data/careerFunStats.json",JSON.stringify(buildCareerStats(league,archives))+"\n");
} finally {
  await server.close();
}
