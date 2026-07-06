import {
  ATTRIBUTE_IDS, AttributeId, Character, ContentPack, Dynasty,
  Effect, EventDef, Requirement, rankOf,
} from "./types.js";
import { Rng } from "./rng.js";

export function createCharacter(
  pack: ContentPack, dynasty: Dynasty, rng: Rng,
  opts?: {
    name?: string;
    inheritedAttributeXp?: Partial<Record<AttributeId, number>>;
    inheritedSkillXp?: Record<string, number>;
  }
): Character {
  const attributes = {} as Character["attributes"];
  for (const id of ATTRIBUTE_IDS) {
    attributes[id] = { xp: rng.int(0, 40) + (opts?.inheritedAttributeXp?.[id] ?? 0) };
  }
  const skills: Character["skills"] = {};
  for (const s of pack.skills) skills[s.id] = { xp: opts?.inheritedSkillXp?.[s.id] ?? 0 };

  return {
    name: opts?.name ?? rng.pick(pack.namePool),
    surname: dynasty.surname,
    age: 0,
    alive: true,
    attributes,
    skills,
    traitIds: [],          // traits are EARNED through play
    revokedTraitIds: [],
    counters: {},
    states: { happiness: 60, health: 90, stress: 10, money: 0 },
    flags: new Set(),
    activeWantIds: [],
    seenOnceEvents: new Set(),
    lastEventAges: {},
    queuedEvents: [],
    generation: dynasty.generation,
  };
}

function mult(pack: ContentPack, c: Character, dir: "gainMultipliers" | "lossMultipliers", kind: "attribute" | "skill", id: string): number {
  let m = 1;
  for (const tid of c.traitIds) {
    const t = pack.traits.find((t) => t.id === tid);
    const table = t?.[dir]?.[kind] as Record<string, number> | undefined;
    if (table?.[id]) m *= table[id];
  }
  return m;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function applyEffect(pack: ContentPack, c: Character, e: Effect): string[] {
  const log: string[] = [];

  if (e.attributeXp) {
    for (const [id, raw] of Object.entries(e.attributeXp) as [AttributeId, number][]) {
      const scaled = Math.round(raw * mult(pack, c, raw >= 0 ? "gainMultipliers" : "lossMultipliers", "attribute", id));
      const before = rankOf(c.attributes[id].xp);
      c.attributes[id].xp = Math.max(0, c.attributes[id].xp + scaled);
      const after = rankOf(c.attributes[id].xp);
      if (after > before) log.push(`  ↑ ${id} reached rank ${after}`);
      if (after < before) log.push(`  ↓ ${id} eroded to rank ${after}`);
    }
  }

  if (e.skillXp) {
    for (const [id, raw] of Object.entries(e.skillXp)) {
      if (!(id in c.skills)) c.skills[id] = { xp: 0 };
      const scaled = Math.round(raw * mult(pack, c, raw >= 0 ? "gainMultipliers" : "lossMultipliers", "skill", id));
      const before = rankOf(c.skills[id].xp);
      c.skills[id].xp = Math.max(0, c.skills[id].xp + scaled);
      const after = rankOf(c.skills[id].xp);
      const name = pack.skills.find((s) => s.id === id)?.name ?? id;
      if (after > before) log.push(`  ↑ ${name} reached rank ${after}`);
      if (after < before) log.push(`  ↓ ${name} eroded to rank ${after}`);
    }
  }

  if (e.states) {
    const s = c.states;
    if (e.states.happiness) s.happiness = clamp(s.happiness + e.states.happiness, 0, 100);
    if (e.states.health) s.health = clamp(s.health + e.states.health, 0, 100);
    if (e.states.stress) s.stress = clamp(s.stress + e.states.stress, 0, 100);
    if (e.states.money) s.money += e.states.money;
  }

  if (e.addCounters) {
    for (const [k, v] of Object.entries(e.addCounters)) {
      c.counters[k] = Math.max(0, (c.counters[k] ?? 0) + v);
    }
  }

  if (e.setFlags) for (const f of e.setFlags) c.flags.add(f);
  if (e.clearFlags) for (const f of e.clearFlags) c.flags.delete(f);
  if (e.queueEvent) c.queuedEvents.push({ eventId: e.queueEvent.eventId, atAge: c.age + e.queueEvent.inYears });
  if (e.log) log.push(`  ${e.log}`);
  return log;
}

export function meetsRequirement(c: Character, r?: Requirement): boolean {
  if (!r) return true;
  if (r.minAge !== undefined && c.age < r.minAge) return false;
  if (r.maxAge !== undefined && c.age > r.maxAge) return false;
  if (r.minMoney !== undefined && c.states.money < r.minMoney) return false;
  if (r.maxMoney !== undefined && c.states.money > r.maxMoney) return false;
  if (r.attributeRank) {
    for (const [id, min] of Object.entries(r.attributeRank) as [AttributeId, number][]) {
      if (rankOf(c.attributes[id].xp) < min) return false;
    }
  }
  if (r.skillRank) {
    for (const [id, min] of Object.entries(r.skillRank)) {
      if (rankOf(c.skills[id]?.xp ?? 0) < min) return false;
    }
  }
  if (r.minCounters) {
    for (const [k, min] of Object.entries(r.minCounters)) if ((c.counters[k] ?? 0) < min) return false;
  }
  if (r.maxCounters) {
    for (const [k, max] of Object.entries(r.maxCounters)) if ((c.counters[k] ?? 0) > max) return false;
  }
  if (r.hasFlags) for (const f of r.hasFlags) if (!c.flags.has(f)) return false;
  if (r.missingFlags) for (const f of r.missingFlags) if (c.flags.has(f)) return false;
  return true;
}

// Stat-tailored narration: first matching variant wins, else default text.
export function eventText(c: Character, ev: EventDef): string {
  if (ev.textVariants) {
    for (const v of ev.textVariants) if (meetsRequirement(c, v.requires)) return v.text;
  }
  return ev.text;
}

export function describeRequirement(pack: ContentPack, r: Requirement): string {
  const parts: string[] = [];
  if (r.attributeRank) for (const [id, min] of Object.entries(r.attributeRank)) parts.push(`${id} ${"★".repeat(min as number)}`);
  if (r.skillRank) for (const [id, min] of Object.entries(r.skillRank)) {
    const name = pack.skills.find((s) => s.id === id)?.name ?? id;
    parts.push(`${name} ${"★".repeat(min as number)}`);
  }
  if (r.minMoney !== undefined) parts.push(`$${r.minMoney}`);
  if (r.hasFlags) parts.push(...r.hasFlags.map((f) => `requires: ${f}`));
  if (r.minAge !== undefined) parts.push(`age ${r.minAge}+`);
  if (r.minCounters) parts.push("a certain reputation");  // counters stay hidden from the player
  return parts.join(", ") || "locked";
}
