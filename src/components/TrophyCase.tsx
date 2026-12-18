"use client";

import Link from "next/link";
import { useState } from "react";
import { Trophy } from "./ClubhouseArt";
import type { Award } from "@/lib/stats/clubhouse";

export function TrophyCase({ trophies, podiums }: {
  trophies: { award: Award; years: number[] }[];
  podiums: number;
}) {
  const [selected, setSelected] = useState<Award | null>(null);
  const choice = trophies.find(t => t.award === selected);
  return (
    <section className="club-case" aria-label="Trophy case">
      <h2 className="club-label">Trophy case · {podiums} {podiums === 1 ? "podium" : "podiums"}</h2>
      <div className="club-shelf">
        {trophies.map(({ award, years }) => (
          <button type="button" key={award} disabled={!years.length}
            aria-expanded={selected === award} aria-controls="award-years"
            onClick={() => setSelected(selected === award ? null : award)}>
            <Trophy award={award} />
            <strong>{years.length}</strong>
            <span>{award}</span>
          </button>
        ))}
      </div>
      <div id="award-years" aria-live="polite">
        {choice?.years.map(year => (
          <Link href={"/seasons/" + year + "#trophies"} key={year}>{year}</Link>
        ))}
      </div>
    </section>
  );
}
