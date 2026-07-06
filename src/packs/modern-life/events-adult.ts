import { EventDef } from "../../engine/types.js";

// General adult life (18+). Several events read differently based
// on counters — the same year narrated for the person you've become.

export const adultEvents: EventDef[] = [
  {
    id: "job_hunt", title: "The Job Hunt",
    text: "Rent is real. Time to find work.",
    requires: { minAge: 18, maxAge: 45, missingFlags: ["employed", "enlisted", "homeless"] },
    choices: [
      { id: "office", label: "Office job", requires: { hasFlags: ["graduated"] }, effects: { setFlags: ["employed", "office_worker"], states: { money: 3000 }, log: "Cubicle, coffee, direct deposit." } },
      { id: "trade", label: "Learn a trade", effects: { setFlags: ["employed", "tradesperson"], skillXp: { fitness: 20 }, states: { money: 2500 } } },
      { id: "hustle_path", label: "Work for yourself", requires: { skillRank: { hustle: 1 } }, effects: { setFlags: ["employed", "self_employed"], skillXp: { hustle: 40 }, states: { money: 1500, stress: 10 } } },
    ],
  },
  {
    id: "work_grind", title: "Another Year at Work",
    text: "The annual review is coming up.",
    textVariants: [
      { requires: { minCounters: { ambition: 5 } }, text: "The annual review is coming up. Your manager seems slightly afraid of how fast you're moving." },
      { requires: { minCounters: { violence: 4 } }, text: "The annual review is coming up. HR has a file on your 'interpersonal incidents' now." },
    ],
    requires: { minAge: 19, maxAge: 65, hasFlags: ["employed"] }, weight: 2,
    choices: [
      { id: "push", label: "Push for the promotion", effects: { states: { money: 4000, stress: 12 }, attributeXp: { resolve: 25 }, skillXp: { hustle: 15 }, addCounters: { ambition: 1 } } },
      { id: "coast", label: "Coast", effects: { states: { money: 2000 }, attributeXp: { resolve: -15 }, log: "Comfortable. Too comfortable." } },
      { id: "balance", label: "Protect your evenings", effects: { states: { money: 2500, happiness: 6, stress: -8 } } },
    ],
  },
  {
    id: "layoff", title: "The Layoff",
    text: "Fifteen minutes with HR and a cardboard box.",
    requires: { minAge: 22, maxAge: 60, hasFlags: ["employed"] }, weight: 0.5,
    choices: [
      { id: "bounce_back", label: "Start applying that afternoon", effects: { clearFlags: ["employed"], attributeXp: { resolve: 25 }, addCounters: { hardship: 1 }, states: { stress: 10 } } },
      { id: "spiral", label: "Let it knock you down for a while", effects: { clearFlags: ["employed"], states: { happiness: -15, stress: 15 }, addCounters: { hardship: 2 }, attributeXp: { resolve: -15 } } },
    ],
  },
  {
    id: "meet_someone", title: "A Spark",
    text: "You meet someone at a friend's party. There's something there.",
    textVariants: [
      { requires: { minCounters: { violence: 5 } }, text: "You meet someone at a friend's party. They laugh at your jokes, then catch something in your eyes and get quieter. People always do, eventually." },
      { requires: { minCounters: { kindness: 5 } }, text: "You meet someone at a friend's party. 'My friend told me about you,' they say. 'The one whose moving van you loaded. She said you're one of the good ones.'" },
    ],
    requires: { minAge: 18, maxAge: 60, missingFlags: ["in_love"] },
    choices: [
      { id: "pursue", label: "Ask them out", requires: { attributeRank: { charisma: 1 } }, effects: { setFlags: ["in_love"], states: { happiness: 15 } } },
      { id: "friends", label: "Keep it friendly", effects: { attributeXp: { empathy: 15 } } },
      { id: "freeze", label: "Say nothing, regret it", effects: { states: { happiness: -5 } } },
    ],
  },
  {
    id: "rough_patch", title: "The Rough Patch",
    text: "You and your partner have been fighting about everything and nothing.",
    requires: { minAge: 20, hasFlags: ["in_love"] }, weight: 0.7,
    choices: [
      { id: "work_on_it", label: "Do the hard work together", effects: { attributeXp: { empathy: 30, resolve: 15 }, addCounters: { kindness: 1 }, states: { happiness: 8 } } },
      { id: "split", label: "Call it", effects: { clearFlags: ["in_love"], states: { happiness: -12 }, addCounters: { hardship: 1 } } },
      { id: "stonewall", label: "Shut down and wait it out", effects: { attributeXp: { empathy: -15 }, states: { stress: 8 } } },
    ],
  },
  {
    id: "buy_home", title: "The Down Payment",
    text: "The realtor keeps saying 'good bones'. The number keeps you up at night.",
    requires: { minAge: 25, minMoney: 30000, missingFlags: ["own_home"] }, oncePerLife: true,
    choices: [
      { id: "buy_it", label: "Sign", effects: { setFlags: ["own_home"], states: { money: -25000, happiness: 12 } } },
      { id: "keep_renting", label: "Keep renting, keep flexible", effects: {} },
    ],
  },
  {
    id: "gym_habit", title: "New Year, New You",
    text: "You keep telling yourself you'll start training.",
    requires: { minAge: 16, maxAge: 60, missingFlags: ["fit"] },
    choices: [
      { id: "commit", label: "Actually commit this time", requires: { attributeRank: { resolve: 1 } }, effects: { skillXp: { fitness: 60 }, attributeXp: { physicality: 40 }, setFlags: ["fit"], states: { health: 10 } } },
      { id: "one_week", label: "Go for a week, quit", effects: { attributeXp: { resolve: -10 }, states: { happiness: -3 } } },
    ],
  },
  {
    id: "side_hustle", title: "The Side Hustle",
    text: "Your buddy has an idea: flipping furniture from estate sales.",
    requires: { minAge: 20, maxAge: 55 },
    choices: [
      { id: "go_in", label: "Go in on it", requires: { minMoney: 500 }, effects: { states: { money: 2000 }, skillXp: { hustle: 50 }, addCounters: { ambition: 1 } } },
      { id: "pass", label: "Pass", effects: {} },
    ],
  },
  {
    id: "investment", title: "An Opportunity",
    text: "A coworker swears this investment is a sure thing.",
    requires: { minAge: 25, minMoney: 5000 },
    choices: [
      { id: "invest_smart", label: "Research it first, then decide", requires: { attributeRank: { intellect: 2 } }, effects: { states: { money: 8000 }, log: "The research paid off — literally." } },
      { id: "yolo", label: "Throw money at it", effects: { states: { money: -4000, stress: 10 }, log: "It was not a sure thing." } },
      { id: "decline_inv", label: "Keep your money", effects: { attributeXp: { resolve: 10 } } },
    ],
  },
  {
    id: "friend_in_need", title: "The 2 A.M. Call",
    text: "An old friend calls. Their life is falling apart and they have nowhere to go.",
    requires: { minAge: 20 },
    choices: [
      { id: "take_them_in", label: "Take them in for a few months", effects: { addCounters: { kindness: 2 }, attributeXp: { empathy: 35 }, states: { money: -1000, stress: 5 } } },
      { id: "send_money", label: "Wire what you can", requires: { minMoney: 1000 }, effects: { states: { money: -1000 }, addCounters: { kindness: 1 } } },
      { id: "let_ring", label: "Let it ring", effects: { attributeXp: { empathy: -15 }, states: { happiness: -3 } } },
    ],
  },
  {
    id: "road_rage", title: "Cut Off",
    text: "A car cuts you off, then the driver flips you off at the light.",
    textVariants: [
      { requires: { minCounters: { violence: 4 } }, text: "A car cuts you off, then the driver flips you off at the light. Your hand is on the door handle before you realize you've decided anything." },
    ],
    requires: { minAge: 18 }, weight: 0.7,
    choices: [
      { id: "let_it_go", label: "Breathe. Let it go.", effects: { attributeXp: { resolve: 15 }, addCounters: { kindness: 1 } } },
      { id: "escalate", label: "Follow them", hiddenUnless: { minCounters: { violence: 2 } }, effects: { addCounters: { violence: 2 }, states: { stress: 15 } }, roll: { chance: 0.5, success: { log: "Words were screamed. Everyone drove home." }, failure: { states: { health: -15, money: -3000 }, addCounters: { crime: 1 }, log: "Assault charge, a lawyer, and a hand that never fully heals." } } },
      { id: "honk", label: "Lean on the horn and move on", effects: { states: { stress: 3 } } },
    ],
  },
  {
    id: "community", title: "The Neighborhood Association",
    text: "Your neighborhood needs volunteers to run the youth program.",
    requires: { minAge: 30, missingFlags: ["community_pillar"] },
    choices: [
      { id: "lead", label: "Step up and lead it", requires: { attributeRank: { empathy: 2 } }, effects: { setFlags: ["community_pillar"], addCounters: { kindness: 2 }, attributeXp: { charisma: 30 }, states: { happiness: 10 }, log: "People start calling you when things need doing." } },
      { id: "donate", label: "Donate instead", requires: { minMoney: 1000 }, effects: { states: { money: -1000, happiness: 5 }, addCounters: { kindness: 1 } } },
      { id: "ignore", label: "Not your problem", effects: {} },
    ],
  },
  {
    id: "midlife_mirror", title: "The Mirror",
    text: "You catch your reflection and do the math on how you got here.",
    textVariants: [
      { requires: { minCounters: { violence: 6 } }, text: "You catch your reflection and, for a second, don't recognize the person looking back. When did the eyes get like that?" },
      { requires: { minCounters: { kindness: 6 } }, text: "You catch your reflection and think of all the people who'd pick up if you called. That's the math that matters, you decide." },
      { requires: { minCounters: { ambition: 6 } }, text: "You catch your reflection between meetings. Everything you built is real. So is how tired you look." },
    ],
    requires: { minAge: 38, maxAge: 55 }, oncePerLife: true,
    choices: [
      { id: "change_course", label: "Something has to change", effects: { attributeXp: { resolve: 30 }, states: { stress: 5 } } },
      { id: "stay_course", label: "Steady as she goes", effects: { states: { happiness: 3 } } },
    ],
  },
  {
    id: "health_scare", title: "The Check-Up",
    text: "The doctor frowns at your chart.",
    requires: { minAge: 45 },
    choices: [
      { id: "change_habits", label: "Overhaul your habits", requires: { attributeRank: { resolve: 2 } }, effects: { states: { health: 15 }, skillXp: { fitness: 30 } } },
      { id: "half_measures", label: "Cut back a little", effects: { states: { health: 5 } } },
      { id: "ignore_doc", label: "Doctors always say that", effects: { states: { health: -10 } } },
    ],
  },
  {
    id: "mentor_kid", title: "The Kid Next Door",
    text: "A teenager in the building reminds you of yourself. They're headed somewhere bad.",
    textVariants: [
      { requires: { minCounters: { crime: 5 } }, text: "A teenager in the building reminds you of yourself — and you know exactly where that road goes, because you walked every mile of it." },
    ],
    requires: { minAge: 40, attributeRank: { empathy: 2 } }, oncePerLife: true,
    choices: [
      { id: "mentor", label: "Take them under your wing", effects: { attributeXp: { empathy: 40, charisma: 20 }, addCounters: { kindness: 2 }, states: { happiness: 12 }, setFlags: ["community_pillar"] } },
      { id: "mind_business", label: "Mind your business", effects: {} },
    ],
  },
  {
    id: "windfall_check", title: "Tax Season",
    text: "You finally sit down with your finances.",
    requires: { minAge: 25, missingFlags: ["rich"], minMoney: 100000 }, oncePerLife: true,
    choices: [{ id: "realize_rich", label: "Huh. You're actually wealthy.", effects: { setFlags: ["rich"], states: { happiness: 10 } } }],
  },
  {
    id: "quiet_year", title: "A Quiet Year",
    text: "Nothing much happens. Sometimes that's the good stuff.",
    requires: { minAge: 18 }, weight: 0.4,
    choices: [
      { id: "savor", label: "Savor it", effects: { states: { happiness: 5, stress: -5 } } },
      { id: "restless_choice", label: "Feel restless", effects: { states: { happiness: -3 } } },
    ],
  },
  {
    id: "reflect", title: "Looking Back",
    text: "You catch yourself thinking about the family name and what you'll leave behind.",
    textVariants: [
      { requires: { minCounters: { violence: 6 } }, text: "You think about the family name and what you'll leave behind. Some of it can never be spoken aloud. You wonder if your heirs will feel it anyway, like heat off a stone." },
      { requires: { minCounters: { kindness: 7 } }, text: "You think about the family name. At the hardware store, the pharmacy, the church — people light up when they hear it. That's the inheritance." },
      { requires: { hasFlags: ["rich"] }, text: "You think about the family name and the fortune attached to it now. Money outlives intentions. You hope you've taught them what it's for." },
    ],
    requires: { minAge: 60 },
    choices: [
      { id: "write_it", label: "Write it all down for the grandkids", effects: { attributeXp: { intellect: 15, empathy: 15 }, states: { happiness: 8 } } },
      { id: "keep_living", label: "There's still time to add chapters", effects: { attributeXp: { resolve: 15 } } },
    ],
  },
];
