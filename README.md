# AEVUM v0.3
A legacy roguelike life sim. A life is a run. Death is succession. The dynasty is the save file.

## UPDATE FROM v0.2 (run this once)
```powershell
cd ...\projects\games\aevum\aevum-app
npm install
npx expo install --fix
npx expo start -c
```
(One new dependency this round: react-native-safe-area-context — fixes the
Android nav-button overlap. `expo install --fix` pins it for your SDK.)

If starting completely fresh instead: extract this zip as ...\projects\games\aevum
and run the same three commands. package.json assumes Expo Go SDK 54; if your
Expo Go shows a different number, edit the "expo" line and rerun.

## New this round
- SPLASH INTRO: LIXERON logo -> fiction disclaimer -> title (tap to skip)
- TITLE MENU: Birth / Continue (unlocks with save system) / Trophies, gear top-right
- Tree growth animation fires only on Birth, then fades into the game
- THREE THEMES in Settings: Normal Light, Warm Sage, Starry Dark — retint
  every screen including the title
- SETTINGS HOVER (Dead Route style): themes, sound, vibration; in-game it
  also offers "Abandon line - return to title". Gear is always reachable.
- CONSEQUENCES: reckless choices now carry risk rolls that can end in the ER,
  a charge, or worse — and health hitting zero kills you. Mashing has a body count.
- Choice order is SHUFFLED per event (anti-scumming, same rule as Dead Route's quiz)
- Android nav bar no longer overlaps the bottom panel (safe-area insets)
- Smooth fade transitions between splash/title/game
- Trophies defined (8), locked until the save system lands

## Folder map
```
aevum\
  src\ + demo.ts     Terminal playground (content/balance testing)
  aevum-app\          THE GAME — complete, nothing to copy in
    App.tsx            splash -> title -> game flow
    themes.tsx         3 themes + settings state (was theme.ts)
    components\        SplashIntro, TitleScreen, HomeScreen, EventSheet,
                       StatsSheet, LegacySheet, SettingsOverlay, TrophiesSheet, ui
    game\              useGame + sound (sfx toggles; music slots ready)
    engine\ packs\     Simulation + Modern Life content
    assets\            icon.png, lixeron.png, tap.wav, page.wav
```

## Asset slots ready for Ethan-made art & music
- MUSIC: drop title.mp3 / game.mp3 in assets; wire-in point marked in game/sound.ts
- SPRITES replacing emoji placeholders (all transparent PNG):
  gear icon 96px; trophy icon 96px; laurel/legacy icon 96px;
  avatar portraits 256px square x5 (baby/child/teen/adult/elder);
  vitals icons 64px x3 (happy/health/stress)
- Lixeron logo: shipped as-is for the splash (black bg hides the horizontal crop)

## Tuning knobs
- Event frequency: 0.45 in engine/simulation.ts
- Risk odds: each risky choice's `roll.chance` in packs\modern-life\
- Themes: themes.tsx
