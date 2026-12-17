import type { FontPairId, RadiusStyle, ThemeConfig, ThemePresetId } from "../types/app";

export const THEME_STORAGE_KEY = "rumo-aos-sonhos-theme-v1";

export interface ThemePreset {
  id: Exclude<ThemePresetId, "custom">;
  label: string;
  accent: string;
  bg: string;
  card: string;
  isDark?: boolean;
  vars: Record<string, string>;
}

export const DEFAULT_THEME: ThemeConfig = {
  preset: "vinho",
  accent: "#8a1538",
  bg: "#fde6ee",
  card: "#ffffff",
  font: "editorial",
  decor: "floral",
  bgImage: "",
  bgOpacity: 0.22,
  mascot: "bunny",
  mascotImage: "",
  radius: "round",
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "vinho",
    label: "Vinho & Rosa",
    accent: "#8a1538",
    bg: "#fde6ee",
    card: "#ffffff",
    vars: {
      "--bg": "#fde6ee",
      "--bg-grad": "linear-gradient(165deg,#fbcfdd 0,#fde6ee 40%,#fff5f8)",
      "--card": "#ffffff",
      "--surface": "#fff8fa",
      "--ink": "#3a0d1d",
      "--muted": "#a3707f",
      "--p": "#8a1538",
      "--p2": "#e6a1b6",
      "--p3": "#fbdce6",
      "--dark": "#5f0d27",
      "--blue": "#fff0f4",
      "--pink": "#f8d3e0",
      "--line": "#f6dbe4",
      "--hero-a": "#c9456f",
      "--hero-b": "#6b0f2b",
      "--t0-bg": "#fbdce6",
      "--t1-bg": "#fff0f4",
      "--t1-fg": "#b83b62",
      "--t2-bg": "#f3c9d7",
      "--t2-fg": "#6b0f2b",
      "--c0": "#fbe6ed",
      "--c1": "#f6c6d4",
      "--c2": "#ec9bb3",
      "--c3": "#c9456f",
      "--c4": "#7a0f2e",
      "--shadow-rgb": "138,21,56",
    },
  },
  {
    id: "lavanda",
    label: "Lavanda",
    accent: "#6d4cf0",
    bg: "#efeafd",
    card: "#ffffff",
    vars: {
      "--bg": "#efeafd",
      "--bg-grad": "linear-gradient(165deg,#d9cffc 0,#efeafd 40%,#f7f4ff)",
      "--card": "#ffffff",
      "--surface": "#faf9ff",
      "--ink": "#1c1846",
      "--muted": "#8683a8",
      "--p": "#6d4cf0",
      "--p2": "#b6a6f7",
      "--p3": "#e6dffd",
      "--dark": "#1f1a4d",
      "--blue": "#dde5ff",
      "--pink": "#f5e3f6",
      "--line": "#ece8fa",
      "--hero-a": "#8c6df2",
      "--hero-b": "#4f35c9",
      "--t0-bg": "#e9e4fe",
      "--t1-bg": "#f7e6f8",
      "--t1-fg": "#b0479e",
      "--t2-bg": "#dfe8ff",
      "--t2-fg": "#3b63d8",
      "--c0": "#efecfa",
      "--c1": "#d5caf9",
      "--c2": "#b19cf5",
      "--c3": "#8c6df2",
      "--c4": "#5a3fd8",
      "--shadow-rgb": "80,60,170",
    },
  },
  {
    id: "matcha",
    label: "Matcha",
    accent: "#3d6b4c",
    bg: "#eef4ec",
    card: "#ffffff",
    vars: {
      "--bg": "#eef4ec",
      "--bg-grad": "linear-gradient(165deg,#dcead7 0,#eef4ec 42%,#f9fbf7)",
      "--card": "#ffffff",
      "--surface": "#f7faf6",
      "--ink": "#1e3325",
      "--muted": "#6e8575",
      "--p": "#3d6b4c",
      "--p2": "#a3c4ad",
      "--p3": "#dfece2",
      "--dark": "#23422e",
      "--blue": "#e6f2ec",
      "--pink": "#f1f4e3",
      "--line": "#e2ece0",
      "--hero-a": "#5b8e6b",
      "--hero-b": "#274a33",
      "--t0-bg": "#dfece2",
      "--t1-bg": "#eff5e6",
      "--t1-fg": "#537a3a",
      "--t2-bg": "#d5e7de",
      "--t2-fg": "#285947",
      "--c0": "#ebf2e9",
      "--c1": "#cde0cb",
      "--c2": "#9ec2a4",
      "--c3": "#5d8e6b",
      "--c4": "#2b5439",
      "--shadow-rgb": "45,86,58",
    },
  },
  {
    id: "cafe",
    label: "Café & Creme",
    accent: "#8c4a32",
    bg: "#f7efe8",
    card: "#fffdf9",
    vars: {
      "--bg": "#f7efe8",
      "--bg-grad": "linear-gradient(165deg,#eedccb 0,#f7efe8 42%,#fffcf8)",
      "--card": "#fffdf9",
      "--surface": "#fcf7f1",
      "--ink": "#331e15",
      "--muted": "#967a6c",
      "--p": "#8c4a32",
      "--p2": "#d9b09c",
      "--p3": "#f3e3d8",
      "--dark": "#4e2517",
      "--blue": "#f6ece1",
      "--pink": "#f2dfd6",
      "--line": "#efe2d7",
      "--hero-a": "#b5694c",
      "--hero-b": "#5d2b1a",
      "--t0-bg": "#f3e3d8",
      "--t1-bg": "#f8eee4",
      "--t1-fg": "#a35b36",
      "--t2-bg": "#ebd6c8",
      "--t2-fg": "#5d2b1a",
      "--c0": "#f4eae2",
      "--c1": "#e5cbb9",
      "--c2": "#d1a38a",
      "--c3": "#a66044",
      "--c4": "#612c1a",
      "--shadow-rgb": "110,55,35",
    },
  },
  {
    id: "noite",
    label: "Azul Noite",
    accent: "#9f87ff",
    bg: "#121324",
    card: "#1c1e36",
    isDark: true,
    vars: {
      "--bg": "#121324",
      "--bg-grad": "linear-gradient(165deg,#1d1f3d 0,#121324 48%,#0d0e1a)",
      "--card": "#1c1e36",
      "--surface": "#252746",
      "--ink": "#f2f1ff",
      "--muted": "#9e9ec4",
      "--p": "#a892ff",
      "--p2": "#53488a",
      "--p3": "#2a2b52",
      "--dark": "#8b70ff",
      "--blue": "#222748",
      "--pink": "#2e2245",
      "--line": "#2f3159",
      "--hero-a": "#6e56d6",
      "--hero-b": "#3b288c",
      "--t0-bg": "#2c2b56",
      "--t1-bg": "#362752",
      "--t1-fg": "#df9eff",
      "--t2-bg": "#233056",
      "--t2-fg": "#9cc0ff",
      "--c0": "#252746",
      "--c1": "#3b3573",
      "--c2": "#584da8",
      "--c3": "#7b6be0",
      "--c4": "#b29eff",
      "--shadow-rgb": "5,6,18",
    },
  },
];

export const FONT_PAIRS: Record<
  FontPairId,
  { label: string; desc: string; serif: string; sans: string; script: string; googleUrl?: string }
> = {
  editorial: {
    label: "Editorial",
    desc: "Playfair + Josefin + Script",
    serif: '"Playfair Display", Georgia, serif',
    sans: '"Josefin Sans", system-ui, sans-serif',
    script: '"Pinyon Script", "Snell Roundhand", cursive',
  },
  modern: {
    label: "Moderno",
    desc: "Plus Jakarta + Inter",
    serif: '"Plus Jakarta Sans", system-ui, sans-serif',
    sans: '"Inter", system-ui, sans-serif',
    script: '"Plus Jakarta Sans", system-ui, sans-serif',
    googleUrl: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap",
  },
  classic: {
    label: "Clássico",
    desc: "Cormorant + Lato + Script",
    serif: '"Cormorant Garamond", Georgia, serif',
    sans: '"Lato", system-ui, sans-serif',
    script: '"Pinyon Script", cursive',
    googleUrl: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Lato:wght@400;700&display=swap",
  },
  tech: {
    label: "Minimal Tech",
    desc: "Space Grotesk + DM Sans",
    serif: '"Space Grotesk", system-ui, sans-serif',
    sans: '"DM Sans", system-ui, sans-serif',
    script: '"Space Grotesk", system-ui, sans-serif',
    googleUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap",
  },
};

export const RADIUS_MAP: Record<RadiusStyle, { card: string; item: string; btn: string }> = {
  round: { card: "24px", item: "20px", btn: "14px" },
  soft: { card: "16px", item: "14px", btn: "11px" },
  sharp: { card: "10px", item: "9px", btn: "8px" },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean.padEnd(6, "0");
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a: string, b: string, ratio: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const m = (x: number, y: number) => Math.round(x + (y - x) * ratio).toString(16).padStart(2, "0");
  return `#${m(r1, r2)}${m(g1, g2)}${m(b1, b2)}`;
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function buildCustomVars(accent: string, bg: string, card: string): Record<string, string> {
  const darkBg = luminance(bg) < 0.45;
  const darkCard = luminance(card) < 0.45;
  const [ar, ag, ab] = hexToRgb(accent);
  const baseMix = darkCard ? "#000000" : "#ffffff";
  return {
    "--bg": bg,
    "--bg-grad": `linear-gradient(165deg, ${mixHex(bg, accent, darkBg ? 0.16 : 0.14)} 0, ${bg} 45%, ${mixHex(bg, baseMix, 0.35)})`,
    "--card": card,
    "--surface": mixHex(card, accent, darkCard ? 0.12 : 0.05),
    "--ink": darkCard ? "#f5f4fb" : mixHex(accent, "#1a0a12", 0.62),
    "--muted": darkCard ? "#a9a6c8" : mixHex(accent, "#7d727c", 0.55),
    "--p": accent,
    "--p2": mixHex(accent, card, 0.48),
    "--p3": mixHex(accent, card, darkCard ? 0.72 : 0.85),
    "--dark": darkCard ? accent : mixHex(accent, "#12040a", 0.32),
    "--blue": mixHex(card, accent, darkCard ? 0.18 : 0.08),
    "--pink": mixHex(card, accent, darkCard ? 0.24 : 0.14),
    "--line": mixHex(card, accent, darkCard ? 0.25 : 0.13),
    "--hero-a": mixHex(accent, "#ffffff", darkCard ? 0.05 : 0.22),
    "--hero-b": mixHex(accent, "#000000", 0.26),
    "--t0-bg": mixHex(accent, card, darkCard ? 0.74 : 0.85),
    "--t1-bg": mixHex(accent, card, darkCard ? 0.78 : 0.9),
    "--t1-fg": mixHex(accent, "#ffffff", darkCard ? 0.2 : 0.12),
    "--t2-bg": mixHex(accent, card, darkCard ? 0.68 : 0.8),
    "--t2-fg": darkCard ? "#ffffff" : mixHex(accent, "#000000", 0.22),
    "--c0": mixHex(card, accent, darkCard ? 0.16 : 0.1),
    "--c1": mixHex(card, accent, 0.28),
    "--c2": mixHex(card, accent, 0.48),
    "--c3": mixHex(card, accent, 0.72),
    "--c4": accent,
    "--shadow-rgb": darkBg ? "5,6,18" : `${ar},${ag},${ab}`,
  };
}

export function normalizeTheme(raw?: Partial<ThemeConfig> | null): ThemeConfig {
  return { ...DEFAULT_THEME, ...(raw || {}) };
}

export function loadCachedTheme(): ThemeConfig {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) return normalizeTheme(JSON.parse(raw));
  } catch {
    // ignore storage errors
  }
  return DEFAULT_THEME;
}

export function applyTheme(theme: ThemeConfig): void {
  const root = document.documentElement;
  const preset = THEME_PRESETS.find((p) => p.id === theme.preset);
  const vars = preset ? preset.vars : buildCustomVars(theme.accent, theme.bg, theme.card);
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));

  const font = FONT_PAIRS[theme.font] || FONT_PAIRS.editorial;
  root.style.setProperty("--serif", font.serif);
  root.style.setProperty("--sans", font.sans);
  root.style.setProperty("--script", font.script);
  root.dataset.font = theme.font;
  root.dataset.dark = preset?.isDark || luminance(theme.card) < 0.45 ? "1" : "0";

  if (font.googleUrl && !document.querySelector(`link[data-font="${theme.font}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = font.googleUrl;
    link.dataset.font = theme.font;
    document.head.appendChild(link);
  }

  const rad = RADIUS_MAP[theme.radius] || RADIUS_MAP.round;
  root.style.setProperty("--r-card", rad.card);
  root.style.setProperty("--r-item", rad.item);
  root.style.setProperty("--r-btn", rad.btn);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", vars["--dark"] || theme.accent);

  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
  } catch {
    // ignore quota errors
  }
}
