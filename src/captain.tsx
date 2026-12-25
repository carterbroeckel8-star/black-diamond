// @ts-nocheck
// Captain-led setup: the goal and its end date, then who the group must become, then the
// habits that prove it. Members read the finished map and commit to it.
import { useState, useEffect, useRef } from "react";

export const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const KINDS = {
  Team: "team",
  Club: "club",
  Family: "family",
  "Work crew": "crew",
  "Study group": "study group",
  Friends: "group",
};
const UNITS = ["times", "minutes", "reps", "pages", "steps"];
const MAX_IDS = 3;
const MAX_HABITS = 5;
const MAX_PER_ID = 2;

export const CAPTAIN_CSS = `
.cf{position:absolute;inset:0;z-index:96;background:var(--bg);display:flex;flex-direction:column;animation:slideUp .42s cubic-bezier(.32,.72,0,1)}
.cf-top{flex:none;display:flex;align-items:center;justify-content:space-between;min-height:44px;padding:calc(env(safe-area-inset-top) + 10px) 20px 0}
.cf-top button{min-height:44px;border:0;background:none;padding:0;font-size:17px}
.bd .cf-top button{color:var(--blueInk)}
.cf-prog{flex:none;margin:4px 20px 0}
.cf-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:24px 20px 24px}
.cf-foot{flex:none;padding:12px 20px calc(env(safe-area-inset-bottom) + 20px);box-shadow:0 -1px 0 var(--sep)}
.cf h1{margin:4px 0 8px;font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-.02em;text-wrap:balance}
.cf-stage{font-size:15px;font-weight:600;color:var(--blueInk)}
.cf-sub{font-size:16px;line-height:1.45;color:var(--tx2);margin:0 0 24px}
.cf-lab{display:block;font-size:15px;font-weight:600;margin:0 0 8px}
.cf-f{display:block;margin-bottom:20px}
.cf .bd-field{background:var(--card)}
.cf textarea.bd-field{display:block;min-height:112px;padding:14px 16px;line-height:1.4;resize:none}
.cf-chips{display:flex;flex-wrap:wrap;gap:8px}
.cf-chip{min-height:44px;padding:0 16px;border:0;border-radius:22px;background:var(--card);font-size:16px}
.bd .cf-chip[aria-pressed=true]{background:var(--btn);color:var(--btnTx);font-weight:600}
.cf-pick{position:relative;display:flex;gap:14px;align-items:center;width:100%;padding:16px;border:0;border-radius:16px;background:var(--card);text-align:left;margin-bottom:10px;box-shadow:inset 0 0 0 0 var(--blue)}
.cf-pick[aria-pressed=true]{background:var(--blueTint)}
.cf-tick{flex:none;width:26px;height:26px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--sep);display:flex;align-items:center;justify-content:center;color:transparent}
[aria-pressed=true]>.cf-tick{background:var(--blue);box-shadow:none;color:var(--onBlue)}
.cf-add{display:flex;gap:8px;margin-top:16px}
.cf-add .bd-tint{width:auto;flex:none;padding:0 18px}
.cf-note{font-size:15px;color:var(--tx2);margin:12px 0 0}
.cf-days{display:flex;justify-content:space-between}
.cf-days button{width:44px;height:44px;border:0;border-radius:50%;background:var(--card);font-size:15px;font-weight:600;padding:0}
.bd .cf-days button[aria-pressed=true]{background:var(--btn);color:var(--btnTx)}
.cf-count{display:flex;align-items:center;gap:16px;margin-bottom:14px}
.cf-count button{width:44px;height:44px;border:0;border-radius:50%;background:var(--card);font-size:24px;line-height:1}
.cf-count output{min-width:56px;text-align:center;font-size:34px;font-weight:700;letter-spacing:-.02em}
.cf-goal{padding:20px}
.cf-goal b{display:block;font-size:26px;line-height:1.2;letter-spacing:-.02em;font-weight:700;margin-top:4px;overflow-wrap:anywhere}
.cf-id{margin-top:28px}
.cf-id h2{margin:0 4px 10px;font-size:20px;line-height:1.25;font-weight:700;letter-spacing:-.01em;overflow-wrap:anywhere}
.cf-idh{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.cf-edit{flex:none;border:0;background:none;padding:6px 4px;font-size:16px}
.bd .cf-edit{color:var(--blueInk)}
.cf-hold{position:relative;overflow:hidden;width:100%;min-height:54px;border:0;border-radius:16px;background:var(--btn);font-size:17px;font-weight:600;touch-action:none}
.bd .cf-hold{color:var(--btnTx)}
.cf-hold:disabled{opacity:.4}
.cf-hold i{position:absolute;inset:0;background:var(--blue);transform:scaleX(0);transform-origin:left;transition:transform .2s ease-out}
.cf-hold.on i{transform:scaleX(1);transition:transform .9s linear}
.cf-hold.on span{color:var(--onBlue)}
.cf-hold span{position:relative}
.cf-chg{margin:0 0 20px}
.cf-chg p{margin:6px 0 0;font-size:16px;line-height:1.4;overflow-wrap:anywhere}
.cf-chg s{color:var(--tx2)}
@media (prefers-reduced-motion:reduce){.bd .cf-hold i{transition:none!important}.bd .cf-hold.on{opacity:.7}}
`;

/* ---------- helpers ---------- */
const low = (s) =>
  String(s || "")
    .trim()
    .toLowerCase();
export const amount = (h) => {
  const n = Number(h.count) || 1;
  if (n === 1 && h.unit === "times") return "";
  return n + " " + (n === 1 ? String(h.unit).replace(/s$/, "") : h.unit);
};
export const daysText = (d) =>
  !d || !d.length || d.length === 7
    ? "Every day"
    : DOW.filter((x) => d.includes(x)).join(", ");
export const iso = (d) =>
  d.getFullYear() +
  "-" +
  String(d.getMonth() + 1).padStart(2, "0") +
  "-" +
  String(d.getDate()).padStart(2, "0");
const toDate = (s) => {
  const [y, m, d] = String(s).split("-").map(Number);
  return new Date(y, m - 1, d);
};
const plusDays = (s, n) => {
  const d = toDate(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
const daysFrom = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
export const dateText = (s) =>
  toDate(s).toLocaleDateString("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
// Where the squad is in its timeline. Day 1 is the day the captain shared it.
export function timeline(row) {
  const today = iso(new Date());
  const end = row.map.end || plusDays(row.starts_on, 179);
  const total = daysFrom(row.starts_on, end) + 1;
  const day = Math.max(1, Math.min(total, daysFrom(row.starts_on, today) + 1));
  return { day, total, end, over: today > end };
}
const line = (h) =>
  [h.when, amount(h), daysText(h.days)].filter(Boolean).join(" · ");

// Mirrors map_promise() in the database: only these parts need a recommit.
const promise = (m) =>
  JSON.stringify([
    low(m.goal),
    m.end,
    m.identities
      .map((i) =>
        JSON.stringify([
          low(i.text),
          i.habits
            .map((h) =>
              JSON.stringify([
                low(h.name),
                low(h.action),
                Number(h.count),
                h.unit,
              ])
            )
            .sort(),
        ])
      )
      .sort(),
  ]);

export function changes(was, now) {
  const flat = (m) => [
    ["goal", m.goal],
    ...(m.end ? [["end date", dateText(m.end)]] : []),
    ...m.identities.flatMap((i) => [
      ["identity", i.text],
      ...i.habits.map((h) => [
        "habit",
        h.name + ": " + h.action + (amount(h) ? ", " + amount(h) : ""),
      ]),
    ]),
  ];
  const a = flat(was);
  const b = flat(now);
  const key = (x) => low(x.join("|"));
  const A = a.map(key);
  const B = b.map(key);
  return {
    added: b.filter((x) => !A.includes(key(x))),
    gone: a.filter((x) => !B.includes(key(x))),
  };
}
/* ---------- idea library ----------
   [trait, why it matters, words that suggest it, habits: [name, action, when, count, unit]] */
const LIB = [
  [
    "does the work on the days we don't feel like it",
    "Goals are lost on ordinary days.",
    /disciplin|consisten|lazy|quit|motivat|excuse|every day|skip/,
    [
      [
        "Plan tomorrow",
        "write down tomorrow's one priority",
        "before bed",
        1,
        "times",
      ],
      [
        "Start on time",
        "start my first task when I said I would",
        "when the day begins",
        1,
        "times",
      ],
      [
        "Phone in another room",
        "work with my phone in another room",
        "at my first work block",
        25,
        "minutes",
      ],
    ],
  ],
  [
    "prepares before it matters",
    "Big days are usually decided the week before.",
    /prepar|plan|ready|early|exam|final|test|game|match|championship|launch|deadline/,
    [
      [
        "Ten-minute prep",
        "get ready for the next session or task",
        "the evening before",
        10,
        "minutes",
      ],
      [
        "Pack ahead",
        "set out everything I need for tomorrow",
        "after dinner",
        1,
        "times",
      ],
      [
        "Read the plan",
        "read what we're working on this week",
        "at breakfast",
        5,
        "minutes",
      ],
    ],
  ],
  [
    "recovers like it's part of the job",
    "A tired group fades at the end.",
    /recover|sleep|tired|injur|energy|strong|late|finish|rest|season|championship|fit|train|sport|run|game/,
    [
      [
        "Lights out on time",
        "be in bed at the time I set",
        "at night",
        1,
        "times",
      ],
      ["Stretch", "stretch or foam roll", "after dinner", 10, "minutes"],
      [
        "Water first",
        "drink a full glass of water",
        "when I wake up",
        1,
        "times",
      ],
    ],
  ],
  [
    "shows up for each other",
    "People keep promises they make out loud.",
    /together|each other|trust|support|team|family|friend|communicat|fight|bond|accountab/,
    [
      [
        "Check on one person",
        "message one person in the group",
        "at lunch",
        1,
        "times",
      ],
      [
        "Say it out loud",
        "post what I finished today",
        "at the end of the day",
        1,
        "times",
      ],
      [
        "Thank someone",
        "thank one person for something specific",
        "before bed",
        1,
        "times",
      ],
    ],
  ],
  [
    "gets better at the hard parts",
    "The skill you avoid is the one holding you back.",
    /skill|better|improv|practi|technique|weak|learn|championship|win|compete/,
    [
      [
        "Practice the weak spot",
        "practice the skill I avoid",
        "before anything fun",
        10,
        "minutes",
      ],
      [
        "Write the lesson",
        "write one thing I'd do differently",
        "at the end of the day",
        1,
        "times",
      ],
      [
        "Watch and learn",
        "study someone who does this well",
        "after dinner",
        10,
        "minutes",
      ],
    ],
  ],
  [
    "studies a little every day",
    "Short and daily beats long and late.",
    /stud|exam|final|class|grade|gpa|school|homework|learn|pass|course|cert/,
    [
      [
        "Daily review",
        "review today's notes",
        "after my last class",
        15,
        "minutes",
      ],
      [
        "Practice questions",
        "answer practice questions without notes",
        "before dinner",
        5,
        "reps",
      ],
      [
        "Teach it",
        "explain one idea in my own words",
        "in the evening",
        1,
        "times",
      ],
    ],
  ],
  [
    "knows where its money goes",
    "You can't change what you don't look at.",
    /money|debt|\$|save|saving|budget|spend|pay off|financ|house|vacation/,
    [
      [
        "Write down spending",
        "write down everything I spent today",
        "after dinner",
        1,
        "times",
      ],
      [
        "Wait a day",
        "wait a day before buying anything extra",
        "when I want to buy something",
        1,
        "times",
      ],
      ["Eat at home", "eat a meal made at home", "at dinner", 1, "times"],
    ],
  ],
  [
    "looks after its health",
    "Everything else runs on it.",
    /health|weight|fit|run|marathon|5k|walk|active|gym|eat|food|cook/,
    [
      ["Move every day", "go for a walk", "after lunch", 15, "minutes"],
      ["Add a vegetable", "eat a vegetable", "at dinner", 1, "times"],
      [
        "Screens down early",
        "put screens away",
        "thirty minutes before bed",
        1,
        "times",
      ],
    ],
  ],
  [
    "finishes what it starts",
    "Momentum comes from done, not from busy.",
    /finish|launch|ship|project|build|business|client|sales|revenue|work|deadline|product/,
    [
      [
        "One thing done",
        "finish my most important task",
        "before I open messages",
        1,
        "times",
      ],
      [
        "Clear the deck",
        "close or schedule every open task",
        "at the end of the workday",
        10,
        "minutes",
      ],
      [
        "Share progress",
        "tell the group what moved today",
        "before I sign off",
        1,
        "times",
      ],
    ],
  ],
  [
    "is fully present",
    "Attention is what people remember.",
    /present|phone|screen|scroll|distract|focus|attention|time together|family/,
    [
      [
        "Phone-free meal",
        "eat with my phone out of reach",
        "at dinner",
        1,
        "times",
      ],
      [
        "Real conversation",
        "ask someone a question and listen",
        "in the evening",
        1,
        "times",
      ],
      [
        "Quiet start",
        "keep my phone off",
        "for the first thirty minutes of the day",
        1,
        "times",
      ],
    ],
  ],
];
const KIND_HINT = {
  Team: "team train season",
  Club: "together practice",
  Family: "family together present",
  "Work crew": "work project finish",
  "Study group": "study exam learn",
  Friends: "friend together accountab",
};
function ideas(kind, goal, look) {
  const said = low(goal + " " + look);
  const hint = KIND_HINT[kind] || "";
  const hits = (re, s) => (s.match(new RegExp(re.source, "g")) || []).length;
  return LIB.map((l, i) => ({
    l,
    i,
    n: hits(l[2], said) * 3 + hits(l[2], hint),
  }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .map(({ l }) => ({
      text: "We are a " + KINDS[kind] + " that " + l[0],
      why: l[1],
      on: false,
    }));
}
function habitIdeas(text) {
  const own = LIB.find((l) => low(text).endsWith(low(l[0])));
  const src =
    own ||
    LIB.map((l) => [
      l,
      (low(text).match(new RegExp(l[2].source, "g")) || []).length,
    ]).sort((a, b) => b[1] - a[1])[0][0];
  return src[3].map((a) => ({
    name: a[0],
    action: a[1],
    when: a[2],
    count: a[3],
    unit: a[4],
    days: [...DOW],
    time: "",
    on: false,
  }));
}

const Check = () => (
  <span className="cf-tick">
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 12.500l4 4 8-9" />
    </svg>
  </span>
);
function Pick({ on, title, sub, onClick }) {
  return (
    <button
      type="button"
      className="cf-pick"
      aria-pressed={on}
      onClick={onClick}
    >
      <Check />
      <span style={{ minWidth: 0 }}>
        <span className="bd-name" style={{ display: "block" }}>
          {title}
        </span>
        {sub ? (
          <span className="bd-sub" style={{ display: "block", fontSize: 15 }}>
            {sub}
          </span>
        ) : null}
      </span>
    </button>
  );
}
function AddOwn({ label, placeholder, max, onAdd }) {
  const [v, setV] = useState("");
  const add = () => {
    if (!v.trim()) return;
    onAdd(v.trim());
    setV("");
  };
  return (
    <form
      className="cf-add"
      onSubmit={(e) => {
        e.preventDefault();
        add();
      }}
    >
      <input
        className="bd-field"
        aria-label={label}
        placeholder={placeholder}
        maxLength={max}
        value={v}
        onChange={(e) => setV(e.target.value)}
      />
      <button className="bd-tint" disabled={!v.trim()}>
        Add
      </button>
    </form>
  );
}

/* ---------- the map everyone reads ---------- */
export function MapView({ map, onEdit }) {
  return (
    <>
      <div className="bd-card cf-goal">
        <div className="cf-idh">
          <span style={{ fontSize: 15, color: "var(--tx2)" }}>
            {map.end ? "Our goal, by " + dateText(map.end) : "Our goal"}
          </span>
          {onEdit ? (
            <button
              className="cf-edit"
              aria-label="Edit goal"
              onClick={() => onEdit("goal")}
            >
              Edit
            </button>
          ) : null}
        </div>
        <b>{map.goal}</b>
      </div>
      {map.identities.map((i) => (
        <section className="cf-id" key={i.text}>
          <div className="cf-idh">
            <h2>{i.text}</h2>
            {onEdit ? (
              <button
                className="cf-edit"
                aria-label={"Edit habits for " + i.text}
                onClick={() => onEdit("habits", i.text)}
              >
                Edit
              </button>
            ) : null}
          </div>
          <div className="bd-list">
            {i.habits.map((h, n) => {
              const inner = (
                <span style={{ minWidth: 0 }}>
                  <span className="bd-name" style={{ display: "block" }}>
                    {h.name}
                  </span>
                  <span
                    className="bd-sub"
                    style={{ display: "block", color: "var(--tx)" }}
                  >
                    I will {h.action}
                  </span>
                  <span className="bd-sub" style={{ display: "block" }}>
                    {line(h)}
                  </span>
                </span>
              );
              return onEdit ? (
                <button
                  className="bd-row"
                  key={n}
                  aria-label={"Edit " + h.name}
                  onClick={() => onEdit("habit", i.text, n)}
                >
                  {inner}
                </button>
              ) : (
                <div className="bd-row" key={n}>
                  {inner}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}

/* ---------- how long ---------- */
const SPANS = [
  [30, "30 days"],
  [60, "60 days"],
  [90, "90 days"],
  [180, "6 months"],
  [365, "1 year"],
];
export function Timeline({ from, today, span, end, ok, onChange }) {
  const custom = !span;
  return (
    <div className="cf-f">
      <span className="cf-lab">How long?</span>
      <div className="cf-chips">
        {SPANS.filter(
          ([n]) => daysFrom(today, plusDays(from, n - 1)) >= 6 || span === n
        ).map(([n, l]) => (
          <button
            key={n}
            className="cf-chip"
            aria-pressed={span === n}
            onClick={() => onChange(n, "")}
          >
            {l}
          </button>
        ))}
        <button
          className="cf-chip"
          aria-pressed={custom}
          onClick={() => !custom && onChange(null, end)}
        >
          Pick a date
        </button>
      </div>
      {custom ? (
        <input
          type="date"
          className="bd-field"
          aria-label="End date"
          style={{ marginTop: 12 }}
          min={plusDays(today, 6)}
          max={plusDays(today, 730)}
          value={end}
          onChange={(e) => onChange(null, e.target.value)}
        />
      ) : null}
      <p className="cf-note">
        {!ok
          ? "Pick a date from one week to two years from now."
          : custom
          ? "That's " + (daysFrom(from, end) + 1) + " days in total."
          : "Ends " +
            dateText(end) +
            ". If you have a race, exam or final, pick that date."}
      </p>
    </div>
  );
}

/* ---------- captain setup ---------- */
function startState(row) {
  const map = row && row.map;
  if (!map)
    return {
      kind: "Team",
      span: 90,
      end: "",
      goal: "",
      look: "",
      ids: [],
      hab: {},
      seed: "",
      at: 0,
      editing: false,
    };
  const hab = {};
  map.identities.forEach((i) => {
    hab[i.text] = [
      ...i.habits.map((h) => ({
        ...h,
        days: [...h.days],
        on: true,
        shaped: true,
      })),
      ...habitIdeas(i.text).filter(
        (x) => !i.habits.some((h) => low(h.name) === low(x.name))
      ),
    ];
  });
  const t = timeline(row);
  return {
    kind: map.kind || "Team",
    // A finished goal needs a new end date; a running one keeps its own.
    span: t.over ? 90 : null,
    end: t.over ? "" : t.end,
    goal: map.goal,
    look: map.look || "",
    ids: map.identities.map((i) => ({
      text: i.text,
      why: i.why || "",
      on: true,
    })),
    hab,
    seed: "",
    at: -1,
    editing: true,
  };
}

export function CaptainSetup({
  squadId,
  squadName,
  current,
  hasOldHabits,
  onPublish,
  onClose,
}) {
  const KEY = "bd_draft_" + squadId;
  const [S, set] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d && d.base === (current ? current.updated_at : ""))
        return { span: 90, end: "", ...d.S };
    } catch (e) {}
    return startState(current);
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const body = useRef(null);
  useEffect(() => {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({ base: current ? current.updated_at : "", S })
      );
    } catch (e) {}
  }, [S]);
  const up = (patch) => {
    setMsg("");
    set((s) => ({ ...s, ...patch }));
  };

  const ids = S.ids.filter((i) => i.on);
  const on = (t) => (S.hab[t] || []).filter((h) => h.on);
  const total = ids.reduce((n, i) => n + on(i.text).length, 0);
  const steps = [{ t: "goal" }, { t: "look" }, { t: "ids" }];
  ids.forEach((i) => steps.push({ t: "habits", id: i.text }));
  ids.forEach((i) =>
    (S.hab[i.text] || []).forEach(
      (h, n) => h.on && steps.push({ t: "shape", id: i.text, n })
    )
  );
  steps.push({ t: "map" });
  const last = steps.length - 1;
  const at = S.at < 0 ? last : Math.min(S.at, last);
  const st = steps[at];

  const today = iso(new Date());
  const running = current && !timeline(current).over;
  // Lengths count from the day the goal started, or from today for a new one.
  const from = running ? current.starts_on : today;
  const end = S.span ? plusDays(from, S.span - 1) : S.end;
  const endOk =
    !!end &&
    ((running && end === timeline(current).end) ||
      (daysFrom(today, end) >= 6 && daysFrom(today, end) <= 730));
  const map = {
    kind: S.kind,
    end,
    goal: S.goal.trim(),
    look: S.look.trim(),
    identities: ids
      .map((i) => ({
        text: i.text,
        why: i.why,
        habits: on(i.text).map(({ on: _, shaped: __, ...h }) => ({
          ...h,
          name: h.name.trim(),
          action: h.action.trim(),
          when: h.when.trim(),
        })),
      }))
      .filter((i) => i.habits.length),
  };
  const good = (h) =>
    !!(h.name.trim() && h.action.trim() && h.when.trim() && h.days.length);
  const ready = (s) =>
    s.t === "goal"
      ? S.goal.trim().length > 3 && endOk
      : s.t === "look"
      ? S.look.trim().length > 3 || S.editing
      : s.t === "ids"
      ? ids.length > 0
      : s.t === "habits"
      ? on(s.id).length > 0
      : s.t === "shape"
      ? good(S.hab[s.id][s.n]) && !!S.hab[s.id][s.n].shaped
      : true;

  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [at, st.t, st.id]);

  const go = (n, patch = {}) => up({ ...patch, at: n });
  const seedIds = () => {
    const seed = [S.kind, S.goal, S.look].join("|");
    if (S.seed === seed && S.ids.length) return {};
    // A reworded goal reorders the ideas but never drops what the captain chose.
    const have = ids.map((i) => i.text);
    return {
      seed,
      ids: [
        ...ids,
        ...ideas(S.kind, S.goal, S.look)
          .filter((i) => !have.includes(i.text))
          .slice(0, 6),
      ],
    };
  };
  const next = () => {
    let patch = {};
    if (st.t === "shape")
      patch.hab = {
        ...S.hab,
        [st.id]: S.hab[st.id].map((h, n) =>
          n === st.n ? { ...h, shaped: true } : h
        ),
      };
    if (st.t === "look") patch = seedIds();
    if (st.t === "ids") {
      patch.hab = { ...S.hab };
      ids.forEach((i) => {
        if (!patch.hab[i.text]) patch.hab[i.text] = habitIdeas(i.text);
      });
    }
    if (S.editing) {
      // Editing: only stop at screens that still need an answer, then come back to the map.
      const n = steps.findIndex((s, i) => i !== at && !ready(s));
      return go(n < 0 ? -1 : n, patch);
    }
    go(at + 1, patch);
  };
  const back = () => (S.editing ? go(-1) : go(at - 1));
  const edit = (what, id, n) => {
    if (what === "goal") return go(0);
    if (what === "ids") return go(2, seedIds());
    if (what === "habits")
      return go(steps.findIndex((s) => s.t === "habits" && s.id === id));
    const real = (S.hab[id] || [])
      .map((h, i) => (h.on ? i : -1))
      .filter((i) => i >= 0)[n];
    go(steps.findIndex((s) => s.t === "shape" && s.id === id && s.n === real));
  };
  const setHab = (id, f) => up({ hab: { ...S.hab, [id]: f(S.hab[id] || []) } });

  const old = current && current.map;
  const major = !!old && promise(map) !== promise(old);
  const slim = (m) =>
    JSON.stringify([
      m.kind,
      m.goal,
      m.end,
      m.look,
      m.identities.map((i) => [
        i.text,
        i.habits.map((h) => [
          h.name,
          h.action,
          h.when,
          h.days,
          Number(h.count),
          h.unit,
          h.time || "",
        ]),
      ]),
    ]);
  const same = !!old && slim(map) === slim(old);
  const done = () => {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
  };
  const publish = async () => {
    if (same) {
      done();
      return onClose();
    }
    const missing = steps.findIndex((s) => !ready(s));
    if (missing >= 0) return go(missing);
    setBusy(true);
    const err = await onPublish({ ...map, today }, major);
    setBusy(false);
    if (err) setMsg(err);
    else done();
  };

  const stage = { goal: 1, look: 2, ids: 2, habits: 3, shape: 4, map: 4 }[st.t];
  const stageName = [
    "The goal",
    "Who you become",
    "The habits",
    "Shape and share",
  ][stage - 1];
  let content;
  let cta = S.editing && st.t !== "map" ? "Done" : "Continue";
  let ok = st.t === "shape" ? good(S.hab[st.id][st.n]) : ready(st);

  if (st.t === "goal")
    content = (
      <>
        <h1>What will you achieve together?</h1>
        <p className="cf-sub">
          Pick the big one. It can depend on things you don't control. The next
          steps are about what you do.
        </p>
        <div className="cf-f">
          <span className="cf-lab">We are a</span>
          <div className="cf-chips">
            {Object.keys(KINDS).map((k) => (
              <button
                key={k}
                className="cf-chip"
                aria-pressed={S.kind === k}
                onClick={() => up({ kind: k })}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <label className="cf-f">
          <span className="cf-lab">Our goal</span>
          <textarea
            className="bd-field"
            maxLength={200}
            value={S.goal}
            placeholder="e.g. win our conference championship"
            onChange={(e) => up({ goal: e.target.value })}
          />
        </label>
        <Timeline
          from={from}
          today={today}
          span={S.span}
          end={end}
          ok={endOk}
          onChange={(span, d) => up({ span, end: d })}
        />
      </>
    );
  else if (st.t === "look")
    content = (
      <>
        <h1>Picture a group that already did it.</h1>
        <p className="cf-sub">
          What do they do that you don't do yet? Be honest. The next ideas are
          picked from what you write here.
        </p>
        <label className="cf-f">
          <span className="cf-lab">What they do differently</span>
          <textarea
            className="bd-field"
            maxLength={400}
            value={S.look}
            placeholder="e.g. nobody skips recovery, and they finish games strong"
            onChange={(e) => up({ look: e.target.value })}
          />
        </label>
      </>
    );
  else if (st.t === "ids")
    content = (
      <>
        <h1>Who do you need to become?</h1>
        <p className="cf-sub">
          Choose up to three. If you can't picture your group saying it out
          loud, skip it or write your own.
        </p>
        {S.ids.map((i) => (
          <Pick
            key={i.text}
            on={i.on}
            title={i.text}
            sub={i.why}
            onClick={() => {
              if (!i.on && ids.length >= MAX_IDS)
                return setMsg(
                  "Three is the limit. Tap one to remove it first."
                );
              up({
                ids: S.ids.map((x) => (x === i ? { ...x, on: !x.on } : x)),
              });
            }}
          />
        ))}
        <AddOwn
          label="Your own identity"
          placeholder={"We are a " + KINDS[S.kind] + " that…"}
          max={140}
          onAdd={(t) => {
            const text = /^we\b/i.test(t)
              ? t
              : "We are a " + KINDS[S.kind] + " that " + t;
            if (S.ids.some((i) => low(i.text) === low(text)))
              return setMsg("That one is already on the list.");
            up({
              ids: [
                ...S.ids,
                { text, why: "Written by you", on: ids.length < MAX_IDS },
              ],
            });
          }}
        />
      </>
    );
  else if (st.t === "habits") {
    const list = S.hab[st.id] || [];
    const n = on(st.id).length;
    const why = () =>
      n >= MAX_PER_ID
        ? "Two per identity is the limit. Tap one to remove it first."
        : total >= MAX_HABITS
        ? "Five habits in total is the limit. More than that and people quit."
        : "";
    content = (
      <>
        <h1>What would prove it?</h1>
        <p className="cf-sub">
          <b style={{ color: "var(--tx)", fontWeight: 600 }}>{st.id}.</b> Choose
          one or two habits. Everyone does the same ones, including you.
        </p>
        {list.map((h, k) => (
          <Pick
            key={k}
            on={h.on}
            title={h.name}
            sub={"I will " + h.action + (h.when ? ", " + h.when : "")}
            onClick={() => {
              if (!h.on && why()) return setMsg(why());
              setHab(st.id, (l) =>
                l.map((x, i) => (i === k ? { ...x, on: !x.on } : x))
              );
            }}
          />
        ))}
        <AddOwn
          label="Your own habit"
          placeholder="I will…"
          max={100}
          onAdd={(t) => {
            const a = t.replace(/^i will /i, "");
            setHab(st.id, (l) => [
              ...l,
              {
                name: (a[0].toUpperCase() + a.slice(1)).slice(0, 40),
                action: a,
                when: "",
                count: 1,
                unit: "times",
                days: [...DOW],
                time: "",
                on: !why(),
              },
            ]);
            if (why()) setMsg(why());
          }}
        />
        {!n && total >= MAX_HABITS ? (
          <p className="cf-note">
            You already have five habits. Go back and remove one, or drop this
            identity.
          </p>
        ) : null}
      </>
    );
  } else if (st.t === "shape") {
    const h = S.hab[st.id][st.n];
    const all = steps.filter((s) => s.t === "shape");
    const upd = (patch) =>
      setHab(st.id, (l) =>
        l.map((x, i) => (i === st.n ? { ...x, ...patch } : x))
      );
    const txt = (label, k, ph, max) => (
      <label className="cf-f">
        <span className="cf-lab">{label}</span>
        <input
          className="bd-field"
          value={h[k]}
          maxLength={max}
          placeholder={ph}
          onChange={(e) => upd({ [k]: e.target.value })}
        />
      </label>
    );
    content = (
      <>
        <h1>Make it specific.</h1>
        <p className="cf-sub">
          {S.editing
            ? ""
            : "Habit " + (all.indexOf(st) + 1) + " of " + all.length + ". "}
          Change anything that doesn't fit your group.
        </p>
        {txt("Name", "name", "e.g. Evening stretch", 40)}
        {txt("I will", "action", "e.g. stretch or foam roll", 140)}
        {txt("When and where", "when", "e.g. after dinner, in my room", 80)}
        <div className="cf-f">
          <span className="cf-lab">Which days</span>
          <div className="cf-days">
            {DOW.map((d) => (
              <button
                key={d}
                aria-pressed={h.days.includes(d)}
                aria-label={d}
                onClick={() =>
                  upd({
                    days: DOW.filter((x) =>
                      x === d ? !h.days.includes(d) : h.days.includes(x)
                    ),
                  })
                }
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className="cf-f">
          <span className="cf-lab">How much each day</span>
          <div className="cf-count">
            <button
              aria-label="Less"
              onClick={() =>
                upd({ count: Math.max(1, h.count - (h.count > 10 ? 5 : 1)) })
              }
            >
              −
            </button>
            <output className="bd-num">{h.count}</output>
            <button
              aria-label="More"
              onClick={() =>
                upd({
                  count: Math.min(9999, h.count + (h.count >= 10 ? 5 : 1)),
                })
              }
            >
              +
            </button>
          </div>
          <div className="cf-chips">
            {UNITS.map((u) => (
              <button
                key={u}
                className="cf-chip"
                aria-pressed={h.unit === u}
                onClick={() => upd({ unit: u })}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
        <div className="bd-card" style={{ fontSize: 16 }}>
          “I will {h.action || "…"}, {h.when || "…"}.”
          <div className="bd-sub">
            Proof that {st.id[0].toLowerCase() + st.id.slice(1)}.
          </div>
        </div>
      </>
    );
  } else {
    cta = busy
      ? "Sharing…"
      : !old
      ? "Share with " + squadName
      : same
      ? "Close"
      : major
      ? "Share and ask for recommits"
      : "Save changes";
    ok = !busy;
    content = (
      <>
        <h1>{!old ? "This is who you're becoming." : "Your map"}</h1>
        <p className="cf-sub">
          {!old
            ? "Read it as if you were joining. Would you commit to this? Tap anything to change it."
            : same
            ? "Tap anything to change it. Your squad sees nothing until you share."
            : major
            ? "This changes what people agreed to, so everyone will be asked to recommit. Streaks and history stay."
            : "Days, times and cues can change without a recommit."}
        </p>
        <MapView map={map} onEdit={edit} />
        <button
          className="bd-tint"
          style={{ marginTop: 28 }}
          onClick={() => edit("ids")}
        >
          Change identities
        </button>
        {!old && hasOldHabits ? (
          <p className="cf-note">
            Sharing replaces the habits your squad has now. Past logs are kept.
          </p>
        ) : null}
      </>
    );
  }

  return (
    <div className="cf" role="dialog" aria-label="Captain setup">
      <div className="cf-top">
        {at > 0 && !(S.editing && st.t === "map") ? (
          <button onClick={back}>‹ Back</button>
        ) : (
          <span />
        )}
        <button onClick={onClose}>
          {S.editing && st.t === "map" ? "Close" : "Finish later"}
        </button>
      </div>
      {!S.editing ? (
        <div className="cf-prog bd-bar">
          <b style={{ width: ((at + 1) / steps.length) * 100 + "%" }} />
        </div>
      ) : null}
      <div className="cf-body" ref={body}>
        {!S.editing ? <div className="cf-stage">{stageName}</div> : null}
        {content}
      </div>
      <div className="cf-foot">
        {msg ? (
          <p
            className="cf-note"
            role="alert"
            style={{ margin: "0 0 12px", color: "var(--tx)" }}
          >
            {msg}
          </p>
        ) : null}
        <button
          className="bd-cta"
          disabled={!ok}
          onClick={st.t === "map" ? publish : next}
        >
          {cta}
        </button>
      </div>
    </div>
  );
}

/* ---------- member commit ---------- */
function HoldButton({ label, disabled, onDone }) {
  const [on, setOn] = useState(false);
  const t = useRef(null);
  useEffect(() => () => clearTimeout(t.current), []);
  const start = () => {
    if (disabled) return;
    setOn(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => {
      setOn(false);
      if (navigator.vibrate) navigator.vibrate(18);
      onDone();
    }, 900);
  };
  const stop = () => {
    setOn(false);
    clearTimeout(t.current);
  };
  return (
    <button
      className={"cf-hold" + (on ? " on" : "")}
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        if (e.detail === 0 && !disabled) onDone();
      }}
    >
      <i />
      <span>{label}</span>
    </button>
  );
}

export function CommitScreen({ row, mine, onCommit, onClose }) {
  const { map, version } = row;
  const [focus, setFocus] = useState(
    map.identities.length === 1 ? map.identities[0].text : ""
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const again = !!mine;
  const isIn = again && mine.version === version;
  const diff =
    again && !isIn && mine.snapshot ? changes(mine.snapshot, map) : null;
  useEffect(() => {
    if (focus && !map.identities.some((i) => i.text === focus)) setFocus("");
  }, [version]);
  const commit = async () => {
    setBusy(true);
    const err = await onCommit(version, focus);
    setBusy(false);
    if (err) setMsg(err);
  };
  return (
    <div className="cf" role="dialog" aria-label="Your squad's map">
      <div className="cf-top">
        <span />
        <button onClick={onClose}>{isIn ? "Close" : "Not yet"}</button>
      </div>
      <div className="cf-body">
        <h1>
          {isIn
            ? "Our map"
            : again
            ? "The map changed."
            : "Here's what your squad is building."}
        </h1>
        <p className="cf-sub">
          {isIn
            ? mine.focus
              ? "Your focus: " + mine.focus + "."
              : "You're committed to this."
            : again
            ? "Your captain updated it. Your streaks and history stay."
            : "Your captain set this and is doing it too. Read it before you say yes."}
        </p>
        {diff && (diff.added.length || diff.gone.length) ? (
          <div className="bd-card cf-chg">
            <b>What changed</b>
            {diff.added.map((x, i) => (
              <p key={"a" + i}>
                New {x[0]}: {x[1]}
              </p>
            ))}
            {diff.gone.map((x, i) => (
              <p key={"g" + i}>
                <s>{x[1]}</s>
              </p>
            ))}
          </div>
        ) : null}
        <MapView map={map} />
        {!isIn && map.identities.length > 1 ? (
          <div style={{ marginTop: 32 }}>
            <h2
              style={{
                fontSize: 20,
                margin: "0 4px 12px",
                letterSpacing: "-.01em",
              }}
            >
              Which one do you need to work on most?
            </h2>
            {map.identities.map((i) => (
              <Pick
                key={i.text}
                on={focus === i.text}
                title={i.text}
                onClick={() => setFocus(i.text)}
              />
            ))}
          </div>
        ) : null}
      </div>
      {!isIn ? (
        <div className="cf-foot">
          {msg ? (
            <p
              className="cf-note"
              role="alert"
              style={{ margin: "0 0 12px", color: "var(--tx)" }}
            >
              {msg}
            </p>
          ) : null}
          <HoldButton
            disabled={!focus || busy}
            label={
              busy
                ? "Saving…"
                : !focus
                ? "Choose your focus to commit"
                : again
                ? "Hold to recommit"
                : "Hold to commit"
            }
            onDone={commit}
          />
        </div>
      ) : null}
    </div>
  );
}

/* ---------- cards on Today and Squad ---------- */
export function TodayCard({ state, onOpen }) {
  const c = {
    setup: [
      "Set your squad's goal",
      "Pick the goal, who you need to become, and the habits that prove it. Your squad commits to what you share.",
      "Start setup",
    ],
    commit: [
      "Your squad's map is ready",
      "Read what you're all building and say you're in.",
      "See the map",
    ],
    ended: [
      "Your time is up",
      "The end date on your goal has passed. Look at how it went with your squad, then set the next one.",
      "Set the next goal",
    ],
    recommit: [
      "The map changed",
      "You can keep logging. Read what's new and recommit.",
      "See what changed",
    ],
  }[state];
  if (!c) return null;
  return (
    <section className="bd-card" style={{ marginTop: 20 }}>
      <div className="bd-name">{c[0]}</div>
      <div className="bd-sub" style={{ fontSize: 15, margin: "4px 0 14px" }}>
        {c[1]}
      </div>
      <button className="bd-tint" onClick={onOpen}>
        {c[2]}
      </button>
    </section>
  );
}
export function GoalCard({ row, isCaptain, members, commits, onOpen, onEdit }) {
  const { day, total, end, over } = timeline(row);
  const inn = (m) =>
    commits.some((c) => c.user_id === m.id && c.version === row.version);
  const was = (m) => commits.some((c) => c.user_id === m.id);
  const list = [...members].sort((a, b) => Number(inn(b)) - Number(inn(a)));
  return (
    <>
      <section className="bd-card" style={{ marginTop: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 15,
            color: "var(--tx2)",
          }}
        >
          <span>Our goal</span>
          <span className="bd-num">
            {over ? "Ended " + dateText(end) : "Day " + day + " of " + total}
          </span>
        </div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: "-.01em",
            margin: "4px 0 14px",
            overflowWrap: "anywhere",
          }}
        >
          {row.map.goal}
        </div>
        <div className="bd-bar" style={{ height: 6 }}>
          <b style={{ width: (over ? 1 : day / total) * 100 + "%" }} />
        </div>
        <button
          className="bd-tint"
          style={{ marginTop: 18 }}
          onClick={isCaptain ? onEdit : onOpen}
        >
          {isCaptain
            ? over
              ? "Set the next goal"
              : "View or change the map"
            : "See the map"}
        </button>
      </section>
      <div className="bd-sec">
        <h2>Who's in</h2>
        <span className="bd-num">
          {list.filter(inn).length} of {list.length}
        </span>
      </div>
      <div className="bd-list">
        {list.map((m) => (
          <div
            className="bd-row"
            key={m.id}
            style={{ minHeight: 52, justifyContent: "space-between" }}
          >
            <span style={{ fontWeight: 600 }}>
              {m.name}
              {m.isYou ? " (You)" : ""}
            </span>
            <span
              style={{
                fontSize: 15,
                marginLeft: 12,
                whiteSpace: "nowrap",
                color: inn(m) ? "var(--blueInk)" : "var(--tx2)",
              }}
            >
              {inn(m) ? "Committed" : was(m) ? "Needs to recommit" : "Not yet"}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
