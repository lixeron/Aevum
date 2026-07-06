# Aevum UI v2 — "Parchment" overlay

## 1. Install the two new packages (REQUIRED — the app won't bundle without them)
From INSIDE aevum-app:

```powershell
npx expo install expo-audio expo-haptics
```

(`expo install`, not `npm install` — it picks the versions matching your SDK.)

## 2. Overlay these files into aevum-app (replace when asked)
- App.tsx                       -> replace
- theme.ts                      -> replace
- components\  (all 6 files)    -> replace folder contents
- game\        (useGame.ts, sound.ts) -> replace/add
- engine\simulation.ts          -> replace (event pacing: 45% of years now)
- assets\icon.png, tap.wav, page.wav -> add to assets

Everything else (packs\, rest of engine\) is unchanged.

## 3. Run with a clean cache
```powershell
npx expo start -c
```

## 4. Optional: make icon.png the real app icon
In app.json set "icon": "./assets/icon.png" (it's already 1024x1024).

## What changed
- Title screen (dark, logo, "Begin the line") -> game starts from a front door
- Light "Parchment" theme: warm paper bg, white cards, rounded everything
- Android status-bar cutoff fixed (SafeAreaView is iOS-only; real inset now)
- BitLife-shaped layout: avatar + money up top, life feed in the middle,
  bottom panel with Legacy / floating round Age button / You,
  three tappable vitals bars that open the full stats sheet
- Feed is chronological and auto-scrolls to the newest year; scrolling works
- Quiet years get a one-line entry so the story never stalls
- Event frequency cut roughly in half (0.45/year knob in engine/simulation.ts)
- Press-scale animation + haptic + click sound on every button;
  page-turn sound when an event opens
- New Legacy sheet: family reputation, heirlooms, chronicle of past lives
