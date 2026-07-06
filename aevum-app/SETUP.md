# Aevum App — Setup (Windows / PowerShell)

You already have Node LTS. Two more things, then you're running on your phone.

## 1. Install Expo Go on your phone
Play Store -> "Expo Go". That's your dev preview — no Android Studio, no emulator.

## 2. Create the app and overlay these files

```powershell
# From your projects folder:
npx create-expo-app@latest aevum-app --template blank-typescript
cd aevum-app
```

Then copy from this zip INTO aevum-app, file by file (per your usual workflow):
- `App.tsx`            -> replace the template's App.tsx
- `theme.ts`           -> new file at root
- `engine\`            -> new folder at root
- `packs\`             -> new folder at root
- `game\`              -> new folder at root
- `components\`        -> new folder at root
- `assets\icon-concept.svg` -> into the template's existing assets folder

Do NOT copy: package.json, tsconfig.json, node_modules (the template's own
versions are correct for its Expo SDK).

## 3. Run it

```powershell
npx expo start
```

Scan the QR with Expo Go (phone and PC on the same Wi-Fi). If your network
blocks device discovery, use: `npx expo start --tunnel`

Edits hot-reload in about a second. That's the whole loop.

## What you should see
The Chronicle home screen: House name, your character, three vitals,
an empty ledger, and one brass button — AGE 1. Tap it. Events appear as
chapter pages; locked choices are greyed with their gate shown; dark
choices only exist for characters who've earned them. Die, and the
succession sheet passes the line to your heir.

## Handing to Antigravity for polish
Point it at `theme.ts` first — every color/type decision lives there, so
restyling the whole app is one file. Good polish targets:
- Load a real serif (Fraunces or Newsreader) via expo-font
- The star-rank rows in StatsSheet (Persona 5 energy)
- Icon: assets/icon-concept.svg -> refine -> export 1024px PNG -> app.json
Keep the rules: no decorative animation; functional transitions only.
