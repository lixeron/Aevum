// ============================================================
// Aevum Engine — Core Types (v0.3)
// Theme-agnostic. All content comes from a ContentPack.
// ============================================================

export type AttributeId = "charisma" | "physicality" | "intellect" | "resolve" | "empathy";
export const ATTRIBUTE_IDS: AttributeId[] = ["charisma", "physicality", "intellect", "resolve", "empathy"];

export const RANK_THRESHOLDS = [50, 150, 350, 700, 1200];

export interface XpTrack { xp: number }

export interface States {
  happiness: number;
  health: number;
  stress: number;
  money: number;
}

export interface SkillDef { id: string; name: string; description: string }

// ---------- Behavior counters ----------
// Hidden tallies fed by choices. Drive trait unlocks/revokes and
// text variants. Pack-defined ids (e.g. violence, kindness, crime).
export type Counters = Record<string, number>;

// ---------- Traits: UNLOCKED through play, never assigned at birth ----------
export interface TraitDef {
  id: string;
  name: string;
  description: string;
  unlock: Requirement;      // checked at end of each year
  revoke?: Requirement;     // if met, trait is removed (redemption / decay)
  gainMultipliers?: { attribute?: Partial<Record<AttributeId, number>>; skill?: Record<string, number> };
  lossMultipliers?: { attribute?: Partial<Record<AttributeId, number>>; skill?: Record<string, number> };
}

export interface WantDef {
  id: string; name: string; description: string;
  minAge?: number; maxAge?: number;
  fulfilledByFlag: string;
  happinessOnFulfill: number;
  moodDragPerYear: number;
}

export interface Effect {
  attributeXp?: Partial<Record<AttributeId, number>>;
  skillXp?: Record<string, number>;
  states?: Partial<States>;
  addCounters?: Counters;          // negative values allowed (fading tendencies)
  setFlags?: string[];
  clearFlags?: string[];
  queueEvent?: { eventId: string; inYears: number };
  log?: string;
}

export interface Requirement {
  minAge?: number; maxAge?: number;
  attributeRank?: Partial<Record<AttributeId, number>>;
  skillRank?: Record<string, number>;
  minCounters?: Counters;
  maxCounters?: Counters;          // e.g. { violence: 0 } = only if never violent
  hasFlags?: string[];
  missingFlags?: string[];
  minMoney?: number;
  maxMoney?: number;
}

export interface TextVariant { requires: Requirement; text: string }

export interface Choice {
  id: string;
  label: string;
  requires?: Requirement;   // unmet => shown greyed with gate visible
  hiddenUnless?: Requirement; // unmet => not shown at all (dark-path options)
  effects: Effect;
  // Risky choices can backfire: mashing through without reading has a body count.
  roll?: { chance: number; success: Effect; failure: Effect };
}

export interface EventDef {
  id: string;
  title: string;
  text: string;                    // default narration
  textVariants?: TextVariant[];    // first match wins — stat-tailored dialogue
  requires?: Requirement;
  weight?: number;
  oncePerLife?: boolean;
  chainOnly?: boolean;             // only fires via queueEvent
  cooldownYears?: number;          // min years between repeats (default 3)
  choices: Choice[];
}

export interface ContentPack {
  id: string;
  name: string;
  traits: TraitDef[];
  skills: SkillDef[];
  wants: WantDef[];
  events: EventDef[];
  namePool: string[];
  surnamePool: string[];
}

export interface Character {
  name: string; surname: string;
  age: number;
  alive: boolean;
  causeOfDeath?: string;
  attributes: Record<AttributeId, XpTrack>;
  skills: Record<string, XpTrack>;
  traitIds: string[];              // earned, not born with
  revokedTraitIds: string[];       // faded traits never return this life
  counters: Counters;
  states: States;
  flags: Set<string>;
  activeWantIds: string[];
  seenOnceEvents: Set<string>;
  lastEventAges: Record<string, number>;  // repetition cooldowns
  queuedEvents: { eventId: string; atAge: number }[];
  generation: number;
}

export interface Heirloom { id: string; name: string; effect: Effect }

export interface Dynasty {
  surname: string;
  generation: number;
  familyReputation: number;
  heirlooms: Heirloom[];
  chronicle: string[];
}

export function rankOf(xp: number): number {
  let rank = 0;
  for (const t of RANK_THRESHOLDS) { if (xp >= t) rank++; else break; }
  return rank;
}

export function stars(xp: number): string {
  const r = rankOf(xp);
  return "★".repeat(r) + "☆".repeat(5 - r);
}
