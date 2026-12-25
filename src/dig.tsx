// @ts-nocheck
// The two questions behind every line on the plan: what does this look like for you, and why does
// it matter for this goal. The captain's answer becomes the statement, and picks the habit.
const EVERY = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEK = ["Mo", "Tu", "We", "Th", "Fr"];
const h = (name, action, when, count = 1, unit = "times", days = EVERY) => ({
  name,
  action,
  when,
  count,
  unit,
  days: [...days],
  time: "",
});
const o = (x, habit) => ({ x, habit });

// ask: the question. stem: how the answer starts. who: how the answer becomes an identity.
const ASK = {
  core: {
    ask: "Which part of it decides whether you make it?",
    stem: "It comes down to…",
    who: "don't cut corners on {x}",
    ph: "e.g. the long run",
  },
  show: {
    ask: "What does a hard day look like for you?",
    stem: "It's hardest when…",
    who: "show up even when {x}",
    ph: "e.g. it's dark and raining before school",
  },
  rest: {
    ask: "When does your recovery fall apart?",
    stem: "It slips when…",
    who: "protect our recovery, even when {x}",
    ph: "e.g. we get home late from away games",
  },
  strong: {
    ask: "When do your bodies give out?",
    stem: "We break down when…",
    who: "stay strong when {x}",
    ph: "e.g. we hit the hills",
  },
  time: {
    ask: "What pushes this out of your week?",
    stem: "The time disappears when…",
    who: "protect the time, even when {x}",
    ph: "e.g. work runs late",
  },
  next: {
    ask: "When do you stall?",
    stem: "We stall when…",
    who: "know the next step, even when {x}",
    ph: "e.g. nobody has planned the week",
  },
  focus: {
    ask: "What pulls your attention away?",
    stem: "We lose focus when…",
    who: "stay locked in, even when {x}",
    ph: "e.g. the group chat blows up",
  },
  each: {
    ask: "When does someone need a nudge?",
    stem: "We should reach out when…",
    who: "reach out when {x}",
    ph: "e.g. someone misses two days in a row",
  },
  calm: {
    ask: "When does the pressure get to you?",
    stem: "It gets to us when…",
    who: "stay calm when {x}",
    ph: "e.g. we're down by one with a minute left",
  },
  buy: {
    ask: "When does the money slip away?",
    stem: "We overspend when…",
    who: "stop and think when {x}",
    ph: "e.g. friends want to eat out",
  },
  crave: {
    ask: "When does it hit hardest?",
    stem: "It hits when…",
    who: "get through it when {x}",
    ph: "e.g. we're driving home after work",
  },
};
const QUIT_CORE = {
  ask: "When is it hardest to say no?",
  stem: "The hard part is…",
  who: "have a better plan for {x}",
  ph: "e.g. Friday nights",
};
const TOGETHER = {
  ask: "What gets in the way of being together?",
  stem: "We drift apart when…",
  who: "are really there, even when {x}",
  ph: "e.g. everyone eats at a different time",
};

const FIVE = (when) =>
  h(
    "Five-minute start",
    "do the first five minutes, then decide",
    when,
    5,
    "minutes"
  );
const LIGHTS = h(
  "Lights out on time",
  "be in bed at the time I set",
  "at night"
);
const MOMENTS = {
  show: [
    o(
      "we're tired after work or school",
      h(
        "Start before I sit down",
        "start before I sit down or pick up my phone",
        "when I get home"
      )
    ),
    o("the last session went badly", FIVE("the day after a bad one")),
    o(
      "nobody else is around",
      h(
        "Say when I'm going",
        "tell the squad what time I'll start",
        "in the morning"
      )
    ),
    o(
      "we've already missed a day",
      h(
        "Don't leave it at one",
        "do a short version the next day, no matter what",
        "the day after I miss",
        10,
        "minutes"
      )
    ),
  ],
  "show.out": [
    o(
      "it's cold, dark or raining",
      h(
        "Set out my gear",
        "set out everything I need for tomorrow",
        "before bed"
      )
    ),
  ],
  "show.desk": [
    o(
      "the work is boring or confusing",
      FIVE("when I catch myself putting it off")
    ),
  ],
  "show.money": [
    o(
      "we feel like we've earned a treat",
      h(
        "Free treat",
        "pick a treat that costs nothing",
        "when I want to reward myself"
      )
    ),
  ],
  rest: [
    o(
      "our phones keep us up late",
      h(
        "Screens away",
        "put my phone and other screens away",
        "thirty minutes before bed"
      )
    ),
    o("we get home late", LIGHTS),
    o(
      "we're sore and want to skip stretching",
      h("Stretch", "stretch or foam roll", "before I shower", 10, "minutes")
    ),
    o(
      "we want to go hard every day",
      h(
        "Keep easy days easy",
        "take it easy, even if I feel good",
        "the day after a hard one",
        1,
        "times",
        ["Mo", "Fr"]
      )
    ),
  ],
  strong: [
    o(
      "the last stretch gets long",
      h(
        "Leg strength",
        "do squats, lunges and calf raises",
        "after an easy day",
        15,
        "minutes",
        ["Mo", "We"]
      )
    ),
    o(
      "old injuries act up",
      h(
        "Mobility",
        "loosen up the spots that give me trouble",
        "before bed",
        10,
        "minutes"
      )
    ),
    o(
      "our form starts to slip",
      h("Core work", "do core exercises", "after dinner", 10, "minutes", [
        "Mo",
        "We",
        "Fr",
      ])
    ),
  ],
  "strong.season": [
    o(
      "it's late in the game",
      h(
        "Extra conditioning",
        "do the conditioning our coach set",
        "after practice",
        10,
        "minutes",
        ["Mo", "We"]
      )
    ),
    o(
      "the other team is bigger than us",
      h(
        "Strength work",
        "do the strength work our coach set",
        "at my set training time",
        20,
        "minutes",
        ["Mo", "We", "Fr"]
      )
    ),
    o(
      "we're banged up mid-season",
      h(
        "Mobility",
        "loosen up the spots that give me trouble",
        "before bed",
        10,
        "minutes"
      )
    ),
  ],
  time: [
    o(
      "work or practice runs late",
      h(
        "Short version",
        "do ten minutes when the full thing won't fit",
        "on a late day",
        10,
        "minutes"
      )
    ),
    o(
      "the week fills up fast",
      h(
        "Book the week",
        "put my times for the week in my calendar",
        "on Sunday",
        1,
        "times",
        ["Su"]
      )
    ),
    o(
      "the day gets away from us",
      h(
        "Do it first",
        "do it before anything optional",
        "when my free time starts"
      )
    ),
    o(
      "other people need us",
      h(
        "Say it early",
        "tell the people around me when I'll be busy",
        "in the morning"
      )
    ),
  ],
  next: [
    o(
      "there's too much to choose from",
      h(
        "Pick tomorrow's one thing",
        "write down the one thing I'll do tomorrow",
        "before bed"
      )
    ),
    o(
      "nobody has planned the week",
      h(
        "Plan the week",
        "read or write the plan for the week",
        "on Sunday",
        10,
        "minutes",
        ["Su"]
      )
    ),
    o(
      "we get stuck",
      h("Ask one question", "ask someone who knows", "the day I get stuck")
    ),
  ],
  focus: [
    o(
      "our phones are within reach",
      h(
        "Phone in another room",
        "leave my phone in another room",
        "while I work on this"
      )
    ),
    o(
      "everything feels urgent",
      h(
        "One thing at a time",
        "work on only this",
        "at my set time",
        25,
        "minutes"
      )
    ),
    o(
      "people keep interrupting",
      h(
        "Find a quiet spot",
        "go somewhere I won't be interrupted",
        "at my set time"
      )
    ),
  ],
  "focus.people": [
    o(
      "phones come to the table",
      h("Phones away", "put my phone in another room", "before dinner")
    ),
    o(
      "everyone is in their own room",
      h(
        "Same room",
        "spend time in the same room",
        "after dinner",
        30,
        "minutes"
      )
    ),
    o("the TV is always on", h("TV off", "turn the TV off", "before we eat")),
  ],
  each: [
    o(
      "someone misses a day",
      h(
        "Check on one person",
        "message someone who missed yesterday",
        "at lunch"
      )
    ),
    o(
      "it goes quiet between practices",
      h(
        "Send my check-in",
        "send my check-in to the squad",
        "at the end of the day"
      )
    ),
    o(
      "only the captain is checking in",
      h("Name a win", "tell one person what they did well", "in the evening")
    ),
  ],
  "each.other": [
    o(
      "someone misses a day",
      h(
        "Check on one person",
        "message someone who missed yesterday",
        "at lunch"
      )
    ),
    o(
      "the squad chat goes quiet",
      h(
        "Send my check-in",
        "send my check-in to the squad",
        "at the end of the day"
      )
    ),
    o(
      "someone falls behind and feels bad about it",
      h("Name a win", "tell one person what they did well", "in the evening")
    ),
  ],
  "calm.race": [
    o(
      "everyone else goes out too fast",
      h(
        "Start slower",
        "start slower than I want to",
        "for the first ten minutes",
        10,
        "minutes",
        ["Tu", "Th", "Sa"]
      )
    ),
    o(
      "it starts to hurt",
      h(
        "Practice the hard minute",
        "stay relaxed for one hard minute",
        "near the end of a session",
        1,
        "times",
        ["Tu", "Sa"]
      )
    ),
    o(
      "we're waiting to start",
      h(
        "Slow breathing",
        "breathe slowly, in and out",
        "before every session",
        3,
        "minutes"
      )
    ),
  ],
  "calm.season": [
    o(
      "the game is close late",
      h(
        "Practice the last two minutes",
        "practice what I'd do in the last two minutes",
        "at the end of practice",
        5,
        "minutes",
        WEEK
      )
    ),
    o(
      "we make an early mistake",
      h(
        "Next play",
        "take one breath and move on",
        "after a mistake in practice",
        1,
        "times",
        WEEK
      )
    ),
    o(
      "the crowd gets loud",
      h(
        "Slow breathing",
        "breathe slowly, in and out",
        "before practice",
        3,
        "minutes",
        WEEK
      )
    ),
  ],
  "calm.learn": [
    o(
      "the clock is running",
      h(
        "Timed practice",
        "do a set of questions on a timer",
        "on the weekend",
        20,
        "minutes",
        ["Sa"]
      )
    ),
    o(
      "we hit something we don't know",
      h(
        "Skip and come back",
        "practice skipping a hard one and coming back to it",
        "in every practice set",
        1,
        "times",
        WEEK
      )
    ),
    o(
      "people are watching us",
      h(
        "Do it in front of someone",
        "perform or explain it to one person",
        "in the evening",
        1,
        "times",
        ["We", "Su"]
      )
    ),
  ],
  buy: [
    o(
      "we're bored and scrolling",
      h(
        "Shopping apps off",
        "keep shopping apps off my phone",
        "in the morning"
      )
    ),
    o(
      "friends want to go out",
      h(
        "Set my limit first",
        "decide what I'll spend before I go",
        "before I leave home"
      )
    ),
    o(
      "something goes on sale",
      h(
        "Wait a day",
        "wait a day before I buy it",
        "when I want something extra"
      )
    ),
    o(
      "we're tired and there's no dinner",
      h("Dinner is planned", "decide tomorrow's dinner", "before bed")
    ),
  ],
  crave: [
    o(
      "we're stressed",
      h("Move for five", "walk or stretch", "when stress hits", 5, "minutes")
    ),
    o(
      "we're with people who do it",
      h("Say it early", "tell people I'm not doing it", "before I go out")
    ),
    o(
      "we're bored",
      h(
        "Keep my hands busy",
        "do something with my hands",
        "when I'm bored",
        10,
        "minutes"
      )
    ),
    o(
      "it's right after a meal",
      h("Brush my teeth", "brush my teeth", "right after I eat", 2)
    ),
  ],
};
// The parts that decide it, by what the goal is made of.
const PARTS = {
  "Do the training": [
    o(
      "the longest session of the week",
      h(
        "The long one",
        "do the longest session on our plan",
        "on the weekend",
        1,
        "times",
        ["Sa"]
      )
    ),
    o(
      "the weekday sessions nobody sees",
      h(
        "Weekday session",
        "do the session on our plan",
        "at my set training time",
        1,
        "times",
        ["Tu", "Th"]
      )
    ),
    o(
      "keeping easy days easy",
      h(
        "Easy means easy",
        "go slow enough to talk",
        "on easy days",
        1,
        "times",
        ["We", "Su"]
      )
    ),
  ],
  "Sharpen our game": [
    o(
      "defense",
      h(
        "Defense reps",
        "practice one defensive skill",
        "before or after practice",
        15,
        "minutes",
        WEEK
      )
    ),
    o(
      "conditioning",
      h(
        "Extra conditioning",
        "do the conditioning our coach set",
        "after practice",
        10,
        "minutes",
        ["Mo", "We", "Fr"]
      )
    ),
    o(
      "the basics",
      h(
        "Basics",
        "practice one basic skill slowly and right",
        "before practice",
        10,
        "minutes",
        WEEK
      )
    ),
    o(
      "studying our opponents",
      h(
        "Watch film",
        "watch film and write down one thing",
        "after dinner",
        10,
        "minutes",
        ["Mo", "We", "Fr"]
      )
    ),
  ],
  "Train on schedule": [
    o(
      "every session on the calendar",
      h(
        "Today's lift",
        "do the lift on our plan",
        "at my set training time",
        1,
        "times",
        ["Mo", "We", "Fr"]
      )
    ),
    o(
      "good form",
      h(
        "Practice the form",
        "practice the movement with light weight",
        "before I lift",
        5,
        "minutes",
        ["Mo", "We", "Fr"]
      )
    ),
    o(
      "eating and sleeping enough to grow",
      h("Real meal", "eat a meal with protein", "after I train", 1, "times", [
        "Mo",
        "We",
        "Fr",
      ])
    ),
  ],
  "Move every day": [
    o(
      "weekends",
      h(
        "Weekend session",
        "do something active outside",
        "on the weekend",
        30,
        "minutes",
        ["Sa", "Su"]
      )
    ),
    o(
      "the days we sit the most",
      h("Walk after lunch", "go for a walk", "after lunch", 15, "minutes", WEEK)
    ),
    o(
      "our three workouts a week",
      h(
        "Today's workout",
        "do the workout we agreed on",
        "at my set time",
        20,
        "minutes",
        ["Mo", "We", "Fr"]
      )
    ),
  ],
  "Use the language daily": [
    o(
      "speaking out loud",
      h(
        "Speak out loud",
        "speak the language out loud",
        "at breakfast",
        10,
        "minutes"
      )
    ),
    o(
      "remembering words",
      h(
        "Use new words",
        "use each new word in a sentence",
        "at lunch",
        10,
        "reps"
      )
    ),
    o(
      "understanding fast speech",
      h(
        "Listen",
        "listen to a show or podcast in the language",
        "on my commute or a walk",
        15,
        "minutes"
      )
    ),
  ],
  "Read every day": [
    o(
      "reading before screens",
      h(
        "Pages before phone",
        "read before I open my phone",
        "before bed",
        10,
        "pages"
      )
    ),
    o(
      "having the book with us",
      h("Carry the book", "pack my book before I leave", "in the morning")
    ),
    o(
      "finishing what we start",
      h("Daily pages", "read", "at my set time", 15, "pages")
    ),
  ],
  "Practice every day": [
    o(
      "the hard parts",
      h(
        "The hard bar",
        "play the hardest part slowly",
        "at the start of practice",
        10,
        "reps"
      )
    ),
    o(
      "playing for other people",
      h(
        "Play for someone",
        "play one piece for someone",
        "in the evening",
        1,
        "times",
        ["We", "Su"]
      )
    ),
    o(
      "daily practice",
      h("Daily practice", "practice", "after dinner", 20, "minutes")
    ),
  ],
  "Review every day": [
    o(
      "reviewing what we already know",
      h("Review", "recite what I already know", "before bed", 10, "minutes")
    ),
    o(
      "learning new lines",
      h("New lines", "memorize new lines", "in the morning", 10, "minutes")
    ),
  ],
  "Study every day": [
    o(
      "practice tests",
      h(
        "Practice questions",
        "answer practice questions without notes",
        "before dinner",
        10,
        "reps",
        WEEK
      )
    ),
    o(
      "the topics we keep avoiding",
      h(
        "Fix one weak spot",
        "work on the topic I get wrong most",
        "at the start of study time",
        20,
        "minutes",
        WEEK
      )
    ),
    o(
      "reviewing the same day",
      h(
        "Same-day review",
        "review today's notes",
        "after my last class",
        15,
        "minutes",
        WEEK
      )
    ),
  ],
  "Ask people to give": [
    o(
      "asking in person",
      h(
        "Ask one person",
        "ask one person or business to give",
        "at lunch",
        1,
        "times",
        WEEK
      )
    ),
    o(
      "following up",
      h(
        "Follow up",
        "follow up with someone who said maybe",
        "in the afternoon",
        1,
        "times",
        WEEK
      )
    ),
  ],
  "Know where the money goes": [
    o(
      "tracking small spending",
      h(
        "Write down spending",
        "write down everything I spent today",
        "after dinner"
      )
    ),
    o(
      "paying the goal first",
      h(
        "Move the money first",
        "move money to the goal before I spend any",
        "on payday or Friday",
        1,
        "times",
        ["Fr"]
      )
    ),
    o(
      "eating at home",
      h("Eat at home", "eat a meal made at home", "at dinner")
    ),
  ],
  "Talk to customers": [
    o(
      "reaching out to new people",
      h(
        "Reach out",
        "contact new people who could buy",
        "before lunch",
        5,
        "reps",
        WEEK
      )
    ),
    o(
      "following up",
      h(
        "Follow up",
        "follow up with people who went quiet",
        "after lunch",
        3,
        "reps",
        WEEK
      )
    ),
    o(
      "asking for the sale",
      h(
        "Ask for the sale",
        "ask one person to buy",
        "during the workday",
        1,
        "times",
        WEEK
      )
    ),
  ],
  "Finish and publish": [
    o(
      "publishing on time",
      h("Publish", "publish the finished piece", "on Friday", 1, "times", [
        "Fr",
      ])
    ),
    o(
      "finishing before starting something new",
      h(
        "Finish one part",
        "finish one part and call it done",
        "at the end of my session",
        1,
        "times",
        WEEK
      )
    ),
  ],
  "Write every day": [
    o(
      "writing before anything else",
      h("Daily words", "write new words", "before anything else", 30, "minutes")
    ),
    o(
      "getting through the middle",
      h("Leave a note", "write down what comes next", "when I finish writing")
    ),
  ],
  "Move it forward daily": [
    o(
      "the one task that matters most",
      h(
        "Most important task",
        "finish the task that moves us closest",
        "before I open messages",
        1,
        "times",
        WEEK
      )
    ),
    o(
      "talking to the people who'll use it",
      h(
        "Talk to a user",
        "ask one person what they think of it",
        "after lunch",
        1,
        "times",
        ["Tu", "Th"]
      )
    ),
    o(
      "finishing before starting something new",
      h(
        "Finish one thing",
        "finish something before I start anything new",
        "at the end of the day",
        1,
        "times",
        WEEK
      )
    ),
  ],
  "Spend real time together": [
    o(
      "dinner",
      h(
        "Eat together",
        "sit down and eat with everyone",
        "at dinner",
        1,
        "times",
        WEEK
      )
    ),
    o(
      "planning ahead",
      h(
        "Plan the next one",
        "agree on when we're next together",
        "on Sunday",
        1,
        "times",
        ["Su"]
      )
    ),
    o(
      "really listening",
      h("Real question", "ask someone a real question and listen", "at dinner")
    ),
  ],
  "Take back our time": [
    o(
      "nights",
      h(
        "Phone sleeps elsewhere",
        "charge my phone outside my bedroom",
        "before bed"
      )
    ),
    o(
      "mornings",
      h(
        "Phone-free morning",
        "keep my phone off",
        "for the first thirty minutes of the day"
      )
    ),
    o(
      "boredom",
      h(
        "Do something else",
        "do something with my hands",
        "when I reach for my phone"
      )
    ),
  ],
  "Have something better ready": [
    o(
      "afternoons",
      h("Pack a snack", "pack something I like", "in the morning")
    ),
    o(
      "weekends",
      h(
        "Buy the swap",
        "have something else I like at home",
        "on Friday",
        1,
        "times",
        ["Fr"]
      )
    ),
    o("late nights", h("Kitchen closed", "brush my teeth", "after dinner")),
  ],
  "Replace it with something better": [
    o(
      "mornings",
      h(
        "New first ten minutes",
        "go outside",
        "right after I wake up",
        10,
        "minutes"
      )
    ),
    o(
      "time with friends who do it",
      h(
        "Plan something else",
        "plan something to do that isn't that",
        "before I see them"
      )
    ),
    o(
      "the drive home",
      h("Call someone", "call or voice-message someone", "on the way home")
    ),
  ],
  "Do the work": [
    o("getting started", FIVE("at my set time")),
    o(
      "finishing what we start",
      h(
        "Finish one thing",
        "finish one part before I start another",
        "at the end of my session"
      )
    ),
  ],
};
// Why it matters, written for the kind of goal so the reason always points back up the ladder.
const WHY = {
  race: {
    core: [
      "the last part of the race is built in training",
      "we can't fake fitness on the day",
      "it's the part most people skip",
    ],
    strong: [
      "an injury would end this",
      "the race is decided when we're tired",
    ],
    rest: ["tired legs can't do the next session", "we've burned out before"],
    show: [
      "race day might feel just like that",
      "those are the days we usually lose",
      "one skipped day turns into a skipped week",
    ],
    calm: ["a bad start ruins the end", "nerves waste energy we need later"],
    time: [
      "we can't cram missed training in later",
      "training has to survive a busy week",
    ],
  },
  season: {
    core: [
      "close games come down to it",
      "it's what lost us games last season",
      "it's the one thing we fully control",
    ],
    strong: ["games are decided late", "we need everyone healthy at the end"],
    rest: ["we fade late in games", "the season is long and we need everyone"],
    show: [
      "those practices decide the close games",
      "the other team is practicing that day too",
    ],
    each: [
      "we can't win with half a team",
      "we play the way we treat each other",
    ],
    calm: [
      "one mistake turns into three",
      "big games go to the team that settles first",
    ],
  },
  fit: {
    core: [
      "we only get stronger from what we actually do",
      "it's why we stopped last time",
    ],
    show: [
      "one skipped day turns into a skipped week",
      "those are the days we usually quit",
    ],
    rest: [
      "we get stronger while we rest",
      "sore and tired turns into skipped",
    ],
    time: [
      "it only works if it survives a busy week",
      "there's never going to be a perfect week",
    ],
    each: ["we go when someone is waiting for us", "it's easier to quit alone"],
  },
  learn: {
    core: [
      "it's the part we avoid",
      "a little every day sticks better than one long night",
      "it's where we lose the most",
    ],
    focus: [
      "an hour with a phone nearby isn't an hour",
      "half-focused time doesn't stick",
    ],
    time: ["we can't cram this at the end", "skipped days add up fast"],
    show: [
      "the hard days are where we fall behind",
      "that's usually where we quit",
    ],
    calm: ["knowing it isn't enough if we freeze", "it has to work on the day"],
    next: ["deciding what to do eats the time to do it"],
  },
  money: {
    core: [
      "small amounts add up to the whole goal",
      "we can't fix what we don't look at",
    ],
    buy: [
      "every impulse buy pushes the date back",
      "we already promised that money to the goal",
    ],
    each: [
      "it's easier to say no together",
      "one person spending undoes everyone's work",
    ],
    show: ["one loose week undoes a good month"],
    next: ["busy work doesn't raise money, asking does"],
  },
  build: {
    core: ["it's what gets us to the finish", "everything else can wait"],
    next: [
      "busy days feel good and move nothing",
      "waiting on each other costs us days",
    ],
    focus: [
      "real progress needs a clear hour",
      "half-focused work gets done twice",
    ],
    time: ["the day job will always win if we let it", "the date won't move"],
    show: ["momentum is hard to restart", "that's where most projects die"],
    each: ["one person stalling stalls everyone"],
  },
  people: {
    core: [
      "time together doesn't happen by accident",
      "we don't get these years back",
    ],
    focus: [
      "being in the same room isn't the same as being together",
      "people remember who paid attention",
    ],
    time: [
      "if we wait for a free week it won't happen",
      "the people we love get what's left over",
    ],
    each: ["small gaps turn into long ones"],
  },
  quit: {
    core: [
      "that's when we've gone back before",
      "we need something to go toward",
    ],
    crave: [
      "that's when we've gone back before",
      "a craving passes if we get through it",
    ],
    each: ["it's easier to quit together", "a slip we hide turns into two"],
    rest: ["we give in when we're worn out"],
    show: ["one bad day shouldn't end it"],
  },
  other: {
    core: ["nothing else moves without it", "it's the part we usually skip"],
    show: [
      "one skipped day turns into a skipped week",
      "that's usually where we quit",
    ],
    time: ["it won't fit unless we make it fit"],
    next: ["deciding what to do eats the time to do it"],
    each: ["we can't do this with half the group"],
    focus: ["half-focused time doesn't count"],
  },
};

// Runners do runs, swimmers do swims.
const training = (n) => [
  o(
    "the long " + n,
    h(
      "The long " + n,
      "do the long " + n + " on our plan",
      "on the weekend",
      1,
      "times",
      ["Sa"]
    )
  ),
  o(
    "the weekday " + n + "s nobody sees",
    h(
      "Weekday " + n,
      "do the " + n + " on our plan",
      "at my set training time",
      1,
      "times",
      ["Tu", "Th"]
    )
  ),
  o(
    "keeping easy days easy",
    h("Easy means easy", "go slow enough to talk", "on easy days", 1, "times", [
      "We",
      "Su",
    ])
  ),
];

export function digFor(type, goalPart, need, noun) {
  const base =
    need === "core"
      ? type === "quit"
        ? QUIT_CORE
        : ASK.core
      : type === "people" && need === "focus"
      ? TOGETHER
      : ASK[need];
  let options;
  if (need === "core")
    options =
      noun && noun !== "training" && noun !== "session"
        ? training(noun)
        : PARTS[goalPart] || PARTS["Do the work"];
  else if (need === "show")
    options = [
      ...(["race", "season", "fit"].includes(type)
        ? MOMENTS["show.out"]
        : ["learn", "build"].includes(type)
        ? MOMENTS["show.desk"]
        : type === "money"
        ? MOMENTS["show.money"]
        : []),
      ...MOMENTS.show,
    ].slice(0, 4);
  else if (need === "each" && type !== "season")
    options = MOMENTS["each.other"];
  else options = MOMENTS[need + "." + type] || MOMENTS[need] || [];
  const asking = need === "core" && goalPart === "Ask people to give";
  return {
    ...base,
    options,
    whys: asking
      ? ["people give when they're asked", "most yeses take a second ask"]
      : (WHY[type] || WHY.other)[need] || [],
  };
}

// "Hard things" is not an answer. A real one names a time, a place, or what actually happens.
const EMPTY =
  /^(it'?s |it is |we'?re |things (are|get) |stuff is |life is |it gets )?(too |really |very |so )?(hard|tough|difficult|bad|rough|challenging|tired|busy|hard things|hard stuff|everything|anything|always|sometimes|idk|i don'?t know|stuff|things|work|life|training|practice|it)\.?$/i;
export function vague(x, need) {
  const s = x.trim();
  if (!s) return "";
  if (EMPTY.test(s))
    return need === "core"
      ? "Name the exact part. Which session, topic or moment?"
      : "Too general. Picture the last time it happened. Where were you, and what was going on?";
  if (need !== "core" && s.split(/\s+/).length < 3)
    return "Say a little more. When or where does that happen?";
  return "";
}
const EMPTY_WHY =
  /^(because )?(it'?s |it is |it )?(important|matters|good|needed|helpful|idk|i don'?t know|to (win|get better|improve|succeed)|we (need|have) to|so we can win)\.?$/i;
export function vagueWhy(s) {
  return s.trim() && EMPTY_WHY.test(s.trim())
    ? "What happens to the goal if you don't do this?"
    : "";
}
const tidy = (s) => {
  const t = String(s || "")
    .trim()
    .replace(/[.\s]+$/, "")
    .replace(/^(when|because|that|it's hardest when)\s+/i, "");
  return /^(I|I'\w+)\b/.test(t) ? t : t.slice(0, 1).toLowerCase() + t.slice(1);
};
export const because = tidy;
export function statement(who, ask, x) {
  return "We are " + who + " who " + ask.who.replace("{x}", tidy(x));
}
// A habit for a moment the captain wrote themselves: same idea, but set off by their own words.
export function ownHabit(fallback, need, x) {
  if (need === "core") return { ...fallback, days: [...fallback.days] };
  return {
    ...fallback,
    days: [...EVERY],
    when: ("when " + tidy(x)).slice(0, 80),
  };
}
