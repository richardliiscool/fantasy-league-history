import { SectionTabs } from "@/components/SectionTabs";
import Link from "next/link";
import type { Metadata } from "next";
import { DataAuditSummaryDialog } from "@/components/DataAuditSummaryDialog";
import {
  gameLogCorrections,
  historicalImportSummary,
  historicalLeagueData,
} from "@/lib/data/historicalLeagueData";
import { getDataAuditProfile } from "@/lib/stats/dataAuditProfile";

export const metadata: Metadata = {
  title: "Data Sources | Fantasy League History",
};

const sourceRows = [
  {
    years: "2015-2022",
    source: "Excel archive",
    status: "Imported",
    detail:
      "Weekly matchups, scores, team names, playoff placement rows, and historical exceptions came from the manually maintained workbook.",
  },
  {
    years: "2023-2024",
    source: "ESPN archive",
    status: "Imported",
    detail:
      "Private ESPN snapshots were imported locally, mapped to league managers, and converted into the same app-shaped dataset.",
  },
  {
    years: "2025",
    source: "Sleeper archive",
    status: "Imported",
    detail:
      "Completed Sleeper season data was imported from local raw snapshots, including weekly matchups and playoff bracket placement.",
  },
  {
    years: String(historicalLeagueData.seasons.at(-1)?.year),
    source: "Sleeper regular season",
    status: "Playoffs in Progress",
    detail:
      "Regular-season games count toward records. The playoff bracket shows matchups and byes. Final placements are pending.",
  },
];

const coverageItems = [
  {
    label: "Seasons",
    value: historicalImportSummary.seasonCount,
    detail: "seasons with verified results",
  },
  {
    label: "Matchups",
    value: historicalImportSummary.matchupRows,
    detail: "head-to-head matchups across all imported sources",
  },
  {
    label: "Managers",
    value: historicalImportSummary.managerCount,
    detail: "unique historical managers",
  },
  {
    label: "Team Entries",
    value: historicalImportSummary.teamEntries,
    detail: "manager-season team/nickname records",
  },
];

export default function DataSourcesPage() {
  const auditProfile = getDataAuditProfile(historicalLeagueData);

  return (
    <main className="min-h-screen bg-[#f4f5f7] text-[#17191f]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="vault-heading">
          <h1>League data</h1>
          <SectionTabs label="Data views" active="Sources" items={[
            ["Sources", "/data-sources"], ["Audit", "/audit"],
          ]} />
        </header>

        <section className="grid grid-cols-2 gap-2 rounded-lg border border-[#d9dee4] bg-white p-2 shadow-sm xl:grid-cols-4">
          {coverageItems.map((item) => (
            <div key={item.label} className="rounded-md bg-[#eef5f1] px-3 py-3">
              <p className="text-xs font-semibold text-[#58606a]">
                {item.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-[#17191f]">
                {item.value}
              </p>
              <p className="mt-1 text-xs leading-4 text-[#66707a]">
                {item.detail}
              </p>
            </div>
          ))}
        </section>

        <DataAuditSummaryDialog profile={auditProfile} />

        <section className="overflow-hidden rounded-lg border border-[#d9dee4] bg-white shadow-sm">
          <div className="border-b border-[#e8ebef] px-4 py-4">
            <p className="text-sm font-semibold text-[#58606a]">
              Source Timeline
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#17191f]">
              Imported coverage
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead className="bg-[#f8f9fb] text-[#58606a]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Years</th>
                  <th className="px-4 py-3 font-semibold">Source</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">What it provides</th>
                </tr>
              </thead>
              <tbody>
                {sourceRows.map((row) => (
                  <tr key={`${row.years}-${row.source}`} className="border-t border-[#e8ebef]">
                    <td className="px-4 py-3 font-semibold text-[#17191f]">
                      {row.years}
                    </td>
                    <td className="px-4 py-3 text-[#424a53]">{row.source}</td>
                    <td className="px-4 py-3">
                      <span className={getStatusClass(row.status)}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 leading-5 text-[#66707a]">
                      {row.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <InfoPanel
            title="What is committed"
            items={[
              "Normalized scores, lineups and weekly NFL teams used by the app.",
              "Manager/team/source mapping files needed to regenerate the app data.",
              "Stats logic, pages, tests, and documentation.",
            ]}
          />
          <InfoPanel
            title="What stays local"
            items={[
              "Raw Excel workbooks and raw ESPN/Sleeper JSON archives.",
              "Private ESPN credentials in .env.local.",
              "Raw Sleeper owner and player lookups.",
            ]}
          />
        </section>

        <section className="rounded-lg border border-[#d9dee4] bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-[#58606a]">
            Box scores
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-[#17191f]">
            ESPN and Sleeper lineups
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#66707a]">
            ESPN supplies lineups for 2015–2024 and Sleeper from 2025 onward. Weekly bench records begin in 2018.
            League records include {gameLogCorrections.length} Game Log corrections from 2015 and 2021.
            The 2022 championship remains a tie under the league’s ruling.{" "}
            <Link href="/audit#ownership" className="font-semibold text-[#235f44] underline">Compare the Game Log with ESPN</Link>
          </p>
        </section>
      </div>
    </main>
  );
}

function InfoPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-lg border border-[#d9dee4] bg-white p-4 shadow-sm">
      <h2 className="text-2xl font-semibold text-[#17191f]">{title}</h2>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-5 text-[#66707a]">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2f6f50]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function getStatusClass(status: string) {
  const baseClass =
    "inline-flex min-w-24 justify-center rounded-md border px-2 py-1 text-xs font-semibold";

  return status === "Imported"
    ? `${baseClass} border-[#6aa982] bg-[#dff3e8] text-[#123b2a]`
    : `${baseClass} border-[#d9dee4] bg-white text-[#58606a]`;
}
