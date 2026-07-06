import { Character, Choice, ContentPack, Dynasty, EventDef, rankOf } from "./types.js";
import { Rng } from "./rng.js";
import { applyEffect, meetsRequirement } from "./character.js";

export interface YearResult { age: number; log: string[]; died: boolean }

const DEFAULT_COOLDOWN = 3;

export function eligibleEvents(pack: ContentPack, c: Character): EventDef[] {
  return pack.events.filter((e) => {
    if (e.chainOnly) return false;
    if (e.oncePerLife && c.seenOnceEvents.has(e.id)) return false;
    const last = c.lastEventAges[e.id];
    if (last !== undefined && c.age - last < (e.cooldownYears ?? DEFAULT_COOLDOWN)) return false;
    return meetsRequirement(c, e.requires);
  });
}

export function pickEventForYear(pack: ContentPack, c: Character, rng: Rng): EventDef | undefined {
  const dueIdx = c.queuedEvents.findIndex((q) => q.atAge <= c.age);
  if (dueIdx >= 0) {
    const [due] = c.queuedEvents.splice(dueIdx, 1);
    const ev = pack.events.find((e) => e.id === due.eventId);
    if (ev) return ev;
  }
  const pool = eligibleEvents(pack, c);
  if (pool.length === 0) return undefined;
  if (!rng.chance(0.45)) return undefined; // most years are quiet — pacing knob
  return rng.pickWeighted(pool, (e) => e.weight ?? 1);
}

// Choices: locked (requires unmet) render greyed with the gate visible;
// hidden (hiddenUnless unmet) don't render at all — for dark-path options
// that shouldn't tempt a player whose character isn't that person.
export function availableChoices(c: Character, ev: EventDef): { choice: Choice; unlocked: boolean }[] {
  return ev.choices
    .filter((choice) => meetsRequirement(c, choice.hiddenUnless))
    .map((choice) => ({ choice, unlocked: meetsRequirement(c, choice.requires) }));
}

export function resolveChoice(pack: ContentPack, c: Character, ev: EventDef, choice: Choice, rng: Rng): string[] {
  if (ev.oncePerLife) c.seenOnceEvents.add(ev.id);
  c.lastEventAges[ev.id] = c.age;
  const log = applyEffect(pack, c, choice.effects);
  if (choice.roll) {
    const won = rng.chance(choice.roll.chance);
    log.push(...applyEffect(pack, c, won ? choice.roll.success : choice.roll.failure));
  }
  return log;
}

function checkTraits(pack: ContentPack, c: Character): string[] {
  const log: string[] = [];
  for (const t of pack.traits) {
    const has = c.traitIds.includes(t.id);
    if (!has && !c.revokedTraitIds.includes(t.id) && meetsRequirement(c, t.unlock)) {
      c.traitIds.push(t.id);
      log.push(`  ◆ Trait unlocked: ${t.name} — ${t.description}`);
    } else if (has && t.revoke && meetsRequirement(c, t.revoke)) {
      c.traitIds = c.traitIds.filter((x) => x !== t.id);
      c.revokedTraitIds.push(t.id);
      log.push(`  ◇ Trait faded: ${t.name}`);
    }
  }
  return log;
}

export function endOfYear(pack: ContentPack, c: Character, dynasty: Dynasty, rng: Rng): YearResult {
  const log: string[] = [];

  // ---- Wants ----
  for (const w of pack.wants) {
    const active = c.activeWantIds.includes(w.id);
    const eligible =
      (w.minAge === undefined || c.age >= w.minAge) &&
      (w.maxAge === undefined || c.age <= w.maxAge) &&
      !c.flags.has(w.fulfilledByFlag);
    if (!active && eligible && c.activeWantIds.length < 3 && rng.chance(0.25)) {
      c.activeWantIds.push(w.id);
      log.push(`  ✦ New want: ${w.name}`);
    }
  }
  for (const wid of [...c.activeWantIds]) {
    const w = pack.wants.find((x) => x.id === wid)!;
    if (c.flags.has(w.fulfilledByFlag)) {
      c.activeWantIds = c.activeWantIds.filter((x) => x !== wid);
      applyEffect(pack, c, { states: { happiness: w.happinessOnFulfill } });
      log.push(`  ✔ Want fulfilled: ${w.name} (+${w.happinessOnFulfill} happiness)`);
    } else if (w.maxAge !== undefined && c.age > w.maxAge) {
      c.activeWantIds = c.activeWantIds.filter((x) => x !== wid);
      log.push(`  ✘ Want expired: ${w.name}`);
    } else {
      applyEffect(pack, c, { states: { happiness: -w.moodDragPerYear } });
    }
  }

  // ---- Trait unlock / revoke ----
  log.push(...checkTraits(pack, c));

  // ---- Deterministic erosion ----
  if (c.age > 50) applyEffect(pack, c, { attributeXp: { physicality: -(10 + Math.floor((c.age - 50) / 5) * 5) } });
  if (c.states.stress >= 70) log.push(...applyEffect(pack, c, { attributeXp: { resolve: -8 }, states: { health: -3 } }));

  // ---- Passive drift ----
  applyEffect(pack, c, { states: { stress: -3 } });

  // ---- Mortality ----
  c.age += 1;
  const baseDeathChance =
    c.age < 60 ? 0.002 : c.age < 75 ? 0.02 + (c.age - 60) * 0.004 : 0.08 + (c.age - 75) * 0.015;
  const healthPenalty = c.states.health < 30 ? 0.05 : c.states.health < 60 ? 0.01 : 0;
  const fitnessBonus = rankOf(c.attributes.physicality.xp) * 0.004;
  const deathChance = Math.max(0.001, baseDeathChance + healthPenalty - fitnessBonus);

  let died = false;
  if (c.states.health <= 0) {
    died = true;
    c.alive = false;
    c.causeOfDeath = "a body pushed past its limit";
    log.push(`  \u271d ${c.name} ${c.surname} died at ${c.age} (${c.causeOfDeath}).`);
  } else if (rng.chance(deathChance)) {
    died = true;
    c.alive = false;
    c.causeOfDeath = c.states.health < 30 ? "failing health" : c.age > 85 ? "old age" : "sudden illness";
    log.push(`  ✝ ${c.name} ${c.surname} died at ${c.age} (${c.causeOfDeath}).`);
  }
  return { age: c.age, log, died };
}
