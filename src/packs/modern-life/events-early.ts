import { EventDef } from "../../engine/types.js";

// Ages 0–17. Kids get kid problems. The counters seeded here
// (kindness, violence, study, ambition, crime, hardship) shape
// which traits and paths open up later.

export const earlyEvents: EventDef[] = [
  // ---------- Infancy / early childhood (0–5) ----------
  {
    id: "first_steps", title: "First Steps",
    text: "Wobbling across the living room to outstretched arms.",
    requires: { minAge: 1, maxAge: 2 }, oncePerLife: true,
    choices: [{ id: "walk", label: "One foot, then the other", effects: { attributeXp: { physicality: 15 }, states: { happiness: 5 } } }],
  },
  {
    id: "endless_why", title: "The Why Phase",
    text: "Everything gets a 'why?'. Everything.",
    requires: { minAge: 3, maxAge: 5 }, oncePerLife: true,
    choices: [
      { id: "keep_asking", label: "Keep asking", effects: { attributeXp: { intellect: 20 } } },
      { id: "just_play", label: "Go play instead", effects: { attributeXp: { physicality: 15 }, states: { happiness: 5 } } },
    ],
  },
  {
    id: "shared_toy", title: "The Toy",
    text: "Another kid at daycare wants the toy you're holding.",
    requires: { minAge: 3, maxAge: 6 },
    choices: [
      { id: "share", label: "Share it", effects: { attributeXp: { empathy: 20 }, addCounters: { kindness: 1 } } },
      { id: "grab", label: "Yank it back", effects: { attributeXp: { resolve: 10 }, addCounters: { violence: 1 }, log: "The daycare incident report is one sentence long." } },
      { id: "trade", label: "Offer a trade", effects: { attributeXp: { charisma: 20 } } },
    ],
  },

  // ---------- Childhood (6–12) ----------
  {
    id: "playground_choice", title: "The Playground",
    text: "A kid invites you to join their group. Another kid sits alone.",
    requires: { minAge: 6, maxAge: 10 }, oncePerLife: true,
    choices: [
      { id: "join_group", label: "Join the popular group", effects: { attributeXp: { charisma: 25 }, states: { happiness: 5 } } },
      { id: "sit_alone_kid", label: "Sit with the lonely kid", effects: { attributeXp: { empathy: 35 }, addCounters: { kindness: 1 }, setFlags: ["has_best_friend"], log: "You made a friend for life." } },
    ],
  },
  {
    id: "school_subject", title: "Report Card",
    text: "Your teacher says you could excel if you applied yourself.",
    requires: { minAge: 7, maxAge: 12 },
    choices: [
      { id: "study", label: "Hit the books", effects: { attributeXp: { intellect: 30 }, skillXp: { academics: 30 }, addCounters: { study: 1 } } },
      { id: "sports", label: "Join a team instead", effects: { attributeXp: { physicality: 30 }, skillXp: { fitness: 30 } } },
      { id: "slack", label: "Coast — it's just school", effects: { states: { happiness: 5 }, attributeXp: { resolve: -15 }, log: "Coasting is a habit that compounds." } },
    ],
  },
  {
    id: "stray_dog", title: "The Stray",
    text: "A skinny dog follows you home from school.",
    requires: { minAge: 6, maxAge: 12 }, oncePerLife: true,
    choices: [
      { id: "feed_it", label: "Sneak it food every day", effects: { attributeXp: { empathy: 30 }, addCounters: { kindness: 1 }, states: { happiness: 8 } } },
      { id: "chase_it", label: "Throw rocks at it", effects: { addCounters: { violence: 1 }, attributeXp: { empathy: -20 }, log: "Something in you enjoyed that. It shouldn't have." } },
      { id: "ignore_dog", label: "Keep walking", effects: {} },
    ],
  },
  {
    id: "science_fair", title: "Science Fair",
    text: "Volcano, solar system, or something nobody's tried?",
    requires: { minAge: 8, maxAge: 12 }, oncePerLife: true,
    choices: [
      { id: "ambitious_project", label: "The hard project", effects: { attributeXp: { intellect: 35 }, skillXp: { science: 40 }, addCounters: { study: 1, ambition: 1 } } },
      { id: "volcano", label: "The volcano. Classic.", effects: { skillXp: { science: 15 }, states: { happiness: 5 } } },
      { id: "copy_project", label: "Copy one off the internet", effects: { addCounters: { crime: 1 }, log: "You got a B. And a habit." } },
    ],
  },
  {
    id: "lemonade_stand", title: "The Stand",
    text: "It's hot out. People are thirsty. You have lemons.",
    requires: { minAge: 7, maxAge: 12 }, oncePerLife: true,
    choices: [
      { id: "run_stand", label: "Set up shop", effects: { states: { money: 40 }, skillXp: { hustle: 30, business: 20 }, addCounters: { ambition: 1 }, log: "First dollar earned. It doesn't stop feeling good." } },
      { id: "undercut", label: "Sabotage the kid across the street", effects: { states: { money: 60 }, skillXp: { hustle: 40 }, addCounters: { ambition: 1, crime: 1 } } },
      { id: "nah_stand", label: "Too much work", effects: {} },
    ],
  },
  {
    id: "shoplift_dare", title: "The Dare",
    text: "The older kids dare you to pocket a candy bar.",
    requires: { minAge: 9, maxAge: 13 },
    choices: [
      { id: "do_dare", label: "Do it", effects: { addCounters: { crime: 1 }, skillXp: { streetwise: 25 }, states: { stress: 5 }, log: "Your heart pounded the whole way out. Part of you liked it." } },
      { id: "refuse_dare", label: "Walk away", effects: { attributeXp: { resolve: 20 } } },
      { id: "snitch", label: "Tell the store owner", effects: { addCounters: { kindness: 1 }, attributeXp: { empathy: 10 }, states: { happiness: -3 }, log: "The older kids have a word for you now." } },
    ],
  },
  {
    id: "grandparent_lesson", title: "Sunday Visits",
    text: "Your grandmother tells stories about the family — the ones that came before you.",
    textVariants: [
      { requires: { minCounters: { violence: 2 } }, text: "Your grandmother looks at you a long moment. 'You've got the temper your grandfather had,' she says. 'He fought it his whole life.'" },
    ],
    requires: { minAge: 6, maxAge: 13 },
    choices: [
      { id: "listen", label: "Listen to every word", effects: { attributeXp: { empathy: 20, intellect: 15 }, states: { happiness: 5 } } },
      { id: "fidget", label: "Fidget until you can leave", effects: {} },
    ],
  },
  {
    id: "family_move", title: "The Move",
    text: "Boxes everywhere. New town, new school, nobody you know.",
    requires: { minAge: 7, maxAge: 14 }, oncePerLife: true, weight: 0.6,
    choices: [
      { id: "adapt", label: "Introduce yourself to everyone", effects: { attributeXp: { charisma: 30 }, addCounters: { hardship: 1 } } },
      { id: "withdraw", label: "Keep to yourself", effects: { attributeXp: { intellect: 15 }, states: { happiness: -8 }, addCounters: { hardship: 1 } } },
    ],
  },

  // ---------- Bully arc ----------
  {
    id: "bully_appears", title: "The Bully",
    text: "An older kid has decided you're their target this year.",
    requires: { minAge: 9, maxAge: 14, missingFlags: ["bully_resolved"] }, oncePerLife: true,
    choices: [
      { id: "stand_up", label: "Stand up to them", requires: { attributeRank: { resolve: 1 } }, effects: { attributeXp: { resolve: 40, charisma: 20 }, setFlags: ["bully_resolved"], addCounters: { hardship: 1 }, log: "Word gets around: you don't fold." } },
      { id: "fight_back_hard", label: "Hurt them badly enough that it never happens again", hiddenUnless: { minCounters: { violence: 1 } }, effects: { setFlags: ["bully_resolved"], addCounters: { violence: 2 }, attributeXp: { resolve: 30, empathy: -20 }, log: "It worked. Everyone is afraid of you now. Everyone." },
      },
      { id: "tell_adult", label: "Tell a teacher", effects: { attributeXp: { intellect: 10 }, setFlags: ["bully_resolved"], states: { stress: -5 } } },
      { id: "endure", label: "Keep your head down", effects: { states: { happiness: -10, stress: 15 }, addCounters: { hardship: 1 }, queueEvent: { eventId: "bully_returns", inYears: 1 }, log: "It doesn't stop." } },
    ],
  },
  {
    id: "bully_returns", chainOnly: true, title: "It Continues",
    text: "Another year, same bully. It's worse now.",
    choices: [
      { id: "snap", label: "Finally snap back", effects: { attributeXp: { resolve: 50 }, setFlags: ["bully_resolved"], states: { stress: -10 }, log: "You should have done that a year ago — but you did it." } },
      { id: "endure_again", label: "Endure it", effects: { states: { happiness: -15, stress: 20 }, attributeXp: { resolve: -20 }, addCounters: { hardship: 2 }, setFlags: ["bully_resolved"], log: "It eventually ends, but it left a mark." } },
    ],
  },

  // ---------- Teens (13–17) ----------
  {
    id: "first_crush", title: "The Crush",
    text: "They sit two rows over in third period. You've rewritten the note four times.",
    requires: { minAge: 13, maxAge: 16 }, oncePerLife: true,
    choices: [
      { id: "pass_note", label: "Pass the note", effects: { attributeXp: { charisma: 30 }, states: { happiness: 8 } } },
      { id: "never_send", label: "Never send it", effects: { states: { happiness: -3 }, attributeXp: { intellect: 5 }, log: "You'll think about that note at random moments for the rest of your life." } },
    ],
  },
  {
    id: "exam_crunch", title: "Finals Week",
    text: "Five exams. Four days.",
    textVariants: [
      { requires: { minCounters: { study: 3 } }, text: "Five exams, four days — but you've been ready for weeks. This is what the library hours were for." },
    ],
    requires: { minAge: 14, maxAge: 18 },
    choices: [
      { id: "grind_exams", label: "Lock in", effects: { skillXp: { academics: 45 }, addCounters: { study: 1 }, states: { stress: 10 } } },
      { id: "cheat_exams", label: "Write the answers on your arm", effects: { addCounters: { crime: 1 }, states: { stress: 15 } }, roll: { chance: 0.7, success: { skillXp: { academics: 15 } }, failure: { skillXp: { academics: -20 }, states: { stress: 10 }, log: "Caught. Zeroed. The teacher keeps your arm notes as a souvenir." } } },
      { id: "wing_it", label: "Wing it", effects: { states: { happiness: 3 }, attributeXp: { resolve: -10 } } },
    ],
  },
  {
    id: "house_party", title: "The Party",
    text: "Someone's parents are out of town. Everyone's going.",
    requires: { minAge: 14, maxAge: 17 },
    choices: [
      { id: "social_night", label: "Work the room", effects: { attributeXp: { charisma: 30 }, states: { happiness: 8 } } },
      { id: "wild_night", label: "Get carried away", effects: { states: { happiness: 10, stress: 5 }, addCounters: { crime: 1 } }, roll: { chance: 0.6, success: { log: "A legendary night. Somehow no consequences." }, failure: { states: { health: -18, money: -500 }, log: "The night ended in the ER." } } },
      { id: "stay_home", label: "Stay home", effects: { skillXp: { academics: 15 }, addCounters: { study: 1 } } },
    ],
  },
  {
    id: "after_school_fight", title: "Behind the Gym",
    text: "A shove in the hallway turned into 'after school'. A crowd is already forming.",
    requires: { minAge: 13, maxAge: 17 },
    choices: [
      { id: "fight", label: "Show up and fight", effects: { addCounters: { violence: 1 }, attributeXp: { physicality: 20, resolve: 15 } }, roll: { chance: 0.55, success: { states: { health: -4 }, log: "You won. It cost you a shirt." }, failure: { states: { health: -15, happiness: -5 }, log: "You lost. Badly. In front of everyone." } } },
      { id: "talk_down", label: "Talk it down in front of everyone", requires: { attributeRank: { charisma: 2 } }, effects: { attributeXp: { charisma: 40 }, addCounters: { kindness: 1 }, log: "Defusing a fight with words earns a different kind of respect." } },
      { id: "no_show", label: "Don't show", effects: { states: { happiness: -5 } } },
    ],
  },
  {
    id: "volunteer_drive", title: "The Food Drive",
    text: "The community center needs weekend volunteers.",
    requires: { minAge: 13, maxAge: 18 },
    choices: [
      { id: "volunteer", label: "Sign up", effects: { attributeXp: { empathy: 30 }, addCounters: { kindness: 1 }, states: { happiness: 5 } } },
      { id: "skim_donations", label: "Volunteer... and skim the cash box", hiddenUnless: { minCounters: { crime: 2 } }, effects: { states: { money: 200 }, addCounters: { crime: 1 }, skillXp: { streetwise: 20 } } },
      { id: "sleep_in", label: "Weekends are for sleeping", effects: {} },
    ],
  },
  {
    id: "garage_startup", title: "The Garage Idea",
    text: "You and a friend have an idea: fixing up thrift-store finds and selling them online.",
    requires: { minAge: 14, maxAge: 17 }, oncePerLife: true,
    choices: [
      { id: "build_it", label: "Build it every weekend", effects: { skillXp: { business: 50, hustle: 40 }, addCounters: { ambition: 2 }, states: { money: 800 }, setFlags: ["teen_founder"] } },
      { id: "lose_interest", label: "Lose interest by week three", effects: { attributeXp: { resolve: -10 } } },
    ],
  },
  {
    id: "recruiter_visit", title: "The Recruiter",
    text: "A recruiter in dress uniform sets up a table in the cafeteria.",
    requires: { minAge: 16, maxAge: 17 }, oncePerLife: true,
    choices: [
      { id: "take_pamphlet", label: "Take the pamphlet, ask questions", effects: { setFlags: ["military_interest"], attributeXp: { resolve: 10 } } },
      { id: "walk_past", label: "Walk past", effects: {} },
    ],
  },
  {
    id: "first_job", title: "Summer Job",
    text: "The corner store is hiring for the summer.",
    requires: { minAge: 15, maxAge: 18 }, oncePerLife: true,
    choices: [
      { id: "take_it", label: "Take the job", effects: { states: { money: 1200 }, skillXp: { hustle: 30 }, attributeXp: { resolve: 20 } } },
      { id: "skip_it", label: "Enjoy the summer", effects: { states: { happiness: 10 } } },
    ],
  },
  {
    id: "science_olympiad", title: "The Olympiad",
    text: "Your chemistry teacher thinks you should compete at state.",
    requires: { minAge: 14, maxAge: 17, skillRank: { science: 1 } }, oncePerLife: true,
    choices: [
      { id: "compete", label: "Train and compete", effects: { skillXp: { science: 60, academics: 30 }, addCounters: { study: 2 }, setFlags: ["science_medal"], log: "Third at state. A university scout writes your name down." } },
      { id: "decline_oly", label: "Too much on your plate", effects: {} },
    ],
  },
  {
    id: "graduation", title: "Graduation",
    text: "Senior year is ending.",
    textVariants: [
      { requires: { minCounters: { study: 4 } }, text: "Senior year is ending. Honor cords, a speech slot if you want it — the work added up." },
      { requires: { minCounters: { crime: 3 } }, text: "Senior year is ending — assuming the vice principal signs off. You've spent more time in his office than in class." },
    ],
    requires: { minAge: 17, maxAge: 19, missingFlags: ["graduated", "dropped_out"] }, oncePerLife: true,
    choices: [
      { id: "graduate", label: "Walk the stage", requires: { skillRank: { academics: 1 } }, effects: { setFlags: ["graduated"], attributeXp: { intellect: 30 }, states: { happiness: 10 } } },
      { id: "barely", label: "Scrape by", effects: { setFlags: ["graduated"], log: "A diploma is a diploma." } },
      { id: "drop", label: "Drop out", effects: { setFlags: ["dropped_out"], states: { happiness: -5 }, attributeXp: { resolve: -20 }, addCounters: { hardship: 1 } } },
    ],
  },
];
