// ============================================================
// Parchment — Aevum's light theme (v2).
// Warm paper ground, ink text, brass accent. BitLife-bright
// legibility, but the palette stays ours: no other life sim
// looks like an heirloom.
// ============================================================
import { Platform, StatusBar } from "react-native";

export const colors = {
  paper: "#FAF6EE",      // app background — warm paper, not sterile white
  card: "#FFFFFF",       // sheets, buttons, panels
  cardAlt: "#F3EDE0",    // pressed / secondary surfaces
  line: "#E8E0D0",       // hairline borders
  ink: "#2A2117",        // primary text
  sub: "#6F6353",        // secondary text
  faint: "#A79B87",      // disabled / locked
  brass: "#B08A3E",      // THE accent
  brassDark: "#8C6B2B",  // accent text on light
  brassSoft: "#F0E5CE",  // accent tint fill
  ember: "#C2492E",      // erosion, danger, death
  emberSoft: "#F6E0DA",
  moss: "#5E7A4B",       // gains, fulfilled wants
  mossSoft: "#E4EBDC",
  night: "#17130E",      // title screen + icon ground (the old Chronicle ink)
} as const;

export const radius = { sm: 10, md: 14, lg: 22, pill: 999 } as const;

export const shadow = {
  card: {
    shadowColor: "#3A2E1C",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  float: {
    shadowColor: "#3A2E1C",
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
} as const;

// Android SafeAreaView is a no-op — this is the real top inset.
export const topInset = Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 0;

export const space = (n: number) => n * 4;
