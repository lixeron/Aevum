// ============================================================
// Aevum console demo — auto-plays a dynasty across generations.
// Usage:  npx tsx demo.ts [seed] [generations]
// Same seed => same dynasty, every time.
// ============================================================
import { Rng } from "./src/engine/rng.js";
import { stars, ATTRIBUTE_IDS, Character, Dynasty } from "./src/engine/types.js";
import { createDynasty, succeed } from "./src/engine/succession.js";
import { createCharacter, describeRequirement, eventText } from "./src/engine/character.js";
import { pickEventForYear, availableChoices, resolveChoice, endOfYear } from "./src/engine/simulation.js";
import { modernLife } from "./src/packs/modern-life/pack.js";

const seed = Number(process.argv[2] ?? 42);
const generations = Number(process.argv[3] ?? 2);
const rng = new Rng(seed);
const pack = modernLife;

function printSheet(c: Character, dynasty: Dynasty) {
  console.log(`\n┌─ ${c.name} ${c.surname} — Generation ${c.generation} ─────────────`);
  console.log(`│ Traits: ${c.traitIds.map((t) => pack.traits.find((x) => x.id === t)?.name).join(", ")}`);
  for (const id of ATTRIBUTE_IDS) {
    console.log(`│ ${id.padEnd(12)} ${stars(c.attributes[id].xp)}  (${c.attributes[id].xp} xp)`);
  }
  for (const s of pack.skills) {
    const xp = c.skills[s.id]?.xp ?? 0;
    if (xp > 0) console.log(`│ ${s.name.padEnd(12)} ${stars(xp)}  (${xp} xp)`);
  }
  console.log(`│ Counters: ${Object.entries(c.counters).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`);
  console.log(`│ $${c.states.money}  ·  happiness ${c.states.happiness}  ·  health ${c.states.health}  ·  rep ${dynasty.familyReputation}`);
  console.log(`└──────────────────────────────────────────────`);
}

function autoPlayLife(c: Character, dynasty: Dynasty) {
  console.log(`\n═══ GENERATION ${c.generation}: ${c.name} ${c.surname} ═══`);
  printSheet(c, dynasty);

  while (c.alive && c.age < 100) {
    const yearLog: string[] = [];
    const ev = pickEventForYear(pack, c, rng);
    if (ev) {
      const opts = availableChoices(c, ev);
      const unlocked = opts.filter((o) => o.unlocked);
      const locked = opts.filter((o) => !o.unlocked);
      // Auto-picker: prefer unlocked choices, weighted random.
      const pickFrom = unlocked.length ? unlocked : opts;
      const picked = rng.pick(pickFrom).choice;
      const txt = eventText(c, ev);
      yearLog.push(`▸ ${ev.title} — "${txt.length > 90 ? txt.slice(0, 90) + "…" : txt}"`);
      yearLog.push(`  → ${picked.label}`);
      for (const l of locked) {
        yearLog.push(`  🔒 (locked: "${l.choice.label}" — ${describeRequirement(pack, l.choice.requires!)})`);
      }
      yearLog.push(...resolveChoice(pack, c, ev, picked, rng));
    }
    const result = endOfYear(pack, c, dynasty, rng);
    yearLog.push(...result.log);
    if (yearLog.length) {
      console.log(`\nAge ${result.age}`);
      for (const line of yearLog) console.log(line);
    }
  }
  if (c.alive) {
    c.alive = false;
    c.causeOfDeath = "extreme old age";
    console.log(`\n✝ ${c.name} ${c.surname} died at ${c.age} (extreme old age).`);
  }
  printSheet(c, dynasty);
}

// ---- Run the dynasty ----
const dynasty = createDynasty(pack, rng);
console.log(`\n╔════════════════════════════════════════╗`);
console.log(`║  AEVUM — House ${dynasty.surname.padEnd(24)}║`);
console.log(`║  seed ${String(seed).padEnd(33)}║`);
console.log(`╚════════════════════════════════════════╝`);

let current = createCharacter(pack, dynasty, rng);
for (let g = 0; g < generations; g++) {
  autoPlayLife(current, dynasty);
  if (g < generations - 1) {
    current = succeed(pack, dynasty, current, rng);
    console.log(`\n➤ Succession. Heir: ${current.name} ${current.surname} (inherits 20% XP, half the wealth${dynasty.heirlooms.length ? ", heirlooms: " + dynasty.heirlooms.map((h) => h.name).join(", ") : ""}).`);
  }
}

console.log(`\n═══ FAMILY CHRONICLE ═══`);
for (const line of dynasty.chronicle) console.log(`• ${line}`);
console.log(`Family reputation: ${dynasty.familyReputation}`);
console.log(`Heirlooms: ${dynasty.heirlooms.map((h) => h.name).join(", ") || "none"}`);
