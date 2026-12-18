import assert from "node:assert/strict";

const pad = n => String(n).padStart(2,"0");
function cents(value) {
  assert(Number.isFinite(value), "Missing or non-numeric score");
  return Math.round(value*100);
}

// Keep a running bracket separate from scored games. In particular a bye is
// evidence of qualification, never a win, and placement games aren't titles.
function championshipPath(bracket, teams, settings) {
  const final = bracket.find(g=>g.p===1);
  assert(final && settings.playoff_round_type===0, "Expected a single-week championship bracket");
  const path = [];
  const seen = new Set();
  function visit(game) {
    assert(game && !seen.has(game.m),"Missing or repeated bracket match");
    seen.add(game.m);
    function side(key) {
      const from=game[key+"_from"]?.w;
      if (from) {
        const prior=bracket.find(g=>g.m===from);
        assert(prior && prior.r < game.r,"Invalid bracket connection");
        visit(prior);
      }
      const managerId = teams.get(game[key])?.managerId;
      assert(managerId || from,"Bracket participant is unmapped");
      return {managerId, from};
    }
    const first=side("t1"), second=side("t2");
    const winner=teams.get(game.w)?.managerId;
    if (game.w) assert(winner && [first.managerId,second.managerId].includes(winner),"Unexpected bracket winner");
    path.push({id:game.m,round:game.r,week:settings.playoff_week_start+game.r-1,first,second,winner});
  }
  visit(final);
  const qualifiers=path.flatMap(g=>[g.first,g.second]).filter(s=>!s.from).map(s=>s.managerId);
  assert.equal(new Set(qualifiers).size,settings.playoff_teams,"Incomplete playoff field");
  assert.equal(qualifiers.length,settings.playoff_teams,"Repeated qualifier");
  const placements = bracket.filter(g=>g.p>1).map(g=>{
    const side = key => {
      const managerId=teams.get(g[key])?.managerId;
      const from=g[key+"_from"]?.l;
      assert(managerId || seen.has(from),"Invalid placement game source");
      return {managerId,from};
    };
    return {id:g.m,place:g.p,week:settings.playoff_week_start+g.r-1,first:side("t1"),second:side("t2")};
  });
  return {qualifiers, placements, games:path.sort((a,b)=>a.round-b.round || a.id-b.id)};
}

export function regularSeason(input, owners, teamNames) {
  const {league,users,rosters,bracket,players,weekly}=input;
  const year=Number(league.season), seasonId="season-"+year;
  const {settings:s,league_id:leagueId}=league;
  assert(owners && Number.isInteger(year), "Add manager ownership for this season before importing");
  assert(["post_season","in_season"].includes(league.status) && s.last_scored_leg>=s.playoff_week_start-1 &&
    s.start_week>=1 && s.playoff_week_start>s.start_week && s.playoff_week_start<=19,
    "Use only after regular-season scoring and before final placements");
  assert.equal(rosters.length,league.total_rosters);
  const teams = new Map();
  const totals = new Map();
  for(const r of rosters){
    const managerId=owners[r.owner_id];
    const u=users.find(u=>u.user_id===r.owner_id);
    const name=[r.metadata?.team_name,r.metadata?.nickname,u?.metadata?.team_name,u?.display_name]
      .find(n=>typeof n==="string" && n.trim());
    assert(managerId && name && !teams.has(r.roster_id),"Missing owner or duplicate roster "+r.roster_id);
    const id="team-"+year+"-"+managerId.replace(/^manager-/,"");
    teams.set(r.roster_id,{id,managerId,seasonId,name:name.trim()});
    totals.set(r.roster_id,{wins:0,losses:0,ties:0,pf:0,pa:0});
  }
  assert.equal(new Set([...teams.values()].map(t=>t.managerId)).size,rosters.length,"Duplicate manager");
  const playoffs=championshipPath(bracket,teams,s);
  const season={id:seasonId,year,label:year+" Season",playoffs};
  const rawFile="regular-"+leagueId+".json";
  const lineups={season:year,leagueId,players:{},matchups:{}};
  const nfl={season:year,teamNames,players:{},sourceUrls:{nflverse:input.source}};
  const slots=league.roster_positions.filter(slot=>!["BN","IR","TAXI"].includes(slot));
  const matchups=[],weeks=[];
  for(let week=s.start_week;week<s.playoff_week_start;week++){
    const weekId="week-"+year+"-"+week;
    weeks.push({id:weekId,seasonId,number:week,label:"Week "+week});
    const rows=input.matchups[week], groups=new Map();
    assert.equal(rows?.length,teams.size,"Missing rows for week "+week);
    assert.equal(new Set(rows.map(r=>r.roster_id)).size,teams.size,"Duplicate weekly roster");
    for(const row of rows) {
      assert(teams.has(row.roster_id) && Number.isInteger(row.matchup_id) && row.matchup_id>0,"Invalid matchup");
      if(!groups.has(row.matchup_id)) groups.set(row.matchup_id,[]);
      groups.get(row.matchup_id).push(row);
    }
    for(const [key,pair] of [...groups].sort(([a],[b])=>a-b)){
      assert.equal(pair.length,2,"Unpaired matchup");
      const id="matchup-"+year+"-w"+pad(week)+"-"+pad(key);
      const entry={week,gameType:"regular",sourceMatchupId:key,
        sourceUrl:"https://api.sleeper.app/v1/league/"+leagueId+"/matchups/"+week,teams:{}};
      const scores=pair.sort((a,b)=>a.roster_id-b.roster_id).map((r,i)=>{
        const teamId=teams.get(r.roster_id).id;
        const points=cents(r.custom_points??r.points), against=cents(pair[1-i].custom_points??pair[1-i].points);
        const total=totals.get(r.roster_id);
        total[points===against?"ties":points>against?"wins":"losses"]++;
        total.pf+=points; total.pa+=against;
        assert.equal(r.starters.length,slots.length,"Review incomplete starters for "+id);
        assert.equal(r.starters_points.length,slots.length);
        assert.equal(new Set(r.starters).size,slots.length);
        assert(r.starters.every(p=>r.players.includes(p)),"Missing starter "+id);
        for(const pid of r.players){
          const p=players[pid], defense=p.position==="DEF";
          const name=defense?teamNames[pid]:p.name;
          assert(name && p.position,"Missing player identity "+pid);
          lineups.players[pid]={name,listedPosition:p.position};
          const info=defense ? {team:pid,source:"defense"} : weekly[pid]?.[week];
          const team=info?.team==="LA"?"LAR":info?.team;
          if(r.starters.includes(pid)) assert(teamNames[team],"Missing weekly team "+pid+" week "+week);
          (nfl.players[pid]??={})[week]=teamNames[team]?{...info,team}:null;
        }
        const starters=r.starters.map((playerId,slotIndex)=>({
          playerId,slot:slots[slotIndex],slotIndex,points:cents(r.starters_points[slotIndex])/100,
        }));
        const starterTotal=starters.reduce((sum,p)=>sum+cents(p.points),0);
        assert.equal(starterTotal,cents(r.points),"Starter sum differs from Sleeper "+id);
        const nonStarters=r.players.filter(pid=>!r.starters.includes(pid))
          .map(playerId=>({playerId,points:cents(r.players_points[playerId])/100}));
        entry.teams[teamId]={rosterId:r.roster_id,archivedPoints:points/100,sourcePoints:points/100,
          starterTotal:starterTotal/100,starters,nonStarters};
        return {teamId,points:points/100};
      });
      lineups.matchups[id]=entry;
      matchups.push({id,seasonId,weekId,gameType:"regular",isFinalSeedingGame:false,
        source:{workbook:rawFile,sheet:"matchups",rowNumber:week*100+key},scores});
    }
  }
  for (const {roster_id,settings:r} of rosters){
    assert.deepEqual(totals.get(roster_id),{
      wins:r.wins,losses:r.losses,ties:r.ties,pf:r.fpts*100+(r.fpts_decimal??0),
      pa:r.fpts_against*100+(r.fpts_against_decimal??0),
    },"Record or points mismatch for "+teams.get(roster_id).managerId);
  }
  return {snapshot:{leagueId,season,teams:[...teams.values()],matchups,weeks,rawFile},lineups,nfl};
}
