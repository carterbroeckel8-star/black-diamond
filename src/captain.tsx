// @ts-nocheck
// Captain-led setup: the goal and its end date, then who the group must become, then the
// habits that prove it. Members read the finished map and commit to it.
import { useState, useEffect, useRef } from "react";
import { TYPES } from "./plan";

export const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
export const UNITS = ["times", "minutes", "reps", "pages", "steps"];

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
export const plusDays = (s, n) => {
  const d = toDate(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const daysFrom = (a, b) =>
  Math.round((toDate(b) - toDate(a)) / 86400000);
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
export const line = (h) =>
  [h.when, amount(h), daysText(h.days)].filter(Boolean).join(" · ");

// Mirrors map_promise() in the database: only these parts need a recommit.
export const promise = (m) =>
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
export function Pick({ on, title, sub, onClick }) {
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
/* ---------- the ladder, shared by captain and members ---------- */
export function Ladder({
  goal,
  end,
  parts,
  onGoal,
  onDig,
  onWho,
  onHabit,
  onSwap,
  onAdd,
  canSwap,
}) {
  return (
    <>
      <div className="bd-card cf-goal">
        <div className="cf-idh">
          <span style={{ fontSize: 15, color: "var(--tx2)" }}>
            {end ? "Our goal, by " + dateText(end) : "Our goal"}
          </span>
          {onGoal ? (
            <button className="cf-edit" aria-label="Edit goal" onClick={onGoal}>
              Edit
            </button>
          ) : null}
        </div>
        <b>{goal}</b>
      </div>
      <div>
        {parts.map((p, i) => (
          <section className="su-rung" key={i}>
            {p.label ? (
              <>
                <div className="su-head">
                  <div className="su-k">It takes</div>
                  {onDig && p.need ? (
                    <button
                      className="cf-edit"
                      style={{ padding: 0 }}
                      aria-label={"Edit: " + p.label}
                      onClick={() => onDig(i)}
                    >
                      Edit
                    </button>
                  ) : null}
                </div>
                <div className="su-need">{p.label}</div>
                {p.because ? (
                  <div className="su-because">Because {p.because}.</div>
                ) : null}
              </>
            ) : null}
            <div className="su-k">So we become</div>
            {onWho ? (
              <button
                className="su-who"
                aria-label={"Edit: " + p.text}
                onClick={() => onWho(i)}
              >
                {p.text.replace(/^We are (?=\w)/, "")}
              </button>
            ) : (
              <div className="su-who">
                {p.text.replace(/^We are (?=\w)/, "")}
              </div>
            )}
            <div className="su-k" style={{ marginBottom: 6 }}>
              And each of us will
            </div>
            <div className="bd-list">
              {p.habits.map((h, n) => {
                const inner = (
                  <span style={{ minWidth: 0 }}>
                    <span className="bd-name" style={{ display: "block" }}>
                      {h.name}
                    </span>
                    <span
                      className="bd-sub"
                      style={{ display: "block", color: "var(--tx)" }}
                    >
                      {h.action[0].toUpperCase() + h.action.slice(1)}
                    </span>
                    <span className="bd-sub" style={{ display: "block" }}>
                      {line(h)}
                    </span>
                  </span>
                );
                return (
                  <div className="su-row" key={n}>
                    {onHabit ? (
                      <button
                        className="bd-row"
                        aria-label={"Edit " + h.name}
                        onClick={() => onHabit(i, n)}
                      >
                        {inner}
                      </button>
                    ) : (
                      <div className="bd-row">{inner}</div>
                    )}
                    {onSwap && canSwap(i) ? (
                      <button
                        className="su-swap"
                        aria-label={"Swap " + h.name}
                        onClick={() => onSwap(i, n)}
                      >
                        Swap
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
            {onAdd && onAdd(i, true) ? (
              <button className="su-add" onClick={() => onAdd(i)}>
                Add a habit here
              </button>
            ) : null}
          </section>
        ))}
      </div>
    </>
  );
}

/* ---------- the map everyone reads ---------- */
export function MapView({ map }) {
  // Maps shared before the ladder have no "what it takes" label.
  const laddered = TYPES.some((x) => x.k === map.kind);
  return (
    <Ladder
      goal={map.goal}
      end={map.end}
      parts={map.identities.map((i) => ({
        label: laddered ? i.why : "",
        because: i.because,
        text: i.text,
        habits: i.habits,
      }))}
    />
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
    <div className="cf" role="dialog" aria-label="Your squad's plan">
      <div className="cf-top">
        <span />
        <button onClick={onClose}>{isIn ? "Close" : "Not yet"}</button>
      </div>
      <div className="cf-body">
        <h1>
          {isIn
            ? "Our plan"
            : again
            ? "The plan changed."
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
      "Name the goal, what it takes, and what each of you will do. Your squad commits to what you share.",
      "Start setup",
    ],
    commit: [
      "Your squad's plan is ready",
      "Read what you're all building and say you're in.",
      "See the plan",
    ],
    ended: [
      "Your time is up",
      "The end date on your goal has passed. Look at how it went with your squad, then set the next one.",
      "Set the next goal",
    ],
    recommit: [
      "The plan changed",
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
              : "View or change the plan"
            : "See the plan"}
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
