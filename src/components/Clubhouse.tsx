import Link from "next/link";
import { BoxScoreLink } from "./BoxScoreLink";
import { Helmet, Jersey, Pennant, Trophy } from "./ClubhouseArt";
import { bannerStyle } from "./clubhouse/teamColors";
import { TrophyCase } from "./TrophyCase";
import { JumpButton } from "./JumpButton";
import { clubhouse, trophyRoom } from "@/lib/stats/clubhouse";
import type { ManagerProfile } from "@/lib/stats/managerProfile";
import type { SeasonProfile } from "@/lib/stats/seasonProfile";
import data from "@/lib/data/careerFunStats.json";
import { formatPercentage } from "@/lib/formatters";

function place(finish: number | null) {
  if (!finish) return "Pending";
  return finish + (["", "st", "nd", "rd"][finish] || "th");
}

export function ManagerClubhouse({ profile }: { profile: ManagerProfile }) {
  const { managerId, managerName, career, seasonsPlayed, isActive, lastSeasonYear } = profile;
  const { timeline, trophies, players, player, signatureTeam, jerseyNumber, teams, bannerTeam } =
    clubhouse(profile, data.managers[managerId as keyof typeof data.managers]);
  const initials = managerName.split(" ").map(part => part[0]).slice(0, 2).join("");
  const stats = "/fun-stats?season=all&manager=" + managerId;
  const team = teams[0];
  const record = [career.wins, career.losses, ...(career.ties ? [career.ties] : [])].join("–");
  const points = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const numbers = [
    [record, "Official record", career.games + " games"],
    [formatPercentage(career.winPercentage), "Win rate", "Regular + playoff"],
    [career.averagePointsFor.toFixed(1), "Avg PF", points.format(career.pointsFor) + " total"],
    [career.averagePointsAgainst.toFixed(1), "Avg PA", points.format(career.pointsAgainst) + " total"],
  ];
  return (
    <div className="club-profile" style={bannerStyle(bannerTeam)}>
      <div className="club-field">
        <div className="club-identity">
          <Helmet initials={initials} />
          <div>
            <p className="club-label">
              {seasonsPlayed} {seasonsPlayed === 1 ? "season" : "seasons"} · {isActive ? "Active" : "Last active " + lastSeasonYear}
            </p>
            <h1><JumpButton managerName={managerName} /></h1>
            <dl className="club-numbers">
              {numbers.map(([value, title, detail]) => (
                <div key={title}><dt>{title}</dt><dd>{value}</dd><dd>{detail}</dd></div>
              ))}
            </dl>
          </div>
        </div>
        <TrophyCase key={managerId} trophies={trophies} podiums={profile.trophyTally.totalPodiums} />
      </div>
      {(player || team) && <section className="club-banners" aria-label="Career starts in available lineups">
        {player && (
          <Link className="club-banner" style={bannerStyle(signatureTeam)} href={stats + "#player-starts"}>
            <div>
              <span className="club-label">{players.length > 1 ? "Tied for most starts" : player.position === "DEF" ? "Most-started defense" : "Most-started player"}</span>
              <strong>{players.map(p => p.name + (p.position === "DEF" ? " D/ST" : "")).join(" & ")}</strong>
              <span>{player.starts} starts{players.length > 1 ? " each" : ""} · View players</span>
            </div>
            <Jersey name={player.name} jerseyNumber={jerseyNumber} defense={player.position === "DEF"} team={signatureTeam} />
          </Link>
        )}
        {team && (
          <Link className="club-banner club-nfl" href={stats + "#starts"}>
            <div>
              <span className="club-label">Most starts by NFL team</span>
              <strong>{teams.map(t => t.name).join(" & ")}</strong>
              <span>{team.starts} starts{teams.length > 1 ? " each" : ""} · View teams</span>
            </div>
            <Pennant code={team.team} />
          </Link>
        )}
      </section>}
      <section className="club-timeline" aria-label="Career timeline">
        <div className="club-row">
          <h2>Season finishes</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Link className="vault-action" href={"/clubhouse?view=badges&manager=" + managerId}>Badges</Link>
            <Link className="vault-action" href={"/clubhouse?view=wrapped&manager=" + managerId}>Season Wrapped</Link>
            <a href="#splits">Season details</a>
          </div>
        </div>
        <div className="club-years">
          {timeline.map(({ year, finish, award }) => (
            <Link href={"/seasons/" + year + (finish === null ? "#bracket" : "#trophies")} data-award={award} key={year}
              aria-label={year + " · " + place(finish) + (award === "Last" ? " (last)" : "") + " · View season"}>
              {award ? <Trophy award={award} /> : <strong>{place(finish)}</strong>}
              <span>{year}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function TrophyRoom({ profile }: { profile: SeasonProfile }) {
  const winners = trophyRoom(profile.finalStandings);
  if (!winners.length) return null;
  return (
    <section id="trophies" aria-label={profile.seasonYear + " trophy room"} className="club-room">
      {winners.map(({ managerId, managerName, teamName, title, award }) => (
        <Link key={managerId} data-award={award} href={"/managers/" + managerId}>
          <Trophy award={award} />
          <div>
            <span className="club-label">{title}</span>
            <strong>{managerName}</strong>
            <span>{teamName}</span>
          </div>
        </Link>
      ))}
    </section>
  );
}

export function ChampionshipBar({ profile, home = false }: { profile: SeasonProfile; home?: boolean }) {
  const game = profile.championshipMatchup;
  const year = profile.seasonYear;
  return (
    <div className="club-row rounded-lg border border-[#c5d8cc] bg-[#eef5f1] p-4">
      <div>
        <p className="club-label">
          {profile.champions.length > 1 ? "Shared championship" : "Championship"}
          {game && " · Week " + game.weekNumber}
        </p>
        <p className="mt-1 font-semibold tabular-nums">
          {game ? `${game.first.managerName} ${game.first.points.toFixed(2)} – ${game.second.points.toFixed(2)} ${game.second.managerName}`
            : "No championship game recorded"}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {game && (
          <BoxScoreLink year={year} id={game.matchupId} from={home ? "/" : "/seasons/" + year}>
            Championship box score
          </BoxScoreLink>
        )}
        {home && <Link href={"/seasons/" + year} className="vault-action">Season standings</Link>}
        <Link href={"/matchups?season=" + year} className="vault-action">Weekly games</Link>
      </div>
    </div>
  );
}
