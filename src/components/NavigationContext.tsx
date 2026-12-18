"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { navigationLinks, rememberSelection, type NavigationIndex, type Selection } from "@/lib/clubhouseNavigation";

const Context = createContext<ReturnType<typeof navigationLinks> | null>(null);
export const useLeagueLinks = () => useContext(Context)!;
const storageKey = "league-vault:selection";

function TrackLocation({ index, onChange }: { index: NavigationIndex; onChange: (selection: Selection) => void }) {
  const path = usePathname();
  const search = useSearchParams().toString();
  useEffect(() => {
    let previous: Selection = {};
    try { previous = JSON.parse(sessionStorage.getItem(storageKey) ?? "{}") ?? {}; }
    catch { /* Storage may be disabled. */ }
    function update() {
      const week = document.querySelector<HTMLElement>("[data-box-week]")?.dataset.boxWeek;
      previous = rememberSelection(index, previous, new URL(window.location.href), week);
      try { sessionStorage.setItem(storageKey, JSON.stringify(previous)); }
      catch { /* The active page still supplies its own filters. */ }
      onChange(previous);
    }
    update();
    window.addEventListener("vault:filters", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("vault:filters", update);
      window.removeEventListener("popstate", update);
    };
  }, [index, path, search, onChange]);
  return null;
}

export function NavigationContext({ index, children }: { index: NavigationIndex; children: ReactNode }) {
  const [selection, setSelection] = useState<Selection>({});
  const path = usePathname();
  return (
    <Context.Provider value={navigationLinks(index, selection, path)}>
      <Suspense fallback={null}><TrackLocation index={index} onChange={setSelection} /></Suspense>
      {children}
    </Context.Provider>
  );
}
