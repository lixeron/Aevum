import { useCallback, useMemo, useReducer, useRef, useState } from "react";
import { Character, Dynasty, EventDef, Choice } from "../engine/types";
import { Rng } from "../engine/rng";
import { createCharacter } from "../engine/character";
import { createDynasty, succeed } from "../engine/succession";
import { pickEventForYear, resolveChoice, endOfYear } from "../engine/simulation";
import { modernLife } from "../packs/modern-life/pack";
import { sfxBad, sfxBirth, sfxGood, sfxHurt, sfxPage } from "./sound";

export interface FeedEntry {
  key: string;
  age: number;
  lines: string[];
  kind: "year" | "death" | "succession";
}

// Quiet years still get a line — the chronicle never feels stalled.
const QUIET_LINES: ((age: number) => string)[] = [
  () => "A quiet year. Nothing worth writing down — which is its own kind of good.",
  () => "The seasons did their usual work.",
  (a) => (a < 13 ? "School, sleep, repeat." : a < 30 ? "Work, sleep, repeat." : "The days blurred pleasantly together."),
  () => "An ordinary year, remembered mostly for its weather.",
  (a) => (a >= 60 ? "The garden did well this year." : "A year that felt shorter than the last one."),
  () => "Small routines, small comforts.",
];

export function useGame(seed: number = Date.now() % 1000000) {
  const [, force] = useReducer((x: number) => x + 1, 0);

  const pack = modernLife;
  const rngRef = useRef(new Rng(seed));
  const dynastyRef = useRef<Dynasty>(createDynasty(pack, rngRef.current));
  const characterRef = useRef<Character>(createCharacter(pack, dynastyRef.current, rngRef.current));

  const [feed, setFeed] = useState<FeedEntry[]>([]);
  const [pendingEvent, setPendingEvent] = useState<EventDef | null>(null);
  const [lifeOver, setLifeOver] = useState(false);

  // Chronological: oldest at top, newest appended at bottom (the feed
  // auto-scrolls to the end). Reads like a life actually reads.
  const pushEntry = useCallback((entry: FeedEntry) => {
    setFeed((f) => [...f, entry]);
  }, []);

  const closeYear = useCallback(
    (eventLines: string[]) => {
      const c = characterRef.current;
      // Snapshot before the year resolves so we can score the outcome's
      // tone: big health loss reads as pain, death is somber, meaningful
      // gains chime. Small drifts stay silent — stingers must stay rare
      // or they become noise.
      const before = { health: c.states.health, happiness: c.states.happiness, money: c.states.money };
      const result = endOfYear(pack, c, dynastyRef.current, rngRef.current);
      let lines = [...eventLines, ...result.log.map((l) => l.trim())];
      if (lines.length === 0) {
        lines = [QUIET_LINES[rngRef.current.int(0, QUIET_LINES.length - 1)](result.age)];
      }
      pushEntry({
        key: `y${result.age}-${Math.floor(rngRef.current.next() * 1e9)}`,
        age: result.age,
        lines,
        kind: result.died ? "death" : "year",
      });
      if (result.died) {
        setLifeOver(true);
        sfxBad();
      } else {
        const dHealth = c.states.health - before.health;
        const dHappy = c.states.happiness - before.happiness;
        const dMoney = c.states.money - before.money;
        if (dHealth <= -15) sfxHurt();
        else if (dHealth <= -8 || dHappy <= -12) sfxBad();
        else if (dHappy >= 12 || dMoney >= 5000 || dHealth >= 10) sfxGood();
      }
      force();
    },
    [pack, pushEntry]
  );

  const ageUp = useCallback(() => {
    if (lifeOver || pendingEvent) return;
    const ev = pickEventForYear(pack, characterRef.current, rngRef.current);
    if (ev) {
      sfxPage();
      setPendingEvent(ev);
    } else {
      closeYear([]);
    }
  }, [lifeOver, pendingEvent, pack, closeYear]);

  const choose = useCallback(
    (choice: Choice) => {
      if (!pendingEvent) return;
      const ev = pendingEvent;
      setPendingEvent(null);
      const lines = resolveChoice(pack, characterRef.current, ev, choice, rngRef.current).map((l) => l.trim());
      closeYear([`${ev.title} — ${choice.label}`, ...lines]);
    },
    [pendingEvent, pack, closeYear]
  );

  const continueLine = useCallback(() => {
    const heir = succeed(pack, dynastyRef.current, characterRef.current, rngRef.current);
    characterRef.current = heir;
    setLifeOver(false);
    sfxBirth();
    setFeed([]);
    pushEntry({
      key: `succ-${dynastyRef.current.generation}`,
      age: 0,
      lines: [
        `${heir.name} ${heir.surname} is born — Generation ${heir.generation}.`,
        "The line continues: a fifth of what was learned, half of what was earned.",
        ...(dynastyRef.current.heirlooms.length
          ? [`Heirlooms: ${dynastyRef.current.heirlooms.map((h) => h.name).join(", ")}`]
          : []),
      ],
      kind: "succession",
    });
    force();
  }, [pack, pushEntry]);

  return useMemo(
    () => ({
      pack,
      character: characterRef.current,
      dynasty: dynastyRef.current,
      feed,
      pendingEvent,
      lifeOver,
      ageUp,
      choose,
      continueLine,
    }),
    [pack, feed, pendingEvent, lifeOver, ageUp, choose, continueLine]
  );
}

export type Game = ReturnType<typeof useGame>;

export function stageEmoji(age: number): string {
  if (age < 3) return "👶";
  if (age < 13) return "🧒";
  if (age < 20) return "🧑";
  if (age < 60) return "🧔";
  return "🧓";
}
