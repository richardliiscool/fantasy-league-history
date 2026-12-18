import { expect, it } from "vitest";
import { regularSeason } from "./sleeper-season.mjs";

function sample() {
  const rows = [1,2].map(id => ({
    roster_id:id, matchup_id:1, starters:[String(id)], players:[String(id)],
    points:5, starters_points:[5], players_points:{[id]:5}, custom_points:id===1 ? 5.01 : null,
  }));
  return {
    league:{season:"2026",league_id:"111",status:"post_season",total_rosters:2,
      roster_positions:["QB"],settings:{start_week:1,last_scored_leg:1,playoff_week_start:2,
        playoff_teams:2,playoff_round_type:0}},
    users:[{user_id:"a",display_name:"B"},{user_id:"b",display_name:"A"}],
    rosters:[1,2].map(id=>({roster_id:id,owner_id:id===1?"a":"b",settings:{
      wins:id===1?1:0, losses:id===1?0:1, ties:0, fpts:5, fpts_decimal:id===1?1:0,
      fpts_against:5, fpts_against_decimal:id===2?1:0,
    }})),
    players:{1:{name:"Player A",position:"QB"},2:{name:"Player B",position:"QB"}},
    weekly:{1:{1:{team:"KC"}},2:{1:{team:"KC"}}},
    bracket:[{m:1,r:1,p:1,t1:1,t2:2}],
    matchups:{1:rows,2:rows},
  };
}
const parse = input => regularSeason(input,{a:"manager-a",b:"manager-b"},{KC:"Kansas City Chiefs"});

it("uses owner IDs and official overrides, excludes playoff rows and refreshes deterministically", () => {
  const data=sample();
  const result=parse(data);
  expect(result).toEqual(parse(data));
  expect(result.snapshot.matchups).toHaveLength(1);
  expect(result.snapshot.matchups[0].scores[0]).toEqual({teamId:"team-2026-a",points:5.01});
  expect(result.lineups.matchups["matchup-2026-w01-01"].teams["team-2026-a"].starterTotal).toBe(5);
});

it("refuses incomplete seasons, incorrect totals, ambiguous ownership and broken brackets", () => {
  for (const change of [
    d=>d.league.settings.last_scored_leg=0, d=>d.matchups[1].pop(),
    d=>d.rosters[0].owner_id="b", d=>d.rosters[0].settings.wins=0,
    d=>d.rosters[1].settings.fpts_against_decimal=2,
    d=>d.matchups[1][1].starters_points=[4], d=>d.bracket[0].t1=9,
  ]) {
    const data=sample();
    change(data);
    expect(()=>parse(data)).toThrow();
  }
});
