import type { DecorStyle, IconName, MascotStyle } from "../types/app";

const PATHS: Record<IconName, string> = {
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-7 0-3-2-5-3-7-1 2-2 2.5-3 2.5 0-3-1-6-3-8-1 4-5 6-5 11 0 4.3 3 8.5 7 8.5z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  landmark: '<path d="M3 22h18"/><path d="M6 18v-7M10 18v-7M14 18v-7M18 18v-7"/><path d="M12 2 3 7h18z"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  message: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
  languages: '<path d="M5 8h8M9 4v4M7 8c0 4 3 7 6 8"/><path d="M11 8c0 3-2 6-6 8"/><path d="m14 20 4-9 4 9M15.5 17h5"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2l-1.4 1.4 6.3 3.4-3.5 3.5-2.5-.5-1 1 3.5 2 2 3.5 1-1-.5-2.5 3.5-3.5 3.4 6.3z"/>',
  wallet: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
  coffee: '<path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v3M10 2v3M14 2v3"/>',
  headphones: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 15a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2zM3 15a2 2 0 0 0 2 2h1v-5H5a2 2 0 0 0-2 2z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  phone: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 18h.01"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  addbox: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z"/>',
  sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/>',
};

export const ICON_CHOICES: IconName[] = [
  "mic", "languages", "headphones", "book", "pen", "cpu", "code", "coffee",
  "dumbbell", "heart", "star", "target", "globe", "landmark", "plane", "wallet",
];

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  const path = PATHS[name as IconName] || PATHS.target;
  return (
    <svg
      className={`ic ${className}`.trim()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: path }}
    />
  );
}

export function IconTile({ name, index }: { name: string; index: number }) {
  return (
    <div className={`tile t${index % 3}`}>
      <Icon name={name} />
    </div>
  );
}

export function IconPicker({
  value,
  onChange,
}: {
  value: IconName;
  onChange: (name: IconName) => void;
}) {
  return (
    <div className="icons">
      {ICON_CHOICES.map((name) => (
        <label key={name}>
          <input
            type="radio"
            checked={value === name}
            onChange={() => onChange(name)}
          />
          <span>
            <Icon name={name} />
          </span>
        </label>
      ))}
    </div>
  );
}

export function FireSvg() {
  return (
    <div className="flame" aria-hidden="true">
      <svg className="fire-svg" viewBox="0 0 48 56">
        <defs>
          <linearGradient id="fireOuter" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="var(--p)" />
            <stop offset="55%" stopColor="#e0456b" />
            <stop offset="100%" stopColor="#ff9a76" />
          </linearGradient>
          <linearGradient id="fireInner" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ff7b89" />
            <stop offset="60%" stopColor="#ffc38b" />
            <stop offset="100%" stopColor="#fff3d6" />
          </linearGradient>
        </defs>
        <ellipse className="fire-glow" cx="24" cy="46" rx="13" ry="4" />
        <path
          className="fire-back"
          fill="url(#fireOuter)"
          d="M24 52c9.5 0 16-6.2 16-15.5 0-7-4.5-11.8-7-16.5-2.1 4.2-4.3 5.4-6.4 5.4 0-6.8-2.3-13.6-6.8-18.4-2.2 9-11.8 13.6-11.8 25C8 42.2 14.8 52 24 52z"
        />
        <path
          className="fire-core"
          fill="url(#fireInner)"
          d="M24.5 50c5.2 0 8.8-3.5 8.8-8.8 0-4.2-2.6-7.2-4.2-10-1.1 2.3-2.4 3-3.6 3 0-3.8-1.2-7.5-3.8-10.2-1.3 5-6.4 7.6-6.4 14 0 5.6 4 12 9.2 12z"
        />
        <circle className="spark s1" cx="19" cy="18" r="1.6" />
        <circle className="spark s2" cx="30" cy="20" r="1.3" />
        <circle className="spark s3" cx="24" cy="12" r="1.1" />
      </svg>
    </div>
  );
}

function FlowerSvg({ cx, cy, r, rot }: { cx: number; cy: number; r: number; rot: number }) {
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={i}
          cx={cx}
          cy={cy - r * 0.95}
          rx={r * 0.62}
          ry={r * 0.95}
          transform={`rotate(${i * 72} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.28} fill="currentColor" fillOpacity=".35" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * 60 * Math.PI) / 180;
        return (
          <circle
            key={i}
            cx={cx + Math.cos(a) * r * 0.5}
            cy={cy + Math.sin(a) * r * 0.5}
            r={r * 0.05}
            fill="currentColor"
          />
        );
      })}
    </g>
  );
}

export function FloralFlourish() {
  return (
    <svg viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
      <path d="M12 232C40 190 62 176 92 148S150 96 196 40" />
      <path d="M16 228C44 190 68 178 98 152S152 102 198 46" strokeWidth=".6" />
      <path d="M92 148c-34 6-44 44-18 54 22 8 36-14 22-28-10-8-22 0-18 10" />
      <path d="M130 112c28-26 70-8 66 22-3 22-30 26-38 10-6-12 6-22 16-16" />
      <path d="M60 176c-10-26 8-52 36-48" />
      <path d="M168 70c12-34-6-58-34-54-20 3-26 24-12 32 12 6 22-4 16-12" />
      <path d="M196 40c14-8 24-4 30 4M196 40c-2-14 4-24 14-28" />
      <FlowerSvg cx={78} cy={112} r={20} rot={-20} />
      <FlowerSvg cx={150} cy={66} r={16} rot={25} />
      <FlowerSvg cx={212} cy={24} r={9} rot={0} />
      <FlowerSvg cx={44} cy={206} r={10} rot={40} />
      <circle cx="30" cy="150" r="2" />
      <circle cx="118" cy="188" r="2.4" />
      <circle cx="170" cy="150" r="2" />
      <circle cx="222" cy="80" r="2.2" />
      <circle cx="104" cy="60" r="1.8" />
      <circle cx="20" cy="100" r="1.6" />
    </svg>
  );
}

export function DecorLayer({
  style,
  bgImage,
  bgOpacity = 0.22,
}: {
  style: DecorStyle;
  bgImage?: string;
  bgOpacity?: number;
}) {
  if (style === "none") return null;
  if (style === "custom" && bgImage) {
    return (
      <div className="decor" aria-hidden="true">
        <div
          className="decor-photo"
          style={{ backgroundImage: `url(${bgImage})`, opacity: bgOpacity }}
        />
      </div>
    );
  }
  if (style === "stars") {
    return (
      <div className="decor" aria-hidden="true">
        <div className="deco" style={{ top: -8, right: -16, width: 240, opacity: 0.2 }}>
          <svg viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M180 38l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" />
            <path d="M118 82l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
            <path d="M196 132l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" />
            <circle cx="152" cy="54" r="2" fill="currentColor" />
            <circle cx="164" cy="108" r="2.2" fill="currentColor" />
            <circle cx="96" cy="46" r="1.6" fill="currentColor" />
            <circle cx="212" cy="96" r="1.5" fill="currentColor" />
          </svg>
        </div>
      </div>
    );
  }
  return (
    <div className="decor" aria-hidden="true">
      <div
        className="deco"
        style={{ top: -14, right: -48, width: 290, transform: "rotate(2deg)", opacity: 0.18 }}
      >
        <FloralFlourish />
      </div>
    </div>
  );
}

export function MascotArt({
  mascot,
  mascotImage,
}: {
  mascot: MascotStyle;
  mascotImage?: string;
}) {
  if (mascot === "none") return null;
  if (mascot === "custom" && mascotImage) {
    return <img src={mascotImage} alt="" width={96} height={96} className="auth-bunny auth-mascot-photo" />;
  }
  if (mascot === "floral") {
    return (
      <div className="auth-bunny auth-mascot-svg" aria-hidden="true">
        <FloralFlourish />
      </div>
    );
  }
  if (mascot === "star") {
    return (
      <div className="logo" style={{ margin: "0 auto 4px" }} aria-hidden="true">
        <Icon name="sparkles" />
      </div>
    );
  }
  return <img src="./bunny.png" alt="" width={96} height={96} className="auth-bunny" />;
}
