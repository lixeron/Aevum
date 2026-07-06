// ============================================================
// Aevum themes + settings.
// Three palettes sharing one token shape, so every screen —
// title included — retints from a single switch in Settings.
// ============================================================
import React, { createContext, useContext, useMemo, useState } from "react";
import { applyMusicSettings, sfxFlags } from "./game/sound";

export interface Theme {
  isDark: boolean;
  paper: string; card: string; cardAlt: string; line: string;
  ink: string; sub: string; faint: string;
  brass: string; brassDark: string; brassSoft: string;
  ember: string; emberSoft: string;
  moss: string; mossSoft: string;
  night: string;           // title-screen ground
  onBrass: string;         // text on accent buttons
}

const light: Theme = {
  isDark: false,
  paper: "#FAF6EE", card: "#FFFFFF", cardAlt: "#F3EDE0", line: "#E8E0D0",
  ink: "#2A2117", sub: "#6F6353", faint: "#A79B87",
  brass: "#B08A3E", brassDark: "#8C6B2B", brassSoft: "#F0E5CE",
  ember: "#C2492E", emberSoft: "#F6E0DA",
  moss: "#5E7A4B", mossSoft: "#E4EBDC",
  night: "#17130E", onBrass: "#FFF8EC",
};

const sage: Theme = {
  isDark: false,
  paper: "#ECE7D6", card: "#F8F4E7", cardAlt: "#E0DAC3", line: "#D3CBB1",
  ink: "#2C291D", sub: "#67654E", faint: "#98947B",
  brass: "#7C8F6D", brassDark: "#57694A", brassSoft: "#DFE6D0",
  ember: "#B5482E", emberSoft: "#F0DDD4",
  moss: "#557046", mossSoft: "#DCE6D2",
  night: "#1C1F15", onBrass: "#F6F8EE",
};

const dark: Theme = {
  isDark: true,
  paper: "#141B2D", card: "#1D2740", cardAlt: "#273354", line: "#33406A",
  ink: "#EDF1FB", sub: "#A8B3CF", faint: "#677292",
  brass: "#C9A25A", brassDark: "#E2C67F", brassSoft: "#3D3722",
  ember: "#E0684E", emberSoft: "#4A2C25",
  moss: "#8FB07A", mossSoft: "#2B3B2B",
  night: "#0E1322", onBrass: "#1A140A",
};

export const THEMES = {
  light: { theme: light, label: "Normal Light" },
  sage: { theme: sage, label: "Warm Sage" },
  dark: { theme: dark, label: "Starry Dark" },
} as const;
export type ThemeName = keyof typeof THEMES;

// Game type: Cinzel carries the wordmark and headings (a stone-carved
// classical serif — the dynasty voice); Alegreya carries body text
// (a bookish serif — the chronicle voice). Loaded in App.tsx.
export const fonts = {
  display: "Cinzel-Bold",
  displayBlack: "Cinzel-Black",
  displayLight: "Cinzel-Regular",
  body: "Alegreya-Regular",
  bodyMedium: "Alegreya-Medium",
  bodyBold: "Alegreya-Bold",
} as const;

export const radius = { sm: 10, md: 14, lg: 22, pill: 999 } as const;
export const space = (n: number) => n * 4;
export const shadow = {
  card: { shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  float: { shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 8 },
} as const;

interface Settings {
  theme: Theme;
  themeName: ThemeName;
  setThemeName: (n: ThemeName) => void;
  sound: boolean; setSound: (v: boolean) => void;
  haptics: boolean; setHaptics: (v: boolean) => void;
  music: boolean; setMusic: (v: boolean) => void;
  musicVol: number; setMusicVol: (v: number) => void;
}

const Ctx = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>("light");
  const [sound, setSoundState] = useState(true);
  const [haptics, setHapticsState] = useState(true);
  const [music, setMusicState] = useState(true);
  const [musicVol, setMusicVolState] = useState(0.7);

  const value = useMemo<Settings>(() => ({
    theme: THEMES[themeName].theme,
    themeName,
    setThemeName,
    sound,
    setSound: (v) => { sfxFlags.sound = v; setSoundState(v); },
    haptics,
    setHaptics: (v) => { sfxFlags.haptics = v; setHapticsState(v); },
    music,
    setMusic: (v) => { sfxFlags.music = v; setMusicState(v); applyMusicSettings(); },
    musicVol,
    setMusicVol: (v) => { sfxFlags.musicVol = v; setMusicVolState(v); applyMusicSettings(); },
  }), [themeName, sound, haptics, music, musicVol]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings(): Settings {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSettings outside SettingsProvider");
  return v;
}
export function useTheme(): Theme {
  return useSettings().theme;
}
