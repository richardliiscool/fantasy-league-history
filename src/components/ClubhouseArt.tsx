import { teamColors } from "./clubhouse/teamColors";
import type { Award } from "@/lib/stats/clubhouse";

// Share the gradients and award symbols across all the trophies on a page.
export function ClubhouseSymbols() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute overflow-hidden">
      <defs>
        <linearGradient id="lv-metal">
          <stop stopColor="#1c1422" stopOpacity=".42"/><stop offset=".23" stopColor="#fff" stopOpacity=".25"/>
          <stop offset=".34" stopColor="#fff" stopOpacity=".65"/><stop offset=".43" stopColor="#fff" stopOpacity=".12"/>
          <stop offset=".71" stopColor="#381810" stopOpacity=".09"/><stop offset=".9" stopColor="#311323" stopOpacity=".4"/>
          <stop offset="1" stopColor="#fff" stopOpacity=".15"/>
        </linearGradient>
        <linearGradient id="lv-cocoa" x1="0" x2=".34" y1="0" y2="1">
          <stop stopColor="#db9866"/><stop offset=".55" stopColor="#ae6139"/><stop offset="1" stopColor="#703720"/>
        </linearGradient>
        <linearGradient id="lv-kit-light" x2=".8" y2="1">
          <stop stopColor="#fff" stopOpacity=".42"/><stop offset=".36" stopColor="#fff" stopOpacity="0"/>
          <stop offset=".62" stopColor="#001329" stopOpacity=".12"/><stop offset="1" stopColor="#000914" stopOpacity=".56"/>
        </linearGradient>
        <linearGradient id="lv-shirt" x2=".9" y2="1">
          <stop stopColor="#35936f"/><stop offset=".42" stopColor="#206849"/><stop offset="1" stopColor="#123d30"/>
        </linearGradient>
        <pattern id="lv-weave" width="4" height="4" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".85" fill="#021e20" opacity=".32"/></pattern>
        <path id="lv-star" d="M0-9 2.4-3.1 9-2.7 4 1.7 5.6 8 0 4.6-5.6 8-4 1.7-9-2.7-2.4-3.1Z"/>
        <symbol id="lv-cup" viewBox="0 0 80 84">
          <ellipse cx="40" cy="79" rx="30" ry="3" fill="#040d13" opacity=".13"/>
          <path d="M23 16H7C7 34 15 39 28 40M57 16H73Q73 38 52 40" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round"/>
          <path d="M23 15H7C7 34 15 38 28 39M57 15H73Q73 37 52 39" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6"/>
          <path id="lv-bowl" d="M18 10H62Q61 43 44 47V54Q44 58 55 61V65H25V61Q36 58 36 54V47Q19 43 18 10" fill="currentColor"/>
          <path d="M18 10H62Q61 43 44 47V54Q44 58 55 61V65H25V61Q36 58 36 54V47Q19 43 18 10" fill="url(#lv-metal)"/>
          <path d="M18 13H62M34 48H46M30 60H50" stroke="#533011" opacity=".35" strokeWidth="2"/>
          <rect x="16" y="6" width="48" height="7" rx="2.7" fill="currentColor"/>
            <rect x="16" y="6" width="48" height="7" rx="2.7" fill="url(#lv-metal)"/>
          <path d="M18 7.5H61M25 18Q26 29 31 35M35 50H45" stroke="#fff" opacity=".7" fill="none" strokeWidth="2" strokeLinecap="round"/>
          <use href="#lv-star" transform="translate(40 28)" fill="#512604" opacity=".38"/>
            <use href="#lv-star" transform="translate(40 27) scale(.86)" fill="#fff" opacity=".89"/>
          <rect x="20" y="64" width="40" height="13" rx="3" fill="#353236"/>
            <rect x="16" y="74" width="48" height="5" rx="2" fill="#1b1b22"/>
          <rect x="28" y="66" width="24" height="7" rx="1" fill="currentColor"/>
            <rect x="28" y="66" width="24" height="7" rx="1" fill="url(#lv-metal)"/>
          <path d="M64 1L66 6L71 8L66 10L64 16L62 10L57 8L62 6Z" fill="#fff9d2"/>
        </symbol>
        <symbol id="lv-last" viewBox="0 0 80 84">
          <ellipse cx="40" cy="79" rx="31" ry="3" fill="#040d13" opacity=".14"/>
          <path d="M34 23Q43 18 35 6Q55 10 55 25Q66 27 63 41C76 43 78 61 65 64Q42 69 15 64C2 61 4 45 17 43Q12 29 29 27Z" stroke="#683821" strokeWidth="2" fill="url(#lv-cocoa)"/>
          <path d="M29 28Q48 30 55 24M16 43Q21 40 35 41M59 40L65 42" fill="none" stroke="#6b2e18" strokeWidth="3" opacity=".55"/>
          <path d="M39 12Q44 15 41 21M22 35Q24 32 32 32M13 52L16 49" stroke="#f8be80" opacity=".72" fill="none" strokeWidth="3" strokeLinecap="round"/>
          <g fill="#fffefa">
            <ellipse cx="29" cy="43" rx="7" ry="8"/>
            <ellipse cx="51" cy="43" rx="7" ry="8"/></g>
          <g fill="#281e24">
            <circle cx="30" cy="44" r="4.4"/>
            <circle cx="50" cy="44" r="4.4"/>
            <path d="M30 53Q40 68 50 53Z"/></g>
          <g fill="#fff">
            <circle cx="31.5" cy="42" r="1.4"/>
            <circle cx="51.5" cy="42" r="1.4"/>
            <path d="M31 53Q40 62 49 53Z"/></g>
          <path d="M19 68H61V76H19Z" fill="#423938"/>
            <rect x="15" y="74" width="50" height="5" rx="2" fill="#272229"/>
          <rect x="28" y="69" width="24" height="5" rx="1" fill="#d09858"/>
        </symbol>
      </defs>
    </svg>
  );
}

export function Trophy({ award }: { award: Award }) {
  return (
    <svg viewBox="0 0 80 84" className="club-trophy" data-award={award} aria-hidden="true">
      <use href={award === "Last" ? "#lv-last" : "#lv-cup"} />
    </svg>
  );
}

export function Helmet({ initials, away = false }: { initials: string; away?: boolean }) {
  const shell = "M11 87C-2 36 37 7 76 9Q126 10 142 67L118 69Q99 69 98 86L96 114 69 125Q21 120 11 87Z";
  const trim = "var(--team-trim, #efbd5c)";
  return (
    <svg viewBox="0 0 166 148" className="club-helmet" aria-hidden="true">
      <ellipse cx="78" cy="134" rx="67" ry="6" fill="#001813" opacity=".3"/>
      <g transform={away ? "translate(166 0) scale(-1 1) rotate(-7 82 73)" : "rotate(-7 82 73)"}>
      <path d="M10 87C-1 35 34 12 71 10Q125 9 141 66L121 96 108 133 65 122 40 111Z" fill="var(--team-ink, #08251e)" stroke={trim} strokeWidth="3"/>
      <path d={shell} fill="var(--team, #206849)" />
      <path d={shell} fill="url(#lv-kit-light)" stroke="#fff" strokeWidth="2"/>
      <path d="M61 10Q103 5 124 67L136 65Q112 5 70 10Z" fill={trim}/>
      <path d="M51 12Q93 3 119 67" fill="none" stroke="#fff" strokeWidth="3"/>
      <path d="M19 53Q37 13 73 19Q46 22 19 53" fill="#f6fff2" opacity=".45"/>
      <path d="M120 72L146 69L138 60L115 62Z" fill="#fff"/>
      <g transform={away ? "rotate(3 57 69) translate(110 0) scale(-1 1)" : "rotate(3 57 69)"} fill="#fff">
      <path d="M27 48H90L84 52H27ZM26 89H82L78 93H26Z" fill={trim}/>
      <text x="55" y="84" textAnchor="middle" fontFamily="Arial Black,Arial,sans-serif" fontWeight="1000" fontStyle="italic" fontSize="39">{initials}</text></g>
      <circle cx="83" cy="100" r="8" fill="var(--team-ink, #05211d)" stroke="#fff" strokeOpacity=".6" strokeWidth="3"/>
      <path d="M96 82L118 124L149 132L154 91L100 88M153 105L110 104L97 111M127 91L137 129" fill="none" stroke="#07101e" strokeWidth="7" strokeLinejoin="round"/>
      <path d="M96 81L118 123L149 131L154 90L100 87M153 104L110 103L97 110M127 90L137 128" fill="none" stroke={trim} strokeWidth="4" strokeLinejoin="round"/>
      <circle cx="97" cy="84" r="5" fill="#ffffe9"/>
      <circle cx="97" cy="84" r="2" fill="#334739"/></g></svg>
  );
}

export function Jersey({ name, jerseyNumber, defense = false, team, bench = false }: {
  name: string; jerseyNumber?: number; defense?: boolean; team?: string; bench?: boolean;
}) {
  const shirt = "M52 7Q69 17 88 7L119 18 137 47 112 61 105 53 107 116Q68 121 33 116L35 53 28 61 3 47 21 18Z";
  const [base, accent, edge] = teamColors(team);
  const surname = name.replace(/ (Jr\.?|Sr\.?|II|III|IV|D\/ST)$/i, "").split(" ").at(-1)!.toUpperCase();
  const marking = defense ? "D/ST" : jerseyNumber ?? "★";
  return (
    <svg viewBox="0 0 140 125" className="club-banner-art" role="img"
      aria-label={[name, team, jerseyNumber != null ? "number " + jerseyNumber : "jersey"].filter(Boolean).join(" ")}>
      <path d={shirt} fill={team ? base : bench ? "url(#lv-road)" : "url(#lv-shirt)"} stroke={team ? edge : "#133728"} strokeWidth="2" strokeLinejoin="round"/>
      {team && <path d={shirt} fill="url(#lv-kit-light)" />}
      <path d={shirt} fill="url(#lv-weave)"/>
      <path d="M49 7Q70 27 91 7M10 36L34 49M130 36L106 49" stroke={team ? accent : "#f8d983"} fill="none" strokeWidth="5"/>
      <path d="M6 43L31 56M134 43L109 56M34 110Q68 115 106 110" stroke={team ? "#fff" : "#f2f5d8"} fill="none" strokeWidth="3"/>
      <path d="M35 53L39 23 45 117 33 116ZM105 53L101 23 95 117 107 116Z" fill={team ? edge : "#071f1d"} opacity=".29"/>
      <g fill={team ? "#fff" : "#fff8df"} fontFamily="Arial,sans-serif" fontWeight="900" textAnchor="middle">
      <text x="70" y="37" fontSize={Math.min(12, 90 / surname.length)} letter-spacing="1">{surname}</text>
      <text x="70" y={defense ? 74 : 81} fontFamily="Arial Black,Arial,sans-serif" fontSize={defense ? 21 : 45}
        letterSpacing="-1" stroke={team ? edge : "#092837"} strokeWidth="3" paintOrder="stroke">{marking}</text>
      {team && <text x="70" y="105" fontSize="10" letterSpacing="1.6">{team}</text>}</g>
      <path d="M49 93H91" stroke={team ? accent : "#e5be6c"} strokeWidth="2"/></svg>
  );
}

export function Pennant({ code }: { code: string }) {
  const [base, stripe] = teamColors(code);
  return (
    <svg viewBox="0 0 144 122" className="club-banner-art" aria-hidden="true">
      <path d="M15 10L141 46 22 107Z" fill={base} stroke={stripe} strokeWidth="3" strokeLinejoin="round"/>
      <path d="M24 18L129 47 31 98Z" stroke="#fff" opacity=".8" fill="none" strokeWidth="1.3" strokeDasharray="3,2"/>
      <path d="M10 10L21 9 29 108 18 110Z" fill={stripe}/>
      <path d="M15 14L23 104M13 18L3 22M20 101L8 111" stroke="#b18648" strokeWidth="3"/>
      <path d="M82 31L90 73 98 69 91 34ZM95 36L101 67 105 65 99 37Z" fill={stripe}/>
      <text transform="rotate(-6 55 65)" x="54" y="65" fill="#fff" fontFamily="Arial Black,Arial,sans-serif" fontWeight="1000" fontStyle="italic" fontSize="23" textAnchor="middle">{code}</text>
      <use href="#lv-star" transform="translate(53 36) scale(.56)" fill={stripe}/></svg>
  );
}
