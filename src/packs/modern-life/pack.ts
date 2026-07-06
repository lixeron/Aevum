import { ContentPack } from "../../engine/types.js";
import { earlyEvents } from "./events-early.js";
import { adultEvents } from "./events-adult.js";
import { streetEvents } from "./events-street.js";
import { pathEvents } from "./events-paths.js";

// ============================================================
// Modern Life — first content pack (v0.3).
// Traits are UNLOCKED by behavior, never assigned at birth.
// Counters in play: violence, kindness, crime, study, hardship, ambition.
// ============================================================

export const modernLife: ContentPack = {
  id: "modern-life",
  name: "Modern Life",

  namePool: ["Avery", "Jordan", "Riley", "Casey", "Morgan", "Quinn", "Elliot", "Rowan", "Sage", "Marlow", "Dana", "Reese"],
  surnamePool: ["Calloway", "Mercer", "Vance", "Ashford", "Delgado", "Okafor"],

  // ---------------- Traits (14, all earned) ----------------
  traits: [
    { id: "kindhearted", name: "Kindhearted", description: "People trust you on sight.",
      unlock: { minCounters: { kindness: 3 } },
      gainMultipliers: { attribute: { empathy: 1.2 } } },
    { id: "saint", name: "Saint", description: "A life measured in other people's better days.",
      unlock: { minCounters: { kindness: 8 } },
      gainMultipliers: { attribute: { empathy: 1.4, charisma: 1.15 } } },
    { id: "ruthless", name: "Ruthless", description: "You do what others won't. It shows.",
      unlock: { minCounters: { violence: 3 } },
      revoke: { minCounters: { kindness: 7 } },
      gainMultipliers: { skill: { streetwise: 1.3 } },
      lossMultipliers: { attribute: { empathy: 1.5 } } },
    { id: "cold_blooded", name: "Cold-Blooded", description: "Nothing rattles you anymore. Nothing reaches you either.",
      unlock: { minCounters: { violence: 7 } },
      revoke: { minCounters: { kindness: 10 } },
      lossMultipliers: { attribute: { resolve: 0.5 } },
      gainMultipliers: { attribute: { empathy: 0.5 } } },
    { id: "scholar", name: "Scholar", description: "Learning is the one appetite that grows by feeding.",
      unlock: { minCounters: { study: 4 } },
      gainMultipliers: { attribute: { intellect: 1.3 }, skill: { academics: 1.3, science: 1.2 } } },
    { id: "streetborn", name: "Streetborn", description: "You read rooms other people don't know they're in.",
      unlock: { minCounters: { crime: 2 } },
      gainMultipliers: { skill: { streetwise: 1.3 } } },
    { id: "reformed", name: "Reformed", description: "You've been to the bottom and chose the climb.",
      unlock: { minCounters: { crime: 3, kindness: 6 } },
      gainMultipliers: { attribute: { resolve: 1.3, empathy: 1.2 } } },
    { id: "iron_willed", name: "Iron-Willed", description: "Hardship forged something that doesn't bend.",
      unlock: { minCounters: { hardship: 4 } },
      gainMultipliers: { attribute: { resolve: 1.3 } },
      lossMultipliers: { attribute: { resolve: 0.7 } } },
    { id: "survivor", name: "Survivor", description: "Whatever it is, you've been through worse.",
      unlock: { minCounters: { hardship: 8 } },
      lossMultipliers: { attribute: { resolve: 0.6, physicality: 0.8 } } },
    { id: "hustler", name: "Hustler", description: "You see angles where others see walls.",
      unlock: { minCounters: { ambition: 4 } },
      gainMultipliers: { skill: { hustle: 1.3, business: 1.25 } } },
    { id: "workhorse", name: "Workhorse", description: "Output is identity now — for better and worse.",
      unlock: { minCounters: { ambition: 8 } },
      gainMultipliers: { attribute: { resolve: 1.2 }, skill: { business: 1.2 } },
      lossMultipliers: { attribute: { empathy: 1.2 } } },
    { id: "magnetic", name: "Magnetic", description: "Rooms rearrange themselves around you.",
      unlock: { attributeRank: { charisma: 3 } },
      gainMultipliers: { attribute: { charisma: 1.25 } } },
    { id: "born_athlete", name: "Athlete's Frame", description: "The body has learned to cooperate.",
      unlock: { skillRank: { fitness: 3 } },
      gainMultipliers: { attribute: { physicality: 1.3 } },
      lossMultipliers: { attribute: { physicality: 0.7 } } },
    { id: "disciplined", name: "Disciplined", description: "Structure is freedom.",
      unlock: { skillRank: { discipline: 2 } },
      gainMultipliers: { skill: { fitness: 1.2, discipline: 1.2 } },
      lossMultipliers: { attribute: { resolve: 0.8 } } },
  ],

  // ---------------- Skills (7) ----------------
  skills: [
    { id: "academics", name: "Academics", description: "Formal learning and study." },
    { id: "fitness", name: "Fitness", description: "Training, sport, physical discipline." },
    { id: "streetwise", name: "Streetwise", description: "Reading people, angles, and rooms you shouldn't be in." },
    { id: "hustle", name: "Hustle", description: "Making money appear where there was none." },
    { id: "business", name: "Business", description: "Building things that make money without you in the room." },
    { id: "science", name: "Science", description: "Asking nature questions carefully enough to trust the answers." },
    { id: "discipline", name: "Discipline", description: "Doing the thing whether you feel like it or not." },
  ],

  // ---------------- Wants (10) ----------------
  wants: [
    { id: "want_friend", name: "Make a real friend", description: "", minAge: 6, maxAge: 18, fulfilledByFlag: "has_best_friend", happinessOnFulfill: 15, moodDragPerYear: 2 },
    { id: "want_graduate", name: "Graduate", description: "", minAge: 14, maxAge: 25, fulfilledByFlag: "graduated", happinessOnFulfill: 15, moodDragPerYear: 2 },
    { id: "want_job", name: "Land a real job", description: "", minAge: 18, maxAge: 40, fulfilledByFlag: "employed", happinessOnFulfill: 12, moodDragPerYear: 3 },
    { id: "want_love", name: "Find love", description: "", minAge: 18, maxAge: 60, fulfilledByFlag: "in_love", happinessOnFulfill: 20, moodDragPerYear: 2 },
    { id: "want_fit", name: "Get in shape", description: "", minAge: 16, maxAge: 70, fulfilledByFlag: "fit", happinessOnFulfill: 10, moodDragPerYear: 1 },
    { id: "want_rich", name: "Get rich", description: "", minAge: 20, fulfilledByFlag: "rich", happinessOnFulfill: 20, moodDragPerYear: 2 },
    { id: "want_respected", name: "Be respected", description: "", minAge: 25, fulfilledByFlag: "community_pillar", happinessOnFulfill: 15, moodDragPerYear: 1 },
    { id: "want_home", name: "Own a home", description: "", minAge: 25, maxAge: 65, fulfilledByFlag: "own_home", happinessOnFulfill: 12, moodDragPerYear: 1 },
    { id: "want_discovery", name: "Discover something true", description: "", minAge: 22, fulfilledByFlag: "published_breakthrough", happinessOnFulfill: 18, moodDragPerYear: 1 },
    { id: "want_build", name: "Build something of your own", description: "", minAge: 18, maxAge: 55, fulfilledByFlag: "founder", happinessOnFulfill: 12, moodDragPerYear: 1 },
  ],

  events: [...earlyEvents, ...adultEvents, ...streetEvents, ...pathEvents],
};
