// ============================================================
// Audio layer: SFX + looping music with a settings-driven mixer.
// Placeholder loops ship in assets/music — replace title.wav and
// game.wav with your real tracks (wav or mp3; if mp3, update the
// two require() lines below) and nothing else needs to change.
// ============================================================
import { createAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";

// Mutable flags driven by Settings.
export const sfxFlags = { sound: true, haptics: true, music: true, musicVol: 0.7 };

const tap = createAudioPlayer(require("../assets/tap.wav"));
const page = createAudioPlayer(require("../assets/page.wav"));
const open_ = createAudioPlayer(require("../assets/open.wav"));
const close_ = createAudioPlayer(require("../assets/close.wav"));
const good = createAudioPlayer(require("../assets/good.wav"));
const bad = createAudioPlayer(require("../assets/bad.wav"));
const hurt = createAudioPlayer(require("../assets/hurt.wav"));
const birth = createAudioPlayer(require("../assets/birth.wav"));
const rustle = createAudioPlayer(require("../assets/rustle.wav"));
tap.volume = 0.55;
page.volume = 0.55;
open_.volume = 0.5;
close_.volume = 0.5;
good.volume = 0.6;
bad.volume = 0.6;
hurt.volume = 0.65;
birth.volume = 0.65;
rustle.volume = 0.4;

// ---- Music -------------------------------------------------
const titleTrack = createAudioPlayer(require("../assets/music/title.mp3"));
const gameTrack = createAudioPlayer(require("../assets/music/game.wav"));
titleTrack.loop = true;
gameTrack.loop = true;

type TrackName = "title" | "game" | null;
let current: TrackName = null;

function trackOf(n: TrackName) {
  return n === "title" ? titleTrack : n === "game" ? gameTrack : null;
}

export function applyMusicSettings() {
  const vol = sfxFlags.music ? sfxFlags.musicVol : 0;
  titleTrack.volume = vol;
  gameTrack.volume = vol;
  const t = trackOf(current);
  if (!t) return;
  try {
    if (!sfxFlags.music) t.pause();
    else t.play();
  } catch {}
}

export function playMusic(name: Exclude<TrackName, null>) {
  if (current === name) { applyMusicSettings(); return; }
  const prev = trackOf(current);
  try { prev?.pause(); prev?.seekTo(0); } catch {}
  current = name;
  const next = trackOf(name)!;
  try {
    next.seekTo(0);
    next.volume = sfxFlags.music ? sfxFlags.musicVol : 0;
    if (sfxFlags.music) next.play();
  } catch {}
}

export function stopMusic() {
  const t = trackOf(current);
  try { t?.pause(); t?.seekTo(0); } catch {}
  current = null;
}

// ---- SFX ---------------------------------------------------
function replay(p: { seekTo: (s: number) => void; play: () => void }) {
  try { p.seekTo(0); p.play(); } catch {}
}
function haptic(style: Haptics.ImpactFeedbackStyle) {
  if (sfxFlags.haptics) Haptics.impactAsync(style).catch(() => {});
}

export function sfxTap() {
  if (sfxFlags.sound) replay(tap);
  haptic(Haptics.ImpactFeedbackStyle.Light);
}
export function sfxPage() {
  if (sfxFlags.sound) replay(page);
  haptic(Haptics.ImpactFeedbackStyle.Medium);
}
// Sheets and overlays
export function sfxOpen() {
  if (sfxFlags.sound) replay(open_);
  haptic(Haptics.ImpactFeedbackStyle.Light);
}
export function sfxClose() {
  if (sfxFlags.sound) replay(close_);
}
// Event tone stingers — good news, bad news, physical harm, a birth.
export function sfxGood() {
  if (sfxFlags.sound) replay(good);
  haptic(Haptics.ImpactFeedbackStyle.Light);
}
export function sfxBad() {
  if (sfxFlags.sound) replay(bad);
  haptic(Haptics.ImpactFeedbackStyle.Heavy);
}
export function sfxHurt() {
  if (sfxFlags.sound) replay(hurt);
  haptic(Haptics.ImpactFeedbackStyle.Heavy);
}
export function sfxRustle() {
  if (sfxFlags.sound) replay(rustle);
}
export function sfxBirth() {
  if (sfxFlags.sound) replay(birth);
  haptic(Haptics.ImpactFeedbackStyle.Medium);
}
