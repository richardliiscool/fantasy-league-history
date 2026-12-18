import { expect, it } from "vitest";
import { boxScoreReturn, boxScoreUrl, comparisonUrl } from "./navigation";

it("generates plain comparison URLs on both routing implementations", () => {
  expect(comparisonUrl("manager-richard-li")).toBe("/head-to-head?manager=manager-richard-li");
  expect(comparisonUrl("manager-a", "manager-b", "playoff"))
    .toBe("/head-to-head?manager=manager-a&opponent=manager-b&scope=playoff");
});

it("round-trips filters and section anchors through box scores", () => {
  const from = "/seasons/2021?week=2&scope=regular#matchups";
  const url = new URL(boxScoreUrl(2021, "game", from), "https://league.invalid");
  expect(boxScoreReturn(url.searchParams.get("from")!, 2021)).toEqual({href: from, label: "2021 · Week 2"});
  for (const value of ["//other.invalid", "/../", "/\\other.invalid", "https://other.invalid", ["bad"]]) {
    expect(boxScoreReturn(value, 2021).href).toBe("/seasons/2021#matchups");
  }
});
