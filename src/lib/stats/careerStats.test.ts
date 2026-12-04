import { expect, it } from "vitest";
import { historicalLeagueData as league } from "../data/historicalLeagueData";
import type { SeasonLineups } from "../data/seasonLineups";
import { buildCareerStats, rankBenchSwapLosses, rankOpponentBenchSwaps } from "./careerStats";

it("combines starts across provider IDs and relocations, without counting a redraft as a move", () => {
  const richard = "manager-richard-li";
  const seasons = [2024,2025].map(year => {
    const teams = league.teams.filter(t => t.seasonId === "season-"+year);
    const own = teams.find(t => t.managerId === richard)!;
    const other = teams.find(t => t.managerId !== richard)!;
    const id = year === 2024 ? "espn:1" : "23";
    const starter = {playerId:id,slot:"WR",slotIndex:0,points:12};
    const side = {starters:[starter],nonStarters:[]};
    const lineups: SeasonLineups = {
      players:{[id]:{name:"Test Player",listedPosition:"WR"}},
      matchups:{
        first:{week:1,teams:{[own.id]:side}},
        duplicate:{week:1,teams:{[own.id]:side}},
        next:{week:2,teams:{[year === 2024 ? other.id : own.id]:side}},
      },
    };
    const code = year === 2024 ? "OAK" : "LV";
    return {year,lineups,weeklyTeams:{teamNames:{LV:"Las Vegas Raiders"},players:{[id]:{1:{team:code},2:{team:code}}}}};
  });
  const stats = buildCareerStats(league,seasons);
  expect(stats.managers[richard].players).toMatchObject([{starts:3}]);
  expect(stats.managers[richard].nflTeams).toEqual([{team:"LV",name:"Las Vegas Raiders",starts:3}]);
  expect(stats.leagueStarts.all.players).toMatchObject([{name:"Test Player", starts:4}]);
  expect(stats.leagueStarts.all.nflTeams).toMatchObject([{team:"LV", starts:4}]);
  for (const year of [2024, 2025]) {
    expect(stats.leagueStarts.seasons[year].players).toMatchObject([{starts:2}]);
    expect(stats.leagueStarts.seasons[year].nflTeams).toMatchObject([{team:"LV", starts:2}]);
  }
  expect(stats.leagueStarts.seasons[2024].mostTraveled).toMatchObject([{changes:1, owners:2}]);
  expect(stats.leagueStarts.seasons[2025].mostTraveled).toEqual([]);
  expect(stats.mostTraveled).toMatchObject([{changes:1,owners:2}]);
});

it("ranks each manager's eligible bench swap even when both sides played the same matchup", () => {
  const year = 2025;
  const teams = league.teams.filter(t => t.seasonId === "season-2025").slice(0,2);
  const sides = Object.fromEntries(teams.map((team, index) => [team.id, {
    starters:[{playerId:"starter"+index, points:5, slot:"RB", slotIndex:0}],
    nonStarters:[{playerId:"bench"+index, points:15+index}],
  }]));
  const players = Object.fromEntries(["starter0","starter1","bench0","bench1"].map(id=>[id,{name:id,listedPosition:"RB"}]));
  const archive = {year, lineups:{players, matchups:{game:{week:1,teams:sides}}}, weeklyTeams:{teamNames:{},players:{}}};
  const {leagueStarts} = buildCareerStats(league,[archive]);
  const expected = [1,0].map(i=>({matchupId:"game", managerId:teams[i].managerId, gain:10+i, seasonYear:year}));
  expect(leagueStarts.seasons[year].regrets).toMatchObject(expected);
  expect(leagueStarts.all.regrets).toEqual(leagueStarts.seasons[year].regrets);
});

it("ranks distinct flippable games within the selected seasons and includes participating managers with zero", () => {
  const [first, second, early] = league.managers;
  const game = {seasonYear:2024, matchupId:"week-1"};
  const records: Parameters<typeof rankBenchSwapLosses>[1] = {
    [first.id]: {years:[2024,2025], eligibleLossesByYear:{2024:3,2025:1}, flips:[game, game, {...game, seasonYear:2025}]},
    [second.id]: {years:[2024], eligibleLossesByYear:{2024:0}, flips:[]},
    [early.id]: {years:[2016], eligibleLossesByYear:{}, flips:[]},
  };
  const managers = [early, second, first];
  expect(rankBenchSwapLosses(managers, records).map(row=>[row.managerId,row.count])).toEqual([[first.id,2],[second.id,0]]);
  expect(rankBenchSwapLosses(managers, records)).toMatchObject([{count:2,losses:4,percentage:50},{count:0,losses:0,percentage:null}]);
  expect(rankBenchSwapLosses(managers, records, 2025)).toMatchObject([{managerId:first.id,count:1,losses:1,percentage:100}]);
  expect(rankBenchSwapLosses(managers, records, 2016)).toEqual([]);
});

it("pools evaluated wins for the winning manager and filters them by season", () => {
  const [a,b] = league.managers;
  const records = {[a.id]:{years:[2024,2025]}, [b.id]:{years:[2024,2025]}};
  const games = [
    {year:2024,managerId:a.id,flippable:true},
    {year:2025,managerId:a.id,flippable:false},
    {year:2025,managerId:b.id,flippable:true},
  ];
  expect(rankOpponentBenchSwaps([a,b], records, games).find(r=>r.managerId===a.id))
    .toMatchObject({wins:2,count:1,percentage:50});
  expect(rankOpponentBenchSwaps([a,b], records, games, 2024)).toMatchObject([
    {managerId:a.id,wins:1,count:1,percentage:100},
    {managerId:b.id,wins:0,count:0,percentage:null},
  ]);
});
