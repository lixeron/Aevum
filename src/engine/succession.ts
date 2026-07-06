import {
  ATTRIBUTE_IDS,
  AttributeId,
  Character,
  ContentPack,
  Dynasty,
  Heirloom,
} from "./types.js";
import { Rng } from "./rng.js";
import { applyEffect, createCharacter } from "./character.js";

// Fraction of the deceased's XP that passes to the heir.
export const HERITABILITY = 0.2;

export function createDynasty(pack: ContentPack, rng: Rng): Dynasty {
  return {
    surname: rng.pick(pack.surnamePool),
    generation: 1,
    familyReputation: 0,
    heirlooms: [],
    chronicle: [],
  };
}

export function recordLife(dynasty: Dynasty, c: Character): void {
  dynasty.chronicle.push(
    `Gen ${c.generation}: ${c.name} ${c.surname}, ${c.age} years — ${c.causeOfDeath ?? "unknown"}. Wealth at death: $${c.states.money}.`
  );
  // Reputation shifts with how the life ended.
  if (c.flags.has("criminal_record")) dynasty.familyReputation -= 10;
  if (c.flags.has("community_pillar")) dynasty.familyReputation += 10;
  if (c.states.money >= 100000) dynasty.familyReputation += 5;
  dynasty.familyReputation = Math.max(-100, Math.min(100, dynasty.familyReputation));
}

export function mintHeirlooms(dynasty: Dynasty, c: Character): void {
  // A wealthy life leaves a trust; a streetwise life leaves connections.
  if (c.states.money >= 50000 && !dynasty.heirlooms.some((h) => h.id === "family_trust")) {
    dynasty.heirlooms.push({
      id: "family_trust",
      name: "Family Trust",
      effect: { states: { money: Math.floor(c.states.money * 0.3) }, log: "Inherited the family trust." },
    });
  }
  if (c.flags.has("mafia_made") && !dynasty.heirlooms.some((h) => h.id === "old_connections")) {
    dynasty.heirlooms.push({
      id: "old_connections",
      name: "Old Connections",
      effect: { skillXp: { streetwise: 120 }, log: "The family name still opens certain doors." },
    });
  }
}

export function succeed(pack: ContentPack, dynasty: Dynasty, deceased: Character, rng: Rng): Character {
  recordLife(dynasty, deceased);
  mintHeirlooms(dynasty, deceased);
  dynasty.generation += 1;

  // Partial XP heritability.
  const inheritedAttributeXp: Partial<Record<AttributeId, number>> = {};
  for (const id of ATTRIBUTE_IDS) {
    inheritedAttributeXp[id] = Math.floor(deceased.attributes[id].xp * HERITABILITY);
  }
  const inheritedSkillXp: Record<string, number> = {};
  for (const [id, track] of Object.entries(deceased.skills)) {
    inheritedSkillXp[id] = Math.floor(track.xp * HERITABILITY);
  }

  const heir = createCharacter(pack, dynasty, rng, { inheritedAttributeXp, inheritedSkillXp });

  // Wealth passes with decay.
  heir.states.money = Math.floor(Math.max(0, deceased.states.money) * 0.5);

  // Heirlooms apply at birth.
  for (const h of dynasty.heirlooms) applyEffect(pack, heir, h.effect);

  // Reputation nudges starting happiness.
  heir.states.happiness += Math.round(dynasty.familyReputation / 10);

  return heir;
}
