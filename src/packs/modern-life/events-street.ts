import { EventDef } from "../../engine/types.js";

// The street ladder: rough crowd -> mafia (3 steps) -> cartel (2 steps),
// plus the consequence system: crime counter attracts arrest, prison is
// its own fork (harden vs. reform), and redemption is a real path out.

export const streetEvents: EventDef[] = [
  {
    id: "rough_crowd", title: "The Rough Crowd",
    text: "Some people you know from around the block run things that aren't strictly legal. They like you.",
    requires: { minAge: 15, maxAge: 30, missingFlags: ["mafia_arc_started"] },
    choices: [
      { id: "hang", label: "Hang around, keep your eyes open", effects: { skillXp: { streetwise: 60 }, addCounters: { crime: 1 }, states: { stress: 5 } } },
      { id: "distance", label: "Keep your distance", effects: { attributeXp: { resolve: 10 } } },
    ],
  },

  // ---- Mafia arc ----
  {
    id: "mafia_1_errand", title: "A Small Favor",
    text: "A man with a nice coat asks you to deliver a package. No questions.",
    requires: { minAge: 18, maxAge: 45, skillRank: { streetwise: 2 }, missingFlags: ["mafia_arc_started", "mafia_out"] }, oncePerLife: true,
    choices: [
      { id: "deliver", label: "Deliver it", effects: { setFlags: ["mafia_arc_started"], states: { money: 2000, stress: 8 }, skillXp: { streetwise: 40 }, addCounters: { crime: 1 }, queueEvent: { eventId: "mafia_2_crew", inYears: 1 }, log: "The coat man remembers names." } },
      { id: "walk_away", label: "Walk away", effects: { setFlags: ["mafia_out"], attributeXp: { resolve: 15 } } },
    ],
  },
  {
    id: "mafia_2_crew", chainOnly: true, title: "The Crew",
    text: "They want you in properly now. Regular work. Real money. Real exposure.",
    choices: [
      { id: "join_crew", label: "Join the crew", effects: { states: { money: 8000, stress: 15 }, skillXp: { streetwise: 60 }, addCounters: { crime: 2 }, setFlags: ["criminal_record"], queueEvent: { eventId: "mafia_3_made", inYears: 2 }, log: "You're in. There's no half-in." } },
      { id: "one_and_done", label: "That favor was a one-time thing", effects: { setFlags: ["mafia_out"], states: { stress: -5 }, log: "They let you walk. This time." } },
    ],
  },
  {
    id: "mafia_3_made", chainOnly: true, title: "Made",
    text: "Two years of proving yourself. Tonight they make it official.",
    choices: [
      { id: "get_made", label: "Take the oath", effects: { setFlags: ["mafia_made"], states: { money: 20000, stress: 10 }, attributeXp: { charisma: 30 }, addCounters: { crime: 2 }, log: "The family name means something now — in certain rooms." } },
      { id: "vanish", label: "Skip town before the ceremony", effects: { setFlags: ["mafia_out"], states: { money: -3000, stress: 20 }, clearFlags: ["employed"], addCounters: { hardship: 2 }, log: "You start over somewhere nobody knows you." } },
    ],
  },
  {
    id: "family_rivalry", title: "Bad Blood",
    text: "A rival crew moved on your territory. The boss is asking what you're going to do about it.",
    requires: { hasFlags: ["mafia_made"], minAge: 20 }, cooldownYears: 4,
    choices: [
      { id: "send_message", label: "Send a message they'll remember", effects: { addCounters: { violence: 2, crime: 1 }, skillXp: { streetwise: 40 } }, roll: { chance: 0.6, success: { states: { money: 10000, stress: 15 } }, failure: { states: { money: 3000, health: -18, stress: 25 }, log: "The message went both ways. You read yours in a hospital bed." } } },
      { id: "negotiate_peace", label: "Broker a sit-down instead", requires: { attributeRank: { charisma: 3 } }, effects: { attributeXp: { charisma: 40 }, states: { money: 5000 }, log: "Nobody bled. The old heads nod at you differently now." } },
      { id: "stall", label: "Stall and hope it blows over", effects: { states: { stress: 10 }, attributeXp: { resolve: -10 } } },
    ],
  },

  // ---- Cartel escalation ----
  {
    id: "cartel_contact", title: "The Southern Connection",
    text: "A supplier's supplier wants to meet. Bigger volume, bigger money, bigger everything.",
    requires: { hasFlags: ["mafia_made"], minAge: 25, skillRank: { streetwise: 3 } }, oncePerLife: true,
    choices: [
      { id: "take_meeting", label: "Take the meeting", effects: { setFlags: ["cartel_connected"], states: { money: 30000, stress: 20 }, addCounters: { crime: 2 }, queueEvent: { eventId: "cartel_plaza", inYears: 2 }, log: "You're not in a neighborhood business anymore." } },
      { id: "stay_local", label: "Stay local — this is deep enough", effects: { attributeXp: { resolve: 20 } } },
    ],
  },
  {
    id: "cartel_plaza", chainOnly: true, title: "The Plaza",
    text: "They're offering you a whole territory to run. Kings have been crowned for less. Kings have been buried for less.",
    choices: [
      { id: "take_plaza", label: "Take the territory", effects: { setFlags: ["cartel_boss"], states: { money: 150000, stress: 30 }, addCounters: { crime: 3, violence: 1 }, attributeXp: { resolve: 30 }, log: "You run it now. Sleep never comes easy again." } },
      { id: "decline_plaza", label: "Decline — visibly, respectfully", requires: { attributeRank: { charisma: 3 } }, effects: { states: { money: 20000 }, log: "Declining a crown without losing your head is its own art form." } },
    ],
  },

  // ---- Consequence system: the law ----
  {
    id: "arrested", title: "Red and Blue Lights",
    text: "It finally catches up with you.",
    textVariants: [
      { requires: { minCounters: { crime: 8 } }, text: "It finally catches up with you — years of it, in a folder thick enough that the detective drops it on the table for effect." },
    ],
    requires: { minAge: 18, minCounters: { crime: 4 }, missingFlags: ["in_prison"] }, weight: 1.5, cooldownYears: 6,
    choices: [
      { id: "take_plea", label: "Take the plea deal", effects: { setFlags: ["in_prison", "criminal_record"], states: { money: -5000 }, queueEvent: { eventId: "prison_fork", inYears: 1 }, log: "Three years. Could've been ten." } },
      { id: "fight_charges", label: "Lawyer up and fight it", requires: { minMoney: 20000 }, effects: { states: { money: -20000, stress: 20 }, log: "Charges dropped on a technicality. Expensive technicality." } },
      { id: "flip", label: "Trade what you know", hiddenUnless: { hasFlags: ["mafia_made"] }, effects: { setFlags: ["informant", "mafia_out"], clearFlags: ["mafia_made", "cartel_connected", "cartel_boss"], states: { stress: 30 }, addCounters: { hardship: 2 }, log: "New name, new city, eyes over your shoulder forever." } },
    ],
  },
  {
    id: "prison_fork", chainOnly: true, title: "The Yard",
    text: "Inside, there are two economies: the one run by the gangs, and the one run by the library.",
    choices: [
      { id: "yard_gang", label: "Fall in with the yard's power structure", effects: { skillXp: { streetwise: 80 }, addCounters: { violence: 2, crime: 1 }, states: { health: -5 }, queueEvent: { eventId: "release_day", inYears: 2 } } },
      { id: "yard_library", label: "Disappear into the library", effects: { skillXp: { academics: 60 }, attributeXp: { intellect: 40, resolve: 20 }, addCounters: { study: 2 }, queueEvent: { eventId: "release_day", inYears: 2 }, log: "You read more in two years than in your whole life before." } },
      { id: "yard_iron", label: "Live in the weight pile", effects: { skillXp: { fitness: 80 }, attributeXp: { physicality: 50 }, queueEvent: { eventId: "release_day", inYears: 2 } } },
    ],
  },
  {
    id: "release_day", chainOnly: true, title: "Release Day",
    text: "Gate money and a bus ticket. The world kept moving without you.",
    textVariants: [
      { requires: { minCounters: { study: 4 } }, text: "Gate money, a bus ticket, and a GED with your name on it. The world kept moving — but so did you." },
    ],
    choices: [
      { id: "go_straight", label: "Go straight, whatever it costs", effects: { clearFlags: ["in_prison"], setFlags: ["going_straight"], addCounters: { kindness: 1, hardship: 1 }, states: { stress: 10 }, log: "Every application asks the box question. You check it anyway." } },
      { id: "back_to_it", label: "Right back to the life", effects: { clearFlags: ["in_prison"], addCounters: { crime: 2 }, states: { money: 5000 }, skillXp: { streetwise: 30 } } },
    ],
  },
  {
    id: "old_associate", title: "A Face From Before",
    text: "Someone from the old life finds you. One job. Easy money. For old times.",
    textVariants: [
      { requires: { minCounters: { kindness: 5 } }, text: "Someone from the old life finds you. They look you over — the steady job, the quiet street — and almost don't ask. Almost." },
    ],
    requires: { hasFlags: ["going_straight"], minAge: 20 }, cooldownYears: 5,
    choices: [
      { id: "refuse_job", label: "Tell them that person is gone", effects: { attributeXp: { resolve: 40 }, addCounters: { kindness: 1 }, states: { happiness: 5 }, log: "Saying it out loud made it true." } },
      { id: "one_last_job", label: "One last job", effects: { addCounters: { crime: 2 }, clearFlags: ["going_straight"], log: "There's no such thing as one last job." }, roll: { chance: 0.5, success: { states: { money: 15000, stress: 20 } }, failure: { states: { money: -5000, stress: 30 }, addCounters: { crime: 1, hardship: 1 }, log: "It went wrong. It always goes wrong." } } },
    ],
  },
  {
    id: "make_amends", title: "The List",
    text: "You've been carrying a list in your head of people you owe something to — money, apologies, worse.",
    requires: { minAge: 25, minCounters: { crime: 3, kindness: 3 } }, oncePerLife: true,
    choices: [
      { id: "work_the_list", label: "Work through the list, name by name", effects: { addCounters: { kindness: 3 }, attributeXp: { empathy: 50, resolve: 30 }, states: { money: -3000, happiness: 15 }, log: "Some doors stayed closed. Enough opened." } },
      { id: "burn_the_list", label: "The past is the past", effects: { states: { stress: 5 } } },
    ],
  },
];
