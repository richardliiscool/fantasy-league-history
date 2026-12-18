import type { BracketSide } from "../domain/types";
import type { SeasonProfile } from "./seasonProfile";

export function getPlayoffView(profile: SeasonProfile) {
  const bracket = profile.playoffs;
  if (!bracket) return null;
  const standings = [...profile.standingsByScope.regular]
    .sort((a, b) => b.winPercentage - a.winPercentage || b.pointsFor - a.pointsFor)
    .map(row => ({
      ...row,
      record: [row.wins, row.losses, ...(row.ties ? [row.ties] : [])].join("–"),
      qualified: bracket.qualifiers.includes(row.managerId),
      bye: bracket.games.some(g => g.round > 1 && [g.first, g.second].some(
        slot => !slot.from && slot.managerId === row.managerId)),
    }));
  const entrant = ({ managerId, from }: BracketSide) => {
    const row = standings.find(s => s.managerId === managerId);
    if (!row) return { placeholder: "Winner of Game " + from };
    const initials = row.managerName.split(" ").map(name => name[0]).join("").slice(0, 2);
    return { row, initials, bye: !from && row.bye };
  };
  const rounds = [...new Set(bracket.games.map(g => g.round))].map(round => {
    const games = bracket.games.filter(g => g.round === round)
      .map(g => ({ ...g, sides: [entrant(g.first), entrant(g.second)] }));
    const title = games.length === 1 ? "Championship" : round === 1 ? "First round" :
      games.length === 2 ? "Semifinals" : "Round " + round;
    return { title, week: games[0].week, games };
  });
  const placements = bracket.placements.map(game => ({
    ...game,
    participants: [game.first, game.second].map(side =>
      entrant(side).row?.managerName ?? "Loser of Game " + side.from),
  }));
  return { standings, rounds, placements };
}
