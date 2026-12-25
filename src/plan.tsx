// @ts-nocheck
import { digFor, statement, because, ownHabit } from "./dig";
// The ladder: goal, then what it takes, then who that makes us, then what we do each day.
// Every habit hangs off something the goal needs, so the captain can see why it is there.
const EVERY = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEK = ["Mo", "Tu", "We", "Th", "Fr"];
const FOUR = ["Tu", "Th", "Sa", "Su"];
const THREE = ["Mo", "We", "Fr"];
const h = (name, action, when, count = 1, unit = "times", days = EVERY) => ({
  name,
  action,
  when,
  count,
  unit,
  days: [...days],
  time: "",
});

const cardio = (who, noun, ex) => ({
  who,
  noun: noun.split(" ")[0],
  ex,
  need: "Do the training",
  trait: "put in the training, not just show up on the day",
  pick: 1,
  core: [
    h(
      "Today's " + noun,
      "do the " + noun + " on our training plan",
      "at my set training time",
      1,
      "times",
      FOUR
    ),
    h(
      "Log the session",
      "write down how the session went",
      "right after training",
      1,
      "times",
      FOUR
    ),
    h(
      "Warm up properly",
      "warm up before I train",
      "before every session",
      10,
      "minutes",
      FOUR
    ),
  ],
});

// Each type: examples to copy, then variants checked in order. The first match wins.
export const TYPES = [
  {
    k: "race",
    label: "Race or event",
    sub: "Run, swim, ride, hike",
    examples: [
      "All of us finish a half marathon",
      "Finish a marathon in under 4 hours",
      "Every swimmer drops 2 seconds in their best event",
    ],
    weak: "Get better at running",
    variants: [
      {
        re: /swim|freestyle|\bfree\b|butterfly|backstroke|breaststroke|medley|pool/,
        ...cardio(
          "swimmers",
          "swim",
          "Every swimmer drops 2 seconds in their best event"
        ),
      },
      {
        re: /\bbik(e|ing)\b|cycl|\brid(e|ing)\b|century/,
        ...cardio("riders", "ride", "All of us ride 100 miles in a day"),
      },
      {
        re: /triathlon|ironman/,
        ...cardio(
          "triathletes",
          "session",
          "All of us finish a sprint triathlon"
        ),
      },
      {
        re: /hike|climb|trail|summit|backpack|mountain/,
        ...cardio(
          "hikers",
          "hike or walk",
          "All of us reach the summit together"
        ),
      },
      {
        re: /\brow(s|er|ers|ing)?\b|\bcrew\b|regatta/,
        ...cardio("rowers", "row", "Every rower breaks 7 minutes for 2k"),
      },
      {
        re: /run|marathon|\d+ ?k\b|mile|sprint|track|\d+ ?m\b|meter|cross country/,
        ...cardio("runners", "run", "All of us finish a half marathon"),
      },
    ],
    base: cardio("athletes", "training session", "All of us finish the event"),
  },
  {
    k: "season",
    label: "Win as a team",
    sub: "A season, title or tournament",
    examples: [
      "Win our conference championship",
      "Make the state playoffs",
      "Win 15 of our 20 games",
    ],
    weak: "Have a good season",
    variants: [],
    base: {
      who: "teammates",
      need: "Sharpen our game",
      trait: "work on our game when nobody is watching",
      core: [
        h(
          "Skill work",
          "practice one skill from our game on my own",
          "before or after practice",
          15,
          "minutes",
          WEEK
        ),
        h(
          "Watch our game",
          "watch film or study a play",
          "after dinner",
          10,
          "minutes",
          THREE
        ),
        h(
          "One fix",
          "write down one thing to fix tomorrow",
          "after practice",
          1,
          "times",
          WEEK
        ),
        h(
          "Strength and conditioning",
          "do the strength work our coach set",
          "at my set training time",
          20,
          "minutes",
          THREE
        ),
      ],
    },
  },
  {
    k: "fit",
    label: "Get stronger or fitter",
    sub: "Lift more, move more, feel better",
    examples: [
      "Every one of us does 10 pull-ups",
      "All of us train 3 times a week until summer",
      "Everyone squats their own body weight",
    ],
    weak: "Get in shape",
    variants: [
      {
        re: /squat|bench|deadlift|lift|press|strength|stronger|pull ?-?ups?|push ?-?ups?|body ?weight|\bpr\b/,
        ex: "Every one of us does 10 pull-ups",
        who: "lifters",
        need: "Train on schedule",
        trait: "train on schedule",
        core: [
          h(
            "Today's lift",
            "do the lift on our training plan",
            "at my set training time",
            1,
            "times",
            ["Mo", "We", "Fr"]
          ),
          h(
            "Log my sets",
            "write down my sets and weights",
            "right after lifting",
            1,
            "times",
            ["Mo", "We", "Fr"]
          ),
          h(
            "Mobility",
            "stretch my hips, back and shoulders",
            "after dinner",
            10,
            "minutes"
          ),
          h(
            "Practice the form",
            "practice the movement with light weight",
            "before I lift",
            5,
            "minutes",
            ["Mo", "We", "Fr"]
          ),
        ],
      },
    ],
    base: {
      who: "people",
      need: "Move every day",
      trait: "move every day",
      core: [
        h(
          "Today's workout",
          "do the workout we agreed on",
          "at my set time",
          20,
          "minutes",
          THREE
        ),
        h("Daily walk", "go for a walk", "after lunch", 20, "minutes"),
        h(
          "Real meal",
          "eat a meal with a protein and a vegetable",
          "at dinner"
        ),
        h("Stretch", "stretch", "before bed", 10, "minutes"),
      ],
    },
  },
  {
    k: "learn",
    label: "Pass or learn something",
    sub: "An exam, a skill, a language, books",
    examples: [
      "All of us pass the final",
      "Hold a 10-minute conversation in Spanish",
      "Each of us reads 12 books",
    ],
    weak: "Do better in school",
    variants: [
      {
        re: /spanish|french|german|italian|japanese|korean|mandarin|chinese|arabic|portuguese|hebrew|language|fluent|conversation in/,
        ex: "Hold a 10-minute conversation in the language",
        who: "learners",
        need: "Use the language daily",
        trait: "use the language every day",
        core: [
          h(
            "Speak out loud",
            "speak the language out loud",
            "at breakfast",
            10,
            "minutes"
          ),
          h(
            "New words",
            "learn new words and use each in a sentence",
            "at lunch",
            10,
            "reps"
          ),
          h(
            "Listen",
            "listen to a show or podcast in the language",
            "on my commute or a walk",
            15,
            "minutes"
          ),
          h(
            "Write three lines",
            "write about my day in the language",
            "before bed",
            3,
            "reps"
          ),
        ],
      },
      {
        re: /\bread|books?\b|novels?\b/,
        ex: "Each of us reads 12 books",
        who: "readers",
        need: "Read every day",
        trait: "read every day",
        core: [
          h("Daily pages", "read", "before bed", 15, "pages"),
          h("Carry the book", "pack my book before I leave", "in the morning"),
          h(
            "Share a line",
            "tell someone one idea from what I read",
            "at dinner"
          ),
          h(
            "Pick the next one",
            "choose my next book",
            "on Sunday",
            1,
            "times",
            ["Su"]
          ),
        ],
      },
      {
        re: /\b(guitar|piano|violin|drums?|songs?|instrument|sing|singing|band|choir|music)\b/,
        ex: "Play three songs start to finish",
        who: "musicians",
        need: "Practice every day",
        trait: "practice every day",
        core: [
          h(
            "Daily practice",
            "practice my instrument",
            "after dinner",
            20,
            "minutes"
          ),
          h(
            "The hard bar",
            "play the hardest part slowly",
            "at the start of practice",
            10,
            "reps"
          ),
          h(
            "Record it",
            "record myself playing once",
            "at the end of practice",
            1,
            "times",
            THREE
          ),
          h(
            "Learn by ear",
            "listen to the piece we're learning",
            "on my commute or a walk",
            10,
            "minutes"
          ),
        ],
      },
      {
        re: /memori[sz]e|recite|scripture|quran|verses?/,
        who: "learners",
        need: "Review every day",
        trait: "review every day",
        core: [
          h("New lines", "memorize new lines", "in the morning", 10, "minutes"),
          h(
            "Review",
            "recite what I already know",
            "before bed",
            10,
            "minutes"
          ),
          h(
            "Recite to someone",
            "recite to one person",
            "in the evening",
            1,
            "times",
            THREE
          ),
        ],
      },
    ],
    base: {
      who: "students",
      need: "Study every day",
      trait: "study a little every day",
      core: [
        h(
          "Practice questions",
          "answer practice questions without notes",
          "before dinner",
          10,
          "reps",
          WEEK
        ),
        h(
          "Daily review",
          "review today's notes",
          "after my last class",
          20,
          "minutes",
          WEEK
        ),
        h(
          "Fix one weak spot",
          "work on the topic I got wrong most",
          "on the weekend",
          30,
          "minutes",
          ["Sa", "Su"]
        ),
        h(
          "Teach it",
          "explain one idea out loud in my own words",
          "in the evening",
          1,
          "times",
          WEEK
        ),
      ],
    },
  },
  {
    k: "money",
    label: "Money",
    sub: "Pay off debt, save, raise funds",
    examples: [
      "Pay off $5,000 of debt",
      "Save $3,000 for a trip together",
      "Raise $10,000 for our program",
    ],
    weak: "Be better with money",
    variants: [
      {
        re: /\brais(e|ing)\b|fundrais|donat|charity|sponsor/,
        ex: "Raise $10,000 for our program",
        who: "fundraisers",
        need: "Ask people to give",
        trait: "ask every day",
        core: [
          h(
            "Ask one person",
            "ask one person or business to give",
            "at lunch",
            1,
            "times",
            WEEK
          ),
          h(
            "Say thank you",
            "thank someone who gave",
            "in the evening",
            1,
            "times",
            WEEK
          ),
          h(
            "Share the total",
            "post how much we've raised",
            "on Friday",
            1,
            "times",
            ["Fr"]
          ),
        ],
      },
    ],
    base: {
      who: "people",
      need: "Know where the money goes",
      trait: "know where our money goes",
      core: [
        h(
          "Write down spending",
          "write down everything I spent today",
          "after dinner"
        ),
        h(
          "Move the money",
          "move money toward the goal, even a little",
          "on payday or Friday",
          1,
          "times",
          ["Fr"]
        ),
        h("Eat at home", "eat a meal made at home", "at dinner"),
        h(
          "Check the total",
          "look at how close we are",
          "on Sunday",
          5,
          "minutes",
          ["Su"]
        ),
      ],
    },
  },
  {
    k: "build",
    label: "Build or launch",
    sub: "A product, business or project",
    examples: [
      "Launch our app with 100 users",
      "Reach $100,000 in sales",
      "Publish 24 videos",
    ],
    weak: "Grow the business",
    variants: [
      {
        re: /\b(sales|sell|revenue|clients?|customers?|deals?|leads?)\b|\$/,
        ex: "Reach $100,000 in sales",
        who: "sellers",
        need: "Talk to customers",
        trait: "talk to customers every day",
        core: [
          h(
            "Reach out",
            "contact new people who could buy",
            "before lunch",
            5,
            "reps",
            WEEK
          ),
          h(
            "Follow up",
            "follow up with someone who went quiet",
            "after lunch",
            3,
            "reps",
            WEEK
          ),
          h(
            "Log every call",
            "write down what each customer said",
            "at the end of the workday",
            5,
            "minutes",
            WEEK
          ),
          h(
            "Ask for the sale",
            "ask one person to buy",
            "during the workday",
            1,
            "times",
            WEEK
          ),
        ],
      },
      {
        re: /video|podcast|channel|youtube|subscriber|follower|blog|content|newsletter|album/,
        ex: "Publish 24 videos",
        who: "makers",
        need: "Finish and publish",
        trait: "publish, not just plan",
        core: [
          h(
            "Make something",
            "work on the next piece",
            "at my first free hour",
            45,
            "minutes",
            WEEK
          ),
          h(
            "Finish one part",
            "finish one part and call it done",
            "at the end of my session",
            1,
            "times",
            WEEK
          ),
          h("Publish", "publish the finished piece", "on Friday", 1, "times", [
            "Fr",
          ]),
          h("Note ideas", "write down one idea", "when it comes to me"),
        ],
      },
      {
        re: /novel|book|write|thesis|dissertation|essay|script/,
        ex: "Finish a full first draft",
        who: "writers",
        need: "Write every day",
        trait: "write every day",
        core: [
          h(
            "Daily words",
            "write new words",
            "before anything else",
            30,
            "minutes"
          ),
          h(
            "Stop mid-sentence",
            "leave a note on what comes next",
            "when I finish writing"
          ),
          h(
            "Read good work",
            "read something in our field",
            "before bed",
            10,
            "pages"
          ),
        ],
      },
    ],
    base: {
      who: "builders",
      need: "Move it forward daily",
      trait: "move it forward every day",
      core: [
        h(
          "Most important task",
          "finish the task that moves us closest to launch",
          "before I open messages",
          1,
          "times",
          WEEK
        ),
        h(
          "Show progress",
          "show the group what I finished",
          "at the end of the day",
          1,
          "times",
          WEEK
        ),
        h(
          "Talk to a user",
          "ask one person what they think of it",
          "during the week",
          1,
          "times",
          ["Tu", "Th"]
        ),
        h(
          "Clear one blocker",
          "fix or hand off one thing that's stuck",
          "after lunch",
          1,
          "times",
          WEEK
        ),
      ],
    },
  },
  {
    k: "people",
    label: "Time together",
    sub: "Family, friends, a relationship",
    examples: [
      "Eat dinner together 5 nights a week",
      "Call our parents every Sunday",
      "Plan and take one trip together",
    ],
    weak: "Be closer as a family",
    variants: [],
    base: {
      who: "people",
      need: "Spend real time together",
      trait: "make time for each other",
      core: [
        h(
          "Eat together",
          "sit down and eat with someone in the group",
          "at dinner",
          1,
          "times",
          WEEK
        ),
        h(
          "Real question",
          "ask someone a real question and listen",
          "at dinner"
        ),
        h(
          "Reach out",
          "call or message someone I haven't talked to",
          "in the evening",
          1,
          "times",
          THREE
        ),
        h(
          "Plan the next one",
          "agree on when we're next together",
          "on Sunday",
          1,
          "times",
          ["Su"]
        ),
      ],
    },
  },
  {
    k: "quit",
    label: "Quit something",
    sub: "Vaping, scrolling, junk food",
    examples: [
      "All of us go 60 days without vaping",
      "No social media after 9 pm",
      "Go 90 days without soda",
    ],
    weak: "Stop bad habits",
    variants: [
      {
        re: /scroll|phone|screen|social media|tiktok|instagram|youtube|gaming|video games?/,
        who: "people",
        need: "Take back our time",
        trait: "decide when we use our phones",
        core: [
          h(
            "Phone sleeps elsewhere",
            "charge my phone outside my bedroom",
            "before bed"
          ),
          h(
            "Phone-free hour",
            "keep my phone out of reach",
            "after dinner",
            60,
            "minutes"
          ),
          h(
            "Do something else",
            "do something with my hands when I want to scroll",
            "when I reach for my phone"
          ),
          h("Check my time", "write down my screen time", "before bed"),
        ],
      },
      {
        re: /soda|junk|sugar|candy|fast food|energy drink/,
        who: "people",
        need: "Have something better ready",
        trait: "choose what we eat and drink",
        core: [
          h(
            "Swap it",
            "have something else I like instead",
            "when I'd usually have it"
          ),
          h("Pack a snack", "pack a snack I like", "in the morning"),
          h("Water with meals", "drink water with my meal", "at every meal", 3),
        ],
      },
      {
        re: /vap|smok|nicotine|cigar|\b(dip|weed|alcohol|drink|drinking|sober|beer)\b/,
        who: "people",
        need: "Replace it with something better",
        trait: "have something better to do",
        core: [
          h(
            "Get through one",
            "wait ten minutes before I give in to a craving",
            "when a craving hits",
            10,
            "minutes"
          ),
          h(
            "Clear it out",
            "keep it out of my room, bag and car",
            "in the morning"
          ),
          h(
            "Go do something",
            "go for a walk or play a game",
            "at the time I'd usually use",
            10,
            "minutes"
          ),
        ],
      },
    ],
    base: {
      who: "people",
      need: "Replace it with something better",
      trait: "have something better to do",
      core: [
        h("Swap it", "do something else I enjoy", "when I'd usually do it"),
        h("Make it harder", "put it out of reach", "in the morning"),
        h("Mark the day", "write down that I made it", "before bed"),
      ],
    },
  },
  {
    k: "other",
    label: "Something else",
    sub: "Tell us in your own words",
    examples: [
      "Volunteer 100 hours together",
      "Restore the old truck and drive it",
      "Plant a garden that feeds us in summer",
    ],
    weak: "Be better",
    variants: [],
    base: {
      who: "people",
      need: "Do the work",
      trait: "do the work",
      core: [],
    },
  },
];

// The middle of the ladder: what a goal takes besides doing the thing itself.
export const NEEDS = {
  strong: {
    label: "Get strong enough to last",
    sub: "So we hold up when it gets hard",
    trait: "build the strength to last",
    habits: [
      h(
        "Strength work",
        "do the strength work on our plan",
        "after an easy day",
        15,
        "minutes",
        ["Mo", "We"]
      ),
      h("Core work", "do core exercises", "after dinner", 10, "minutes", THREE),
      h(
        "Mobility",
        "stretch my hips, legs and back",
        "before bed",
        10,
        "minutes"
      ),
    ],
  },
  rest: {
    label: "Rest and recover well",
    sub: "Sleep and rest, so we don't fade",
    trait: "treat rest as part of the work",
    habits: [
      h("Lights out on time", "be in bed at the time I set", "at night"),
      h("Stretch", "stretch or foam roll", "after dinner", 10, "minutes"),
      h("Water first", "drink a full glass of water", "when I wake up"),
    ],
  },
  show: {
    label: "Show up on the hard days",
    sub: "When we're tired or don't feel like it",
    trait: "show up on the days we don't feel like it",
    habits: [
      h(
        "Five-minute start",
        "do the first five minutes, even on a bad day",
        "at my set time",
        5,
        "minutes"
      ),
      h("Set it out", "set out what I need for tomorrow", "before bed"),
      h(
        "Say it's done",
        "post in the squad chat when I'm done",
        "right after I finish"
      ),
    ],
  },
  time: {
    label: "Protect the time",
    sub: "So a busy week doesn't push it out",
    trait: "protect the time",
    habits: [
      h("Book tomorrow", "put tomorrow's time in my calendar", "before bed"),
      h(
        "Do it first",
        "do it before anything optional",
        "when my free time starts"
      ),
      h(
        "Short version",
        "do ten minutes when the full thing won't fit",
        "on a packed day",
        10,
        "minutes"
      ),
    ],
  },
  next: {
    label: "Know what to do each day",
    sub: "So nobody stalls wondering what's next",
    trait: "know the next step",
    habits: [
      h(
        "Pick tomorrow's task",
        "write down the one thing I'll do tomorrow",
        "before bed"
      ),
      h(
        "Check the plan",
        "read what we're doing this week",
        "on Sunday",
        5,
        "minutes",
        ["Su"]
      ),
      h(
        "Ask one question",
        "ask someone who knows one question",
        "when I'm stuck"
      ),
    ],
  },
  focus: {
    label: "Stay focused",
    sub: "Phones away, one thing at a time",
    trait: "give it our full attention",
    habits: [
      h(
        "Phone in another room",
        "leave my phone in another room",
        "while I work on this"
      ),
      h(
        "Quiet block",
        "work without interruptions",
        "at my set time",
        25,
        "minutes"
      ),
      h("Notifications off", "turn off notifications", "before I start"),
    ],
  },
  each: {
    label: "Keep each other going",
    sub: "Nobody drifts off without a check-in",
    trait: "don't let each other drift",
    habits: [
      h("Check on one person", "message one person in the squad", "at lunch"),
      h(
        "Send my check-in",
        "send my check-in to the squad",
        "at the end of the day"
      ),
      h("Name a win", "tell someone what they did well", "in the evening"),
    ],
  },
  calm: {
    label: "Stay calm under pressure",
    sub: "So we do on the day what we do in practice",
    trait: "stay calm when it counts",
    habits: [
      h(
        "Slow breathing",
        "breathe slowly, in and out",
        "before I start",
        3,
        "minutes"
      ),
      h(
        "Picture it",
        "picture myself doing it well",
        "before bed",
        3,
        "minutes"
      ),
      h(
        "Practice for real",
        "practice the way it'll be on the day",
        "on the weekend",
        1,
        "times",
        ["Sa"]
      ),
    ],
  },
  buy: {
    label: "Stop impulse buys",
    sub: "So money goes where we said it would",
    trait: "think before we spend",
    habits: [
      h(
        "Wait a day",
        "wait a day before I buy anything extra",
        "when I want to buy something"
      ),
      h("Leave the card", "leave my card at home", "when I go out"),
      h(
        "Plan the week",
        "decide what we'll spend this week",
        "on Sunday",
        10,
        "minutes",
        ["Su"]
      ),
    ],
  },
  crave: {
    label: "Get through cravings",
    sub: "They pass faster with a plan",
    trait: "have a plan for a craving",
    habits: [
      h("Text someone", "text someone in the squad", "when a craving hits"),
      h(
        "Move for five",
        "walk or stretch",
        "when a craving hits",
        5,
        "minutes"
      ),
      h("Know my trigger", "write down what set it off", "after a craving"),
    ],
  },
};
const TAKES = {
  race: ["strong", "rest", "show", "calm", "time"],
  season: ["rest", "each", "show", "calm", "strong"],
  fit: ["show", "rest", "time", "each"],
  learn: ["focus", "time", "show", "calm", "next"],
  money: ["buy", "each", "show"],
  build: ["next", "focus", "time", "show", "each"],
  people: ["focus", "time", "each"],
  quit: ["crave", "each", "rest", "show"],
  other: ["show", "time", "next", "each", "focus"],
};
export function needsFor(type, goal = "") {
  const raising =
    type === "money" && (variantOf(type, goal) || {}).who === "fundraisers";
  return (raising ? ["show", "each", "next"] : TAKES[type] || TAKES.other).map(
    (k) => ({
      k,
      ...NEEDS[k],
      // Same need, but these words fit a family dinner better.
      ...(type === "people" && k === "focus"
        ? { label: "Put the phones away", sub: "So we're really there" }
        : {}),
    })
  );
}
const typeOf = (k) => TYPES.find((x) => x.k === k) || TYPES[TYPES.length - 1];
const variantOf = (type, goal) => {
  const t = typeOf(type);
  return t.variants.find((v) => v.re.test(goal.toLowerCase()));
};
export const coreNeed = (type, goal) =>
  (variantOf(type, goal) || typeOf(type).base).need;

/* ---------- the goal sentence ---------- */
const VAGUE =
  /\b(better|more|improve|improving|healthier|healthy|in shape|try|harder|good|great|closer|grow|stronger|fitter|fit|happier|best)\b/i;
const FINISH =
  /\d|\b(win|finish|pass|launch|complete|qualify|graduate|publish|make the|make varsity|get into|debt[- ]free|every|each|all of us|pay off|championship|title|quit|without|first|ten|five|one|open|sell|build|perform|restore|run a|climb)\b/i;
export function coach(goal, type) {
  const g = goal.trim();
  const t = typeOf(type);
  const ex = (variantOf(type, g) || {}).ex || t.examples[0];
  if (g.length < 4) return { ok: false, text: "" };
  if (
    /\b(lose|drop|cut|burn)\b.*\b(lbs?|pounds?|kilos?|kgs?|weight|fat)\b|weight loss|body ?fat|\bbmi\b/i.test(
      g
    )
  )
    return {
      ok: false,
      text:
        "Pick something you can do, not a number on a scale. For example: “" +
        TYPES[2].examples[1] +
        "”.",
    };
  if (/\d/.test(g) || (FINISH.test(g) && !VAGUE.test(g)))
    return { ok: true, text: "Clear. Everyone will know whether you did it." };
  return {
    ok: false,
    text:
      "How will you know you did it? Add a number or a finish line, like “" +
      ex +
      "”.",
  };
}
export function careNote(goal, type) {
  if (type === "quit" && /alcohol|drinking|beer|liquor|sober/i.test(goal))
    return "If anyone drinks heavily every day, they should talk to a doctor before stopping suddenly.";
  if (type === "race" || type === "fit")
    return "Follow a training plan from a coach or a trusted source, and rest if something hurts.";
  return "";
}

/* ---------- the plan ---------- */
const copy = (x) => ({ ...x, days: [...x.days] });
export const poolFor = (type, goal, need) =>
  (need === "core"
    ? (variantOf(type, goal) || typeOf(type).base).core
    : NEEDS[need]
    ? NEEDS[need].habits
    : []
  ).map(copy);
export const askFor = (type, goal, need) => {
  const v = variantOf(type, goal) || typeOf(type).base;
  return digFor(type, v.need, need, v.noun);
};
export const whoFor = (type, goal) =>
  (variantOf(type, goal) || typeOf(type).base).who;
const ownWork = (own) => {
  const a = own
    .trim()
    .replace(/^(i|we)('ll| will)?\s+/i, "")
    .replace(/[.\s]+$/, "");
  return h(
    (a[0].toUpperCase() + a.slice(1)).slice(0, 40),
    a[0].toLowerCase() + a.slice(1),
    "at my set time"
  );
};
// dig: { [need]: { x: what it looks like for them, why: why it matters for this goal } }
export function buildPlan({ type, goal, needs, own, dig }) {
  const v = variantOf(type, goal) || typeOf(type).base;
  const part = (need, label) => {
    const a = (dig || {})[need] || { x: "", why: "" };
    const q = digFor(type, v.need, need, v.noun);
    const hit = q.options.find((k) => k.x === a.x);
    const pool = poolFor(type, goal, need);
    const answer = hit
      ? { ...hit.habit, days: [...hit.habit.days] }
      : pool.length || q.options.length
      ? ownHabit(pool[0] || q.options[0].habit, need, a.x)
      : null;
    // The core also keeps the everyday work itself, unless the answer already is that habit.
    const habits =
      need === "core"
        ? [own && own.trim() ? ownWork(own) : pool[0], hit ? answer : null]
        : [answer];
    const list = habits
      .filter(Boolean)
      .filter((x, i, all) => all.findIndex((y) => y.name === x.name) === i);
    return {
      need,
      label,
      x: a.x,
      text: statement(v.who, q, a.x),
      because: because(a.why),
      habits: list,
    };
  };
  return [
    part("core", v.need),
    ...needsFor(type, goal)
      .filter((x) => needs.includes(x.k))
      .slice(0, 2)
      .map((x) => part(x.k, x.label)),
  ];
}
// Every idea for this need, so Swap has somewhere to go.
export function ideasFor(type, goal, need) {
  const v = variantOf(type, goal) || typeOf(type).base;
  const all = [
    ...digFor(type, v.need, need, v.noun).options.map((k) => k.habit),
    ...poolFor(type, goal, need),
  ];
  return all
    .filter((x, i) => all.findIndex((y) => y.name === x.name) === i)
    .map(copy);
}
