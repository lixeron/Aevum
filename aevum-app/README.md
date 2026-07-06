# AEVUM v0.4.4 — the "you were right" build
A legacy roguelike life sim. A life is a run. Death is succession. The dynasty is the save file.

## UPDATE (run once)
```powershell
npm install
npx expo install --fix
npx expo start -c
```

## Fixes, each with its cause
- SPLASH RESTORED: the "glitched black blob" was my one-color ink
  recolor of your logo — it flattened the mark's internal shapes into a
  silhouette. Reverted: the original full-color mark now sits directly
  on the warm white, no plate. (Long-term: an official light-ground
  logo variant from you is the correct asset.)
- WHITE OUTLINE ON TREE: semi-transparent edge pixels were keeping
  their original checker-white color. Re-extracted with color bleeding
  (edge pixels inherit the nearest true tree color) and inward
  feathering. The halo is gone on all three grounds.
- TREE / GROUND CONNECTION: hill colors now contrast with the sky
  bottom so the crest actually reads, the crest sits at root height,
  and a soft contact shadow welds the roots to the ground.
- STARS: the "+ signs" are gone. Sparkles are now a real tapered
  four-point star with baked glow (assets/star4.png), limited to three
  per sky, breathing subtly. The rest stay as small dots.
- MUSIC LOOP GAP: mp3 files cannot loop gaplessly — the format bakes
  priming silence into every file. Your game track is now decoded,
  silence-trimmed, tail crossfaded into head (equal-power, 1.5s), and
  shipped as WAV. The loop is mathematically seamless. Same treatment
  available for the title track on request (kept mp3 for now since the
  seam only occurs every 3.5 min).
- TEXT CUT OFF BY AGE BUTTON: feed bottom padding now clears the
  overhanging button; the newest line always scrolls above it.
- LAUREL & GEAR, WHERE THEY LIVE: gear = title menu row + in-game
  header. Trophy = Trophies button + sheet rows. Laurel = Trophies
  sheet title, Credits card, and the death card (visible when a life
  ends). They were wired before; the laurel just lived in places you
  hadn't hit yet — now it's also in two spots reachable from the title.
