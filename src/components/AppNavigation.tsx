"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

const sections = [
  ["Home", "/"], ["Managers", "/managers"], ["Seasons", "/seasons"],
  ["Matchups", "/matchups"], ["Head-to-Head", "/head-to-head"],
  ["Records", "/records"], ["Fun Stats", "/fun-stats"], ["Data", "/data-sources"],
];

export function AppNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const current = pathname === "/audit" ? "/data-sources"
    : pathname.includes("/matchups/") ? "/matchups" : pathname;
  return (
    <nav aria-label="League" className="vault-nav" onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        button.current?.focus();
      }
    }}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
        <Link href="/" className="vault-logo" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 24 28" width="24" height="28" aria-hidden="true">
            <path fill="currentColor" fillRule="evenodd" d="M12 0 23 4V14Q23 22 12 28Q1 22 1 14V4ZM6 6H9L12 16 15 6H18L13.5 21H10.5Z" />
          </svg>
          League Vault
        </Link>
        <button type="button" ref={button} className="vault-action vault-toggle"
          aria-expanded={open} aria-controls="league-links" onClick={() => setOpen(!open)}>
          {open ? "Close menu" : "Menu"}
        </button>
        <div id="league-links" className={open ? "is-open" : ""}>
          {sections.map(([name, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              aria-current={current === href || current.startsWith(href + "/") ? "page" : undefined}>
              {name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
