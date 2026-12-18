export function FeatureSymbols() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
      <linearGradient id="lv-rival" x2="0.8" y2="1">
    <stop stopColor="#e69385"/>
      <stop offset=".3" stopColor="#b44136"/>
      <stop offset=".7" stopColor="#792628"/>
      <stop offset="1" stopColor="#421927"/>
  </linearGradient>

<linearGradient id="lv-road" x2="1" y2="1">
      <stop stopColor="#5d7790"/>
      <stop offset=".6" stopColor="#293e54"/>
      <stop offset="1" stopColor="#102532"/>
      </linearGradient>
<linearGradient id="lv-trim" x1="0" x2=".75" y1="0" y2="1">
      <stop stopColor="#fff1a1"/>
      <stop offset=".24" stopColor="#d79e3f"/>
      <stop offset=".5" stopColor="#ffeb9b"/>
      <stop offset="1" stopColor="#b67825"/>
      </linearGradient>
<pattern id="lv-dots" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#fff" opacity=".25"/></pattern>
      </defs>
    </svg>
  );
}

export function Versus() {
  return (
    <svg className="versus" viewBox="0 0 80 110" aria-hidden="true">
      <path d="M53 1 12 66H35L27 108 71 39H47Z" fill="#ffdb85" stroke="#fff0c5" strokeWidth="2"/>
      <circle cx="40" cy="54" r="35" fill="#101f20" stroke="#efce83" strokeWidth="2.5"/>
      <circle cx="40" cy="54" r="29" fill="none" stroke="#ffdd9a" strokeDasharray="2 3"/>
      <text x="38" y="64" fontSize="30" fill="#ffdd8e" textAnchor="middle" fontWeight="1000" fontFamily="Arial Black,Arial" fontStyle="italic">VS</text>
      </svg>
  );
}

const icons = [
"M3 3L7 4L19 16L16 19L4 7ZM14 21L21 14M18 18L22 22M14 8L18 4L21 3L20 7L16 11M3 14L10 21M2 22L10 14",
"M3 7H21M17 3L21 7L17 11M21 17H3M7 13L3 17L7 21",
"M12 2A7 7 0 1 0 12 16A7 7 0 1 0 12 2ZM8 15L6 22L12 19L18 22L16 15M12 6L13 8L15 9L13 10L12 12L11 10L9 9L11 8Z",
"M4 6H20V21H4ZM9 3V9M15 3V9M4 11H20M9 16L11 18L15 14",
"M7 3H17V10A5 5 0 0 1 7 10ZM7 5H3Q3 12 8 12M17 5H21Q21 12 16 12M12 15V20M7 21H17M10 10Q12 8 14 10"
];

export function FeatureIcon({ index, size = 18 }: { index: number; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d={icons[index]} />
    </svg>
  );
}

const colors = ["#194e47", "#543452", "#79302b", "#204970", "#4a396c", "#953d26", "#35475c", "#195044"];
const emblems = [
  <><text x="60" y="73" textAnchor="middle" fill="#ffdf80" fontFamily="Arial Black,Arial" fontStyle="italic" fontSize="34" fontWeight="1000" letterSpacing="-2">100</text></>,
  <><use href="#lv-cup" x="22" y="35" width="39" height="44" color="#f7bb46"/>
      <use href="#lv-cup" x="60" y="35" width="39" height="44" color="#f7bb46"/></>,
  <><path d="M31 48 46 56 60 39 74 56 89 48 82 76H38Z" fill="url(#lv-trim)"/>
      <path d="M40 82H80" stroke="#ffdc90" strokeWidth="5"/>
      <path d="M71 29 46 61H59L50 86 77 52H63Z" fill="#fff5cd" stroke="#893d2c" strokeWidth="2"/></>,
  <><path d="M37 80V57Q37 47 48 47H76M62 34 78 47 62 60" stroke="url(#lv-trim)" fill="none" strokeWidth="9" strokeLinejoin="round"/>
      <use href="#lv-star" transform="translate(70 76) scale(1.3)" fill="#fff4b2"/></>,
  <><circle cx="60" cy="61" r="23" fill="#fef2c8" stroke="url(#lv-trim)" strokeWidth="5"/>
      <path d="M60 36V29M53 28H67M79 45 85 39" stroke="#f8d690" strokeWidth="6"/>
      <path d="M60 44V62L73 68" stroke="#442a5a" strokeWidth="4" strokeLinecap="round" fill="none"/>
      <circle cx="60" cy="61" r="4" fill="#8b311a"/></>,
  <><path d="M66 26Q71 44 81 53 95 81 62 89 30 87 38 61L46 47 49 59Q62 51 66 26Z" fill="#ff9345"/>
      <path d="M67 50Q70 60 75 69 76 84 60 88 42 80 54 65L58 72Z" fill="#ffeb89"/>
      <path d="M60 84L65 69Q73 80 60 84" fill="#fff5ca"/></>,
  <><use href="#lv-cup" x="30" y="28" height="61" width="60" color="#e1eeff"/>
      <text x="60" y="58" fontSize="22" fill="#28415b" textAnchor="middle" fontWeight="900">2</text></>,
  <><g stroke="url(#lv-trim)" fill="none" strokeWidth="7">
      <circle cx="47" cy="61" r="18"/>
      <circle cx="73" cy="61" r="18"/></g>
      <path d="M33 41 38 34H55L61 41 47 48ZM59 41 65 34H82L87 41 73 48Z" fill="#fff6cb" stroke="#d1973f" strokeWidth="2"/></>,
];

export function Patch({ index, locked = false }: { index: number; locked?: boolean }) {
  const base = [
    "M60 4 105 20 101 68Q99 97 60 115 21 97 19 68L15 20Z",
    "M60 4A56 56 0 1 1 59.99 4Z",
    "M60 4 104 27 111 78 81 110 39 110 9 78 16 27Z",
  ][index % 3];
  const color = colors[index];
  const face = locked ? <><rect x="43" y="51" width="34" height="29" fill="#efe6cc" rx="5"/>
      <path d="M50 56V46A10 10 0 0 1 70 46V56" stroke="#efe6cc" strokeWidth="6" fill="none"/>
      <path d="M60 61V70" stroke="#36312b" strokeWidth="5" strokeLinecap="round"/></> : emblems[index];
  return (
    <svg className="patch" viewBox="0 0 120 120" aria-hidden="true">
      <path d={base} fill={color} stroke="#1b302b" strokeWidth="5"/>
      <path d={base} fill="url(#lv-dots)" stroke="url(#lv-trim)" strokeWidth="4"/>
      <path d={base} transform="translate(7.2 7.2) scale(.88)" fill="none" stroke="#ffe2a0" strokeDasharray="2 3" strokeWidth="1.65"/>
      <g fill="#ffd777">
      <use href="#lv-star" transform="translate(45 23) scale(.4)"/>
      <use href="#lv-star" transform="translate(60 20) scale(.58)"/>
      <use href="#lv-star" transform="translate(75 23) scale(.4)"/></g>{face}<path d="M20 83Q60 99 100 83L96 97Q60 111 24 97Z" fill="url(#lv-trim)" stroke="#422807" strokeWidth="1.5"/>
      <path d="M29 91Q60 102 91 91" fill="none" stroke="#754818" strokeWidth="2" strokeDasharray="2 2"/>
      </svg>
  );
}

export function ShameTrophy({ rank }: { rank: number }) {
  const leaves = Array.from({ length: 7 }, (_, i) => (
    <g key={i} transform={`translate(${18 + (i - 3) ** 2 * 2} ${30 + i * 12}) rotate(${-48 + i * 14})`}>
      <path d="M0 2Q-16 0 -14 -14Q-1 -12 0 2M0 3Q1 -13 13 -13Q14 -2 0 3" fill="url(#lv-trim)" stroke="#855222" strokeWidth=".8"/>
    </g>
  ));
  return (
    <svg viewBox="0 0 182 139" className="icon" aria-hidden="true">
      <circle cx="91" cy="65" r="59" fill="#2e191c66" stroke="#f6c766" strokeDasharray="2 5"/><g>{leaves}</g>
      <g transform="translate(182 0) scale(-1 1)">{leaves}</g>
      <use href="#lv-last" x="36" y="6" width="110" height="115"/>
      <path d="M47 111H135L143 130H39Z" fill="#231d22" stroke="#d9ab66" strokeWidth="1.6"/>
      <path d="M56 114H126V126H56Z" fill="url(#lv-trim)"/>
      <text x="91" y="124" fontWeight="900" fontFamily="Arial" textAnchor="middle" fontSize="10" fill="#482423" letterSpacing="1.5">NO. {rank}</text>
      </svg>
  );
}

export function Confetti() {
  const palette = ["#fff1b7", "#e8ae51", "#73e1b9", "#e07c4f"];
  return (
    <svg className="confetti" viewBox="0 0 900 250" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 65 }, (_, i) => {
        const x = (i * 137 + 15) % 900;
        const y = (i * i * 13 + 21 * i + 11) % 248;
        if (x > 22 && x < 420 && y > 14 && y < 212) return null;
        return <rect key={i} x={x} y={y} width={i % 2 ? 5 : 9} height={i % 2 ? 13 : 4}
          rx=".8" transform={`rotate(${i * 39 % 180} ${x} ${y})`} opacity=".78" fill={palette[i % 4]} />;
      })}
    </svg>
  );
}
