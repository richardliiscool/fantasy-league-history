"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { boxScoreUrl } from "@/lib/navigation";

const Origin = createContext<string | undefined>(undefined);

// Carry the filtered URL through the box score, including when opened in a new tab.
export function BoxScoreOrigin({ href, sync = false, children }: {
  href: string;
  sync?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!sync) return;
    const url = new URL(href, window.location.origin);
    const here = window.location;
    if (url.pathname === here.pathname && url.search !== here.search) {
      window.history.replaceState(null, "", url.pathname + url.search + here.hash);
      window.dispatchEvent(new Event("vault:filters"));
    }
  }, [href, sync]);
  return <Origin.Provider value={href}>{children}</Origin.Provider>;
}

export function BoxScoreLink({ year, id, from, label, children }: {
  year: number;
  id: string;
  from?: string;
  label?: string;
  children?: ReactNode;
}) {
  const origin = useContext(Origin);
  return (
    <Link href={boxScoreUrl(year, id, from ?? origin)} prefetch={false}
      aria-label={label} className="vault-action">
      {children ?? "Box score"}
    </Link>
  );
}
