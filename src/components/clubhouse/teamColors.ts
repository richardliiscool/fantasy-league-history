import type { CSSProperties } from "react";

// Jersey, trim, and a darker shade for readable text and banner backgrounds.
// Franchise swatches follow https://teamcolorcodes.com/nfl-team-color-codes/
type Palette = readonly [jersey: string, trim: string, ink: string];
const colors: Readonly<Record<string, Palette>> = {
  LAC: ["#0080c6", "#ffc20e", "#002a50"],
  BAL: ["#241773", "#9e7c0c", "#100b2a"],
  PHI: ["#004c54", "#a5acaf", "#071f23"],
  GB:  ["#203731", "#ffb612", "#0b201a"],
  CIN: ["#171719", "#fb4f14", "#100e0e"],
  SF:  ["#aa0000", "#b3995d", "#43090e"],
  KC:  ["#e31837", "#ffb81c", "#580d1a"],
  DAL: ["#003594", "#c1cbd4", "#041e42"],
  DEN: ["#fb4f14", "#002244", "#002244"],
  ATL: ["#a71930", "#101114", "#230e15"],
  DET: ["#0076b6", "#b0b7bc", "#002e48"],
  NO:  ["#101820", "#d3bc8d", "#090e13"],
  PIT: ["#101820", "#ffb612", "#090d13"],
  BUF: ["#00338d", "#c60c30", "#071f43"],
  LAR: ["#19489a", "#ffca25", "#10274f"],
  MIN: ["#512b83", "#ffd14c", "#28173e"],
  NE:  ["#152c48", "#e44551", "#0c1929"],
  TB:  ["#a5212a", "#ffa561", "#400d15"],
  ARI: ["#8f223d", "#ffbd2a", "#400e1d"],
};

const clubhouse: Palette = ["#206849", "#efbd5c", "#072f29"];

export function teamColors(team?: string): Palette {
  return (team && colors[team]) || clubhouse;
}

export function bannerStyle(team?: string, opponent?: string): CSSProperties {
  const [jersey, trim, ink] = teamColors(team);
  const [away, awayTrim, awayInk] = teamColors(opponent);
  return {
    "--team": jersey, "--team-trim": trim, "--team-ink": ink,
    "--away": away, "--away-trim": awayTrim, "--away-ink": awayInk,
  } as CSSProperties;
}
