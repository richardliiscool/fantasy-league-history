"use client";

import { Trophy } from "./ClubhouseArt";
import { awardFor } from "@/lib/stats/clubhouse";

import { useMemo, useState } from "react";
import { formatPercentage } from "@/lib/formatters";
import type { ManagerActivity } from "@/lib/stats/managerActivity";
import type { SeasonFinalStandingRow } from "@/lib/stats/seasonProfile";
import { ManagerLink } from "./ManagerLink";
import { SortableHeader, type SortDirection } from "./SortableHeader";

type SeasonStandingsTableProps = {
  finalStandings: SeasonFinalStandingRow[];
  managerActivities: ManagerActivity[];
};

type StandingSortKey =
  | "finish"
  | "managerName"
  | "teamName"
  | "regularRecord"
  | "playoffRecord"
  | "officialRecord"
  | "winPercentage"
  | "pointsFor"
  | "pointsAgainst"
  | "averagePointsFor"
  | "averagePointsAgainst";

export function SeasonStandingsTable({
  finalStandings,
  managerActivities,
}: SeasonStandingsTableProps) {
  const [sortKey, setSortKey] = useState<StandingSortKey>("finish");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const activityByManagerId = useMemo(
    () =>
      new Map(
        managerActivities.map((activity) => [activity.managerId, activity]),
      ),
    [managerActivities],
  );
  const finishCounts = getFinishCounts(finalStandings);
  const originalPositionByManagerId = useMemo(
    () =>
      new Map(
        finalStandings.map((standing, index) => [standing.managerId, index]),
      ),
    [finalStandings],
  );
  const sortedStandings = useMemo(
    () =>
      [...finalStandings].sort((first, second) =>
        compareStandingRows(
          first,
          second,
          sortKey,
          sortDirection,
          originalPositionByManagerId,
        ),
      ),
    [finalStandings, originalPositionByManagerId, sortDirection, sortKey],
  );

  const handleSort = (nextSortKey: StandingSortKey) => {
    setSortDirection((currentDirection) =>
      sortKey === nextSortKey
        ? flipSortDirection(currentDirection)
        : getDefaultSortDirection(nextSortKey),
    );
    setSortKey(nextSortKey);
  };

  return (
    <section className="overflow-hidden rounded-lg border border-[#d9dee4] bg-white shadow-sm">
      <div className="border-b border-[#e8ebef] px-4 py-4">
        <p className="text-sm font-semibold text-[#58606a]">
          Final Standings
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-[#17191f]">
          Playoff finish order
        </h2>
        <p className="mt-2 text-sm text-[#66707a]">
          Ordered by the final placement data from the historical workbook.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] border-collapse text-left text-sm">
          <thead className="bg-[#f8f9fb] text-[#58606a]">
            <tr>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Finish"
                  sortKey="finish"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Manager"
                  sortKey="managerName"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Team"
                  sortKey="teamName"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Regular"
                  sortKey="regularRecord"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Playoffs"
                  sortKey="playoffRecord"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Official"
                  sortKey="officialRecord"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Win %"
                  sortKey="winPercentage"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="PF"
                  sortKey="pointsFor"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="PA"
                  sortKey="pointsAgainst"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Avg PF"
                  sortKey="averagePointsFor"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
              <th className="px-4 py-3">
                <SortableHeader<StandingSortKey>
                  label="Avg PA"
                  sortKey="averagePointsAgainst"
                  activeSortKey={sortKey}
                  direction={sortDirection}
                  onSort={handleSort}
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedStandings.map((standing) => {
              const isActive = getManagerIsActive(
                activityByManagerId,
                standing.managerId,
              );

              return (
                <tr
                  key={standing.managerId}
                  className={getStandingRowClass(standing, isActive)}
                >
                  <td className="px-4 py-3">
                    <span className="inline-flex min-w-12 items-center justify-center gap-1 rounded-md bg-[#f8f9fb] px-2 py-1 text-sm font-semibold text-[#17191f]">
                      <FinishTrophy finish={standing.finish} />
                      {formatFinish(
                        standing.finish,
                        finishCounts.get(standing.finish) ?? 0,
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <ManagerLink
                      managerId={standing.managerId}
                      managerName={standing.managerName}
                      isActive={isActive}
                    />
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {standing.teamName}
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {formatRecord(standing.regular)}
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {formatRecord(standing.playoffs)}
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {formatRecord(standing.official)}
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {formatPercentage(standing.official.winPercentage)}
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {formatScore(standing.official.pointsFor)}
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {formatScore(standing.official.pointsAgainst)}
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {formatScore(standing.official.averagePointsFor)}
                  </td>
                  <td className={getStandingCellClass(isActive)}>
                    {formatScore(standing.official.averagePointsAgainst)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function getFinishCounts(finalStandings: SeasonFinalStandingRow[]) {
  return finalStandings.reduce<Map<number, number>>((counts, standing) => {
    counts.set(standing.finish, (counts.get(standing.finish) ?? 0) + 1);
    return counts;
  }, new Map());
}

function getManagerIsActive(
  activityByManagerId: Map<string, ManagerActivity>,
  managerId: string,
) {
  return activityByManagerId.get(managerId)?.isActive ?? false;
}

function getStandingRowClass(
  standing: SeasonFinalStandingRow,
  isActive: boolean,
) {
  if (standing.finish === 1) {
    return "border-t border-[#e8ebef] bg-[#eef5f1]";
  }

  return `border-t border-[#e8ebef] ${isActive ? "" : "bg-[#fafafa]"}`;
}

function getStandingCellClass(isActive: boolean) {
  return `px-4 py-3 ${isActive ? "text-[#424a53]" : "text-[#8a939e]"}`;
}

function formatFinish(finish: number, count: number) {
  return count > 1 ? `T-${finish}` : String(finish);
}

function compareStandingRows(
  first: SeasonFinalStandingRow,
  second: SeasonFinalStandingRow,
  sortKey: StandingSortKey,
  direction: SortDirection,
  originalPositionByManagerId: Map<string, number>,
) {
  const primaryComparison =
    compareSortValues(
      getStandingSortValue(first, sortKey),
      getStandingSortValue(second, sortKey),
    ) * getSortDirectionMultiplier(direction);

  if (primaryComparison !== 0) {
    return primaryComparison;
  }

  const secondaryComparison =
    compareSortValues(
      getStandingSecondarySortValue(first, sortKey),
      getStandingSecondarySortValue(second, sortKey),
    ) * getSortDirectionMultiplier(direction);

  if (secondaryComparison !== 0) {
    return secondaryComparison;
  }

  return (
    (originalPositionByManagerId.get(first.managerId) ?? 0) -
    (originalPositionByManagerId.get(second.managerId) ?? 0)
  );
}

function getStandingSortValue(
  standing: SeasonFinalStandingRow,
  sortKey: StandingSortKey,
) {
  if (sortKey === "teamName") {
    return standing.teamName;
  }

  if (sortKey === "regularRecord") {
    return standing.regular.winPercentage;
  }

  if (sortKey === "playoffRecord") {
    return standing.playoffs.winPercentage;
  }

  if (sortKey === "officialRecord") {
    return standing.official.winPercentage;
  }

  if (sortKey === "winPercentage") {
    return standing.official.winPercentage;
  }

  if (
    sortKey === "pointsFor" ||
    sortKey === "pointsAgainst" ||
    sortKey === "averagePointsFor" ||
    sortKey === "averagePointsAgainst"
  ) {
    return standing.official[sortKey];
  }

  return standing[sortKey];
}

function getStandingSecondarySortValue(
  standing: SeasonFinalStandingRow,
  sortKey: StandingSortKey,
) {
  if (sortKey === "regularRecord") {
    return standing.regular.pointsFor;
  }

  if (sortKey === "playoffRecord") {
    return standing.playoffs.pointsFor;
  }

  if (sortKey === "officialRecord" || sortKey === "winPercentage") {
    return standing.official.pointsFor;
  }

  return standing.managerName;
}

function compareSortValues(first: number | string, second: number | string) {
  if (typeof first === "string" && typeof second === "string") {
    return first.localeCompare(second);
  }

  return Number(first) - Number(second);
}

function getSortDirectionMultiplier(direction: SortDirection) {
  return direction === "asc" ? 1 : -1;
}

function flipSortDirection(direction: SortDirection): SortDirection {
  return direction === "asc" ? "desc" : "asc";
}

function getDefaultSortDirection(sortKey: StandingSortKey): SortDirection {
  return sortKey === "finish" || sortKey === "managerName" || sortKey === "teamName"
    ? "asc"
    : "desc";
}

function formatRecord(
  record: Pick<SeasonFinalStandingRow["official"], "wins" | "losses" | "ties">,
) {
  return `${record.wins}-${record.losses}${record.ties > 0 ? `-${record.ties}` : ""}`;
}

function formatScore(score: number) {
  return score.toFixed(1);
}

function FinishTrophy({ finish }: { finish: number }) {
  const award = awardFor(finish);
  return award && <Trophy award={award} />;
}
