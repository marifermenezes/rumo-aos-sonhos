export type TabId = "home" | "habit" | "trends" | "dreams";

export type IconName =
  | "home" | "flame" | "chart" | "check" | "plus" | "trash" | "clock"
  | "smile" | "logout" | "download" | "upload" | "trophy" | "globe"
  | "landmark" | "book" | "cpu" | "code" | "message" | "mic"
  | "languages" | "pen" | "dumbbell" | "target" | "heart" | "star"
  | "plane" | "wallet" | "coffee" | "headphones" | "bell" | "user"
  | "phone" | "share" | "addbox" | "close" | "palette" | "sparkles";

export interface Dream {
  id: string;
  name: string;
  icon: string;
  why: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  minutes: number;
  dreamId: string;
}

export interface Note {
  id: string;
  habitId: string;
  date: string;
  text: string;
}

export interface Goal {
  id: string;
  name: string;
  icon: string;
  target: number;
  dreamId: string;
}

export interface Deposit {
  id: string;
  goalId: string;
  amount: number;
  date: string;
}

export type ThemePresetId = "vinho" | "lavanda" | "matcha" | "cafe" | "noite" | "custom";
export type FontPairId = "editorial" | "modern" | "classic" | "tech";
export type DecorStyle = "floral" | "stars" | "none" | "custom";
export type MascotStyle = "bunny" | "floral" | "star" | "none" | "custom";
export type RadiusStyle = "round" | "soft" | "sharp";

export interface ThemeConfig {
  preset: ThemePresetId;
  accent: string;
  bg: string;
  card: string;
  font: FontPairId;
  decor: DecorStyle;
  bgImage?: string;
  bgOpacity?: number;
  mascot: MascotStyle;
  mascotImage?: string;
  radius: RadiusStyle;
}

export interface AppState {
  dreams: Dream[];
  habits: Habit[];
  logs: Record<string, string[]>;
  mood: Record<string, number>;
  notes: Note[];
  goals: Goal[];
  deposits: Deposit[];
  dailyMinutes: number;
  mins: Record<string, Record<string, number>>;
  displayName: string;
  avatar: string;
  theme: ThemeConfig;
}
