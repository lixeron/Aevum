import { EventDef } from "../../engine/types.js";

// Four more life paths. Each is a ladder of gated events: entry is easy,
// the top rungs demand the stats/skills the path itself builds.

export const pathEvents: EventDef[] = [
  // ============ ENTREPRENEUR → BILLIONAIRE ============
  {
    id: "first_llc", title: "The Filing Fee",
    text: "Two hundred dollars and a form, and the idea becomes a company.",
    requires: { minAge: 18, maxAge: 50, skillRank: { hustle: 1 }, missingFlags: ["founder"] }, oncePerLife: true,
    choices: [
      { id: "incorporate", label: "File it", effects: { setFlags: ["founder", "employed", "self_employed"], states: { money: -200 }, skillXp: { business: 40 }, addCounters: { ambition: 1 } } },
      { id: "someday", label: "Someday", effects: {} },
    ],
  },
  {
    id: "launch_flop", title: "Launch Day",
    text: "You launch. Eleven visitors. Two are your parents.",
    requires: { hasFlags: ["founder"], missingFlags: ["startup_traction"] }, cooldownYears: 2,
    choices: [
      { id: "pivot", label: "Talk to users and pivot", effects: { skillXp: { business: 60 }, attributeXp: { intellect: 20, resolve: 20 }, setFlags: ["startup_traction"], addCounters: { ambition: 1 }, log: "Turns out people wanted the boring version." } },
      { id: "double_down", label: "Double down on the original vision", effects: { states: { money: -2000, stress: 10 }, attributeXp: { resolve: 15 } } },
      { id: "shelve_it", label: "Shelve it", effects: { clearFlags: ["founder"], states: { happiness: -5 }, addCounters: { hardship: 1 } } },
    ],
  },
  {
    id: "investor_pitch", title: "The Pitch",
    text: "Twelve minutes in front of people who say no for a living.",
    requires: { hasFlags: ["founder", "startup_traction"], skillRank: { business: 2 } }, oncePerLife: true,
    choices: [
      { id: "nail_pitch", label: "Pitch the vision", requires: { attributeRank: { charisma: 2 } }, effects: { states: { money: 100000 }, setFlags: ["funded"], skillXp: { business: 60 }, queueEvent: { eventId: "scale_or_sell", inYears: 3 }, log: "Term sheet by Friday." } },
      { id: "bootstrap", label: "Skip funding — bootstrap it", effects: { skillXp: { business: 40, hustle: 40 }, attributeXp: { resolve: 25 }, queueEvent: { eventId: "scale_or_sell", inYears: 4 }, log: "Slower. But every share is yours." } },
    ],
  },
  {
    id: "scale_or_sell", chainOnly: true, title: "The Offer",
    text: "A bigger company wants to buy you out. Life-changing money — for the version of your life that stops here.",
    choices: [
      { id: "sell_co", label: "Sell", effects: { states: { money: 800000, happiness: 10 }, clearFlags: ["founder"], setFlags: ["exited"], log: "Wire received. Now what?" } },
      { id: "keep_scaling", label: "Turn it down and scale", effects: { states: { stress: 15 }, skillXp: { business: 80 }, addCounters: { ambition: 2 }, queueEvent: { eventId: "empire_year", inYears: 4 }, log: "You didn't come this far to come this far." } },
    ],
  },
  {
    id: "empire_year", chainOnly: true, title: "The Empire",
    text: "Offices on three continents. Your name in headlines you didn't write.",
    choices: [
      { id: "ipo", label: "Take it public", effects: { states: { money: 20000000 }, setFlags: ["rich", "billionaire_path"], addCounters: { ambition: 2 }, log: "The bell rings. The number on the screen stops meaning anything." } },
      { id: "stay_private", label: "Stay private, stay in control", effects: { states: { money: 3000000, stress: -10 }, setFlags: ["rich"] } },
    ],
  },
  {
    id: "philanthropy", title: "The Foundation",
    text: "You have more than you can spend. The question is what it's for.",
    textVariants: [
      { requires: { minCounters: { crime: 4 } }, text: "You have more than you can spend — and some of how you got it doesn't bear inspection. Old money launders itself with good works. Maybe yours can too. Maybe it can be more than that." },
    ],
    requires: { hasFlags: ["rich"], minAge: 35 }, oncePerLife: true,
    choices: [
      { id: "give_big", label: "Start a foundation, give seriously", effects: { states: { money: -500000, happiness: 15 }, addCounters: { kindness: 3 }, setFlags: ["community_pillar"], log: "A scholarship gets your family's name. The first class graduates in four years." } },
      { id: "hoard", label: "Keep building the pile", effects: { addCounters: { ambition: 1 } } },
    ],
  },
  {
    id: "founder_burnout", title: "Running on Fumes",
    text: "You can't remember your last real day off.",
    requires: { hasFlags: ["founder"], minCounters: { ambition: 5 } }, cooldownYears: 5,
    choices: [
      { id: "sabbatical", label: "Force a real break", effects: { states: { stress: -25, happiness: 10, health: 8 } } },
      { id: "push_through", label: "Push through", effects: { states: { stress: 20, health: -8 }, attributeXp: { resolve: 15 } } },
    ],
  },

  // ============ MILITARY ============
  {
    id: "enlist", title: "The Oath of Enlistment",
    text: "Right hand raised, repeating the words.",
    requires: { minAge: 18, maxAge: 24, missingFlags: ["enlisted", "veteran"], attributeRank: { physicality: 1 } }, oncePerLife: true,
    weight: 0.8,
    choices: [
      { id: "sign_up", label: "Enlist", effects: { setFlags: ["enlisted", "employed"], skillXp: { discipline: 40, fitness: 40 }, states: { money: 2000 }, queueEvent: { eventId: "boot_camp", inYears: 1 } } },
      { id: "civilian_life", label: "It's not for you", effects: {} },
    ],
  },
  {
    id: "boot_camp", chainOnly: true, title: "Basic",
    text: "They break you down to build you back up. Some mornings it's hard to tell which phase you're in.",
    choices: [
      { id: "excel_basic", label: "Excel — top of the cycle", requires: { attributeRank: { resolve: 1 } }, effects: { skillXp: { discipline: 60, fitness: 60 }, attributeXp: { resolve: 40, physicality: 30 }, setFlags: ["squared_away"] } },
      { id: "survive_basic", label: "Survive it", effects: { skillXp: { discipline: 40, fitness: 40 }, attributeXp: { resolve: 20 }, addCounters: { hardship: 1 } } },
    ],
  },
  {
    id: "deployment", title: "Orders",
    text: "The unit is deploying. Nine months.",
    requires: { hasFlags: ["enlisted"] }, cooldownYears: 3,
    choices: [
      { id: "deploy", label: "Go where they send you", effects: { addCounters: { hardship: 2 }, skillXp: { discipline: 50 }, attributeXp: { resolve: 30 }, states: { money: 15000, stress: 20 } }, roll: { chance: 0.7, success: { log: "You come back different. Everyone does." }, failure: { states: { health: -20 }, addCounters: { hardship: 1 }, log: "You come back wounded. The scar aches when it rains." } } },
      { id: "rear_detachment", label: "Rear detachment this rotation", effects: { skillXp: { discipline: 20 }, states: { money: 8000 } } },
    ],
  },
  {
    id: "officer_track", title: "The Commission",
    text: "Your CO thinks you should put in an officer packet.",
    requires: { hasFlags: ["enlisted"], skillRank: { discipline: 2 } }, oncePerLife: true,
    choices: [
      { id: "commission", label: "Put in the packet", requires: { attributeRank: { intellect: 2 } }, effects: { setFlags: ["officer"], states: { money: 10000 }, attributeXp: { charisma: 30 }, skillXp: { discipline: 40 }, log: "Lieutenant. The salutes take getting used to." } },
      { id: "stay_nco", label: "Stay enlisted — NCOs run the military anyway", effects: { skillXp: { discipline: 30 }, attributeXp: { resolve: 15 } } },
    ],
  },
  {
    id: "combat_loss", title: "The Empty Bunk",
    text: "Not everyone came back from the last one.",
    requires: { hasFlags: ["enlisted"], minCounters: { hardship: 3 } }, oncePerLife: true,
    choices: [
      { id: "carry_it", label: "Carry it, and carry their family too", effects: { addCounters: { kindness: 2, hardship: 1 }, attributeXp: { empathy: 40 }, states: { happiness: -10 }, log: "You call their mother every year on the day." } },
      { id: "bury_it", label: "Bury it and keep working", effects: { addCounters: { hardship: 2 }, states: { stress: 15 }, attributeXp: { empathy: -10 } } },
    ],
  },
  {
    id: "ets_decision", title: "Reenlistment Window",
    text: "The contract's up. The counselor slides the bonus paperwork across the desk.",
    requires: { hasFlags: ["enlisted"], minAge: 24 }, cooldownYears: 4,
    choices: [
      { id: "reenlist", label: "Reenlist", effects: { states: { money: 12000 }, skillXp: { discipline: 30 } } },
      { id: "ets_out", label: "Get out", effects: { clearFlags: ["enlisted", "employed"], setFlags: ["veteran"], addCounters: { hardship: 1 }, queueEvent: { eventId: "veteran_transition", inYears: 1 }, log: "Civilian clothes feel like a costume for a while." } },
    ],
  },
  {
    id: "veteran_transition", chainOnly: true, title: "The Transition",
    text: "Nobody out here says 'roger'. The job listings all want experience you can't quite translate.",
    choices: [
      { id: "vet_school", label: "Use the GI Bill — go to school", effects: { setFlags: ["graduated"], skillXp: { academics: 60 }, addCounters: { study: 2 } } },
      { id: "vet_contractor", label: "Contract work — the skills pay", effects: { setFlags: ["employed"], states: { money: 20000 }, skillXp: { discipline: 20 } } },
      { id: "vet_drift", label: "Drift for a while", effects: { states: { happiness: -8 }, addCounters: { hardship: 2 } } },
    ],
  },
  {
    id: "medal_ceremony", title: "The Citation",
    text: "They're pinning something on you for what happened out there. You mostly remember being terrified.",
    requires: { hasFlags: ["enlisted"], skillRank: { discipline: 3 }, minCounters: { hardship: 4 } }, oncePerLife: true,
    choices: [
      { id: "accept_medal", label: "Stand there and accept it", effects: { setFlags: ["decorated"], attributeXp: { charisma: 30, resolve: 20 }, states: { happiness: 8 }, log: "Your family keeps the shadow box on the mantle for three generations." } },
    ],
  },

  // ============ SCIENTIST ============
  {
    id: "university_lab", title: "The Lab Posting",
    text: "A professor needs undergrad research assistants. It pays in experience and free pizza.",
    requires: { minAge: 18, maxAge: 24, hasFlags: ["graduated"], skillRank: { academics: 1 } }, oncePerLife: true,
    choices: [
      { id: "join_lab", label: "Join the lab", effects: { setFlags: ["researcher"], skillXp: { science: 60, academics: 30 }, addCounters: { study: 2 } } },
      { id: "skip_lab", label: "Focus on classes", effects: { skillXp: { academics: 30 } } },
    ],
  },
  {
    id: "grad_school", title: "The PhD Question",
    text: "Five to seven years of poverty in exchange for three letters.",
    requires: { hasFlags: ["researcher"], skillRank: { science: 2 } }, oncePerLife: true,
    choices: [
      { id: "phd", label: "Commit to the doctorate", effects: { setFlags: ["phd_track", "employed"], skillXp: { science: 80 }, addCounters: { study: 3 }, states: { money: -2000, stress: 15 }, attributeXp: { intellect: 50 } } },
      { id: "industry_bs", label: "Take an industry job instead", effects: { setFlags: ["employed"], states: { money: 8000 }, skillXp: { science: 30 } } },
    ],
  },
  {
    id: "lab_grind", title: "Negative Results",
    text: "Eleven months of experiments. The data says your hypothesis is wrong.",
    requires: { hasFlags: ["phd_track"] }, cooldownYears: 2,
    choices: [
      { id: "follow_data", label: "Follow the data somewhere new", effects: { skillXp: { science: 60 }, attributeXp: { intellect: 30, resolve: 20 }, addCounters: { study: 1 } } },
      { id: "fudge_data", label: "The data could be... massaged", effects: { addCounters: { crime: 2 }, skillXp: { science: 20 }, states: { stress: 20 }, log: "Published. Every citation is a small dread." } },
      { id: "quit_phd", label: "Master out", effects: { clearFlags: ["phd_track"], states: { happiness: -5 }, addCounters: { hardship: 1 } } },
    ],
  },
  {
    id: "breakthrough", title: "The Anomaly",
    text: "The readings don't match anything in the literature. You run it again. And again. It's real.",
    requires: { hasFlags: ["phd_track"], skillRank: { science: 3 } }, oncePerLife: true,
    choices: [
      { id: "publish_it", label: "Publish", effects: { setFlags: ["published_breakthrough"], skillXp: { science: 80 }, attributeXp: { intellect: 40 }, states: { happiness: 15 }, log: "Your name is on something true that nobody knew before you." } },
      { id: "patent_first", label: "Patent it first, publish later", effects: { setFlags: ["published_breakthrough"], states: { money: 60000 }, skillXp: { business: 40, science: 40 }, addCounters: { ambition: 2 } } },
    ],
  },
  {
    id: "tenure_or_industry", title: "The Fork",
    text: "A tenure-track offer and an industry lab offer arrive the same week.",
    requires: { hasFlags: ["published_breakthrough"] }, oncePerLife: true,
    choices: [
      { id: "tenure", label: "The professorship", effects: { setFlags: ["professor", "employed"], states: { money: 6000, happiness: 8 }, skillXp: { science: 40, academics: 40 } } },
      { id: "industry_lab", label: "The industry lab", effects: { setFlags: ["employed"], states: { money: 25000 }, skillXp: { science: 40, business: 20 } } },
    ],
  },
  {
    id: "ethics_dilemma", title: "The Funding Meeting",
    text: "The sponsor wants the inconvenient paragraph removed before publication.",
    requires: { hasFlags: ["published_breakthrough"] }, oncePerLife: true,
    choices: [
      { id: "refuse_edit", label: "Refuse — the paragraph stays", effects: { attributeXp: { resolve: 40 }, addCounters: { kindness: 1 }, states: { money: -10000 }, log: "The funding walked. The paragraph stayed. You sleep fine." } },
      { id: "take_edit", label: "Cut it — funding keeps the lab alive", effects: { states: { money: 30000, stress: 10 }, addCounters: { crime: 1 } } },
    ],
  },
  {
    id: "prize_call", title: "A Call From Stockholm",
    text: "It's 4 a.m. and the phone is ringing with a foreign accent on the other end.",
    requires: { hasFlags: ["professor"], skillRank: { science: 4 } }, oncePerLife: true, weight: 0.5,
    choices: [
      { id: "accept_prize", label: "Try to form a sentence", effects: { setFlags: ["laureate", "rich"], states: { money: 1000000, happiness: 20 }, attributeXp: { charisma: 40 }, log: "The family name enters the encyclopedias." } },
    ],
  },

  // ============ HOMELESS / RECOVERY ============
  {
    id: "eviction", title: "The Notice on the Door",
    text: "Three months behind became four. The notice is taped at eye level so the neighbors can read it too.",
    requires: { minAge: 18, maxMoney: 500, missingFlags: ["homeless", "own_home", "rich"] }, weight: 0.8, oncePerLife: true,
    choices: [
      { id: "couch_surf", label: "Call everyone you know", effects: { addCounters: { hardship: 2 }, states: { stress: 15 }, log: "Three weeks here, two weeks there. Your whole life fits in two bags." } },
      { id: "car_sleep", label: "The car becomes home", effects: { setFlags: ["homeless"], addCounters: { hardship: 3 }, clearFlags: ["employed"], states: { happiness: -15, stress: 20 }, queueEvent: { eventId: "shelter_bed", inYears: 1 } } },
    ],
  },
  {
    id: "shelter_bed", chainOnly: true, title: "The Shelter",
    text: "Lights out at ten, out the door by seven, a locker that fits half of what's left.",
    choices: [
      { id: "use_services", label: "Work every program they offer", effects: { attributeXp: { resolve: 30 }, addCounters: { hardship: 1 }, setFlags: ["in_program"], queueEvent: { eventId: "back_on_feet", inYears: 2 } } },
      { id: "streets_instead", label: "The streets feel safer than the shelter", effects: { skillXp: { streetwise: 60 }, addCounters: { hardship: 2 }, states: { health: -10 }, queueEvent: { eventId: "back_on_feet", inYears: 3 } } },
    ],
  },
  {
    id: "street_kindness", title: "The Regular",
    text: "The same woman buys you coffee every Tuesday. Today she sits down and asks your name.",
    requires: { hasFlags: ["homeless"] }, oncePerLife: true,
    choices: [
      { id: "accept_help", label: "Tell her your name", effects: { attributeXp: { empathy: 30 }, states: { happiness: 10 }, addCounters: { kindness: 1 }, log: "Years later you'll buy the coffee for someone else, every Tuesday." } },
      { id: "wall_up", label: "Keep the wall up", effects: { states: { happiness: -3 } } },
    ],
  },
  {
    id: "back_on_feet", chainOnly: true, title: "First and Last Month",
    text: "A studio above a laundromat. It's loud, it's small, and the key is yours.",
    choices: [
      { id: "rebuild", label: "Rebuild, one paycheck at a time", effects: { clearFlags: ["homeless"], setFlags: ["employed"], attributeXp: { resolve: 50 }, states: { happiness: 15, money: 1000 }, log: "Nobody who hasn't lost everything knows what a key sounds like." } },
      { id: "fragile_hold", label: "Hold on, barely", effects: { clearFlags: ["homeless"], states: { money: 500, stress: 10 }, addCounters: { hardship: 1 } } },
    ],
  },
  {
    id: "pay_it_forward", title: "The Other Side of the Counter",
    text: "There's a man outside the same laundromat you once lived above. You know that exact posture.",
    requires: { minAge: 25, minCounters: { hardship: 5 }, missingFlags: ["homeless"] }, oncePerLife: true,
    choices: [
      { id: "sit_with_him", label: "Sit down next to him", effects: { addCounters: { kindness: 2 }, attributeXp: { empathy: 50 }, states: { happiness: 10 }, log: "You know exactly which words help and which ones don't." } },
      { id: "walk_on", label: "Walk on — it's too close to home", effects: { states: { happiness: -3 } } },
    ],
  },
];
