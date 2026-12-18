"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

function listen(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export function SectionTabs({ label, items, active }: {
  label: string;
  items: [string, string][];
  active?: string;
}) {
  const hash = useSyncExternalStore(listen, () => window.location.hash, () => "");
  const current = items.find(([, href]) => href === hash)?.[0] ?? active;
  return (
    <nav aria-label={label} className="section-tabs">
      {items.map(([title, href]) => {
        const selected = current === title;
        return href.startsWith("#") ? (
          <a key={title} href={href} aria-current={selected ? "location" : undefined}>{title}</a>
        ) : (
          <Link key={title} href={href} aria-current={selected ? "page" : undefined}>{title}</Link>
        );
      })}
    </nav>
  );
}
