"use client";

import { BoxScoreOrigin } from "./BoxScoreLink";
import { MatchupRows } from "./MatchupRows";
import { batchSize, option, type Query } from "@/lib/navigation";
import { useMemo, useState } from "react";
import {
  GAME_SCOPE_LABELS,
  type GameScope,
} from "@/lib/stats/gameFilters";
import type { ManagerActivity } from "@/lib/stats/managerActivity";
import type { SeasonMatchupSummary } from "@/lib/stats/seasonProfile";

import {
  SegmentedControl,
  type SegmentOption,
} from "./SegmentedControl";
import {
  SelectControl,
  type SelectOption,
} from "./SelectControl";

type MatchupScope = "all" | GameScope;
type WeekFilter = "all" | string;

type SeasonMatchupsTableProps = {
  matchups: SeasonMatchupSummary[];
  managerActivities: ManagerActivity[];
  query: Query;
  seasons?: number[];
};

const MATCHUP_BATCH_SIZE = 24;

const matchupScopeOptions: SegmentOption<MatchupScope>[] = [
  { value: "all", label: "All" },
  { value: "official", label: GAME_SCOPE_LABELS.official },
  { value: "regular", label: GAME_SCOPE_LABELS.regular },
  { value: "playoff", label: GAME_SCOPE_LABELS.playoff },
  { value: "consolation", label: GAME_SCOPE_LABELS.consolation },
];

export function SeasonMatchupsTable({
  matchups,
  managerActivities,
  query,
  seasons,
}: SeasonMatchupsTableProps) {
  const year = matchups[0]?.seasonYear;
  const [matchupScope, setMatchupScope] = useState<MatchupScope>(
    option(query.scope, matchupScopeOptions.map(o => o.value), "all"),
  );
  const [visibleMatchupCount, setVisibleMatchupCount] = useState(
    batchSize(query.count, MATCHUP_BATCH_SIZE, matchups.length),
  );
  const weekOptions = useMemo<SelectOption<WeekFilter>[]>(
    () => [
      { value: "all", label: "All weeks" },
      ...Array.from(new Set(matchups.map((matchup) => matchup.weekNumber)))
        .sort((first, second) => first - second)
        .map((weekNumber) => ({
          value: String(weekNumber),
          label: `Week ${weekNumber}`,
        })),
    ],
    [matchups],
  );
  const [weekFilter, setWeekFilter] = useState<WeekFilter>(
    option(query.week, weekOptions.map(o => o.value), seasons ? weekOptions.at(-1)!.value : "all"),
  );
  const filters = new URLSearchParams({ week: weekFilter, scope: matchupScope, count: String(visibleMatchupCount) });
  const origin = seasons
    ? "/matchups?season=" + year + "&" + filters
    : "/seasons/" + year + "?" + filters + "#matchups";
  const filteredMatchups = useMemo(
    () =>
      matchups.filter(
        (matchup) =>
          matchesMatchupScope(matchup, matchupScope) &&
          matchesWeek(matchup, weekFilter),
      ),
    [matchupScope, matchups, weekFilter],
  );
  const visibleMatchups = useMemo(
    () => filteredMatchups.slice(0, visibleMatchupCount),
    [filteredMatchups, visibleMatchupCount],
  );
  const canShowMoreMatchups = visibleMatchupCount < filteredMatchups.length;

  const handleMatchupScopeChange = (nextMatchupScope: MatchupScope) => {
    setMatchupScope(nextMatchupScope);
    setVisibleMatchupCount(MATCHUP_BATCH_SIZE);
  };

  const handleWeekFilterChange = (nextWeekFilter: WeekFilter) => {
    setWeekFilter(nextWeekFilter);
    setVisibleMatchupCount(MATCHUP_BATCH_SIZE);
  };

  return (
    <BoxScoreOrigin href={origin} sync>
      <section id="matchups" className="grid gap-4">
        <div className="vault-controls">
          {seasons ? (
            <SelectControl label="Season" value={String(year)}
              options={seasons.map(y => ({value: String(y), label: String(y)}))}
              onChange={season => {
                window.location.assign("/matchups?season=" + season + "&week=" + weekFilter + "&scope=" + matchupScope);
              }} />
          ) : <h2 className="mr-auto text-2xl font-semibold">Season game log</h2>}
          <SelectControl label="Week" value={weekFilter} options={weekOptions} onChange={handleWeekFilterChange} />
          <SegmentedControl label="Games" value={matchupScope} options={matchupScopeOptions} onChange={handleMatchupScopeChange} />
          <span className="ml-auto self-center text-sm text-[#54615e]">
            {visibleMatchups.length < filteredMatchups.length && visibleMatchups.length + " of "}
            {filteredMatchups.length} {filteredMatchups.length === 1 ? "game" : "games"}
          </span>
        </div>
        <MatchupRows games={visibleMatchups} activeIds={managerActivities.filter(m => m.isActive).map(m => m.managerId)} />
        {canShowMoreMatchups && (
          <button className="vault-action" onClick={() => setVisibleMatchupCount(n => n + MATCHUP_BATCH_SIZE)}>
            Show 24 more
          </button>
        )}
      </section>
    </BoxScoreOrigin>
  );
}

function matchesMatchupScope(
  matchup: SeasonMatchupSummary,
  scope: MatchupScope,
) {
  if (scope === "all") {
    return true;
  }

  if (scope === "official") {
    return matchup.gameType === "regular" || matchup.gameType === "playoff";
  }

  return matchup.gameType === scope;
}

function matchesWeek(matchup: SeasonMatchupSummary, weekFilter: WeekFilter) {
  return weekFilter === "all" || matchup.weekNumber === Number(weekFilter);
}
