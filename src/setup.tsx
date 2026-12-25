// @ts-nocheck
// Captain setup as a ladder: goal, what it takes, who we become, what we do each day.
import { useState, useEffect, useRef } from "react";
import {
  Timeline,
  Pick,
  DOW,
  UNITS,
  iso,
  plusDays,
  daysFrom,
  timeline,
  promise,
  line,
  Ladder,
} from "./captain";
import {
  TYPES,
  NEEDS,
  needsFor,
  coreNeed,
  coach,
  careNote,
  buildPlan,
  whoFor,
  askFor,
  ideasFor,
} from "./plan";
import { vague, vagueWhy, statement, because } from "./dig";

const MAX_HABITS = 5;
const PER_PART = 2;

export const SETUP_CSS = `
.su-types{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.su-type{min-height:88px;padding:14px;border:0;border-radius:16px;background:var(--card);text-align:left;display:flex;flex-direction:column;justify-content:center}
.su-type[aria-pressed=true]{background:var(--blueTint)}
.su-tip{display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.4;color:var(--tx2);margin:10px 4px 0}
.su-tip i{flex:none;width:20px;height:20px;border-radius:50%;margin-top:1px;box-shadow:inset 0 0 0 2px var(--sep);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;font-weight:700;color:transparent}
.su-tip.ok i{background:var(--blue);box-shadow:none;color:var(--onBlue)}
.su-tip.ok{color:var(--tx)}
.su-rung{position:relative;margin:0 0 0 11px;padding:28px 0 0 25px;border-left:2px solid var(--sep)}
.su-rung:last-child{border-left-color:transparent}
.su-rung::before{content:"";position:absolute;left:-7px;top:36px;width:12px;height:12px;border-radius:50%;background:var(--blue)}
.su-rung:last-child::after{content:"";position:absolute;left:-2px;top:0;height:36px;width:2px;background:var(--sep)}
.su-k{font-size:13px;line-height:1.4;color:var(--tx2)}
.su-need{font-size:20px;line-height:1.25;font-weight:700;letter-spacing:-.01em;margin:1px 0 10px;overflow-wrap:anywhere}
.su-who{font-size:17px;line-height:1.35;margin:1px 0 12px;overflow-wrap:anywhere}
.bd button.su-who{display:block;border:0;background:none;padding:0;text-align:left;min-height:0}
.su-row{display:flex;align-items:center;position:relative}
.su-row+.su-row::before{content:"";position:absolute;top:0;right:0;left:16px;height:1px;background:var(--sep)}
.su-row .bd-row{flex:1;min-width:0}
.bd .su-swap{flex:none;min-height:44px;margin-right:8px;padding:0 10px;border:0;background:none;font-size:16px;color:var(--blueInk)}
.bd .su-add{border:0;background:none;padding:0 4px;min-height:44px;font-size:16px;color:var(--blueInk)}
.su-because{font-size:16px;line-height:1.4;color:var(--tx2);margin:-6px 0 14px;overflow-wrap:anywhere}
.su-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.su-stem{display:block;font-size:16px;color:var(--tx2);margin:0 0 8px 2px}
.su-opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.su-opts button{min-height:40px;padding:8px 14px;border:0;border-radius:20px;background:none;box-shadow:inset 0 0 0 1px var(--sep);font-size:15px;line-height:1.3;text-align:left}
.su-opts button[aria-pressed=true]{background:var(--blueTint);box-shadow:none}
.su-say{margin-top:28px;font-size:18px;line-height:1.4}
.su-say p{margin:0}.su-say p+p{margin-top:8px;color:var(--tx2);font-size:16px}
.su-end{display:flex;justify-content:space-between;gap:12px;font-size:15px;color:var(--tx2)}
`;

function startState(row) {
  if (!row)
    return {
      type: "",
      goal: "",
      own: "",
      span: 90,
      end: "",
      needs: [],
      parts: [],
      seed: "",
      at: 0,
      d: 0,
      dig: {},
      editing: false,
    };
  const m = row.map;
  const t = timeline(row);
  const type = TYPES.some((x) => x.k === m.kind) ? m.kind : "";
  const needs = type
    ? String(m.look || "")
        .split(",")
        .filter((k) => NEEDS[k])
    : [];
  return {
    type,
    needs,
    goal: m.goal,
    own: "",
    seed: "",
    at: 4,
    d: 0,
    dig: Object.fromEntries(
      m.identities
        .filter((i) => i.need)
        .map((i) => [i.need, { x: i.x || "", why: i.because || "" }])
    ),
    editing: true,
    span: t.over ? 90 : null,
    end: t.over ? "" : t.end,
    parts: m.identities.map((i) => ({
      need: type ? i.need || "" : "",
      x: i.x || "",
      because: i.because || "",
      label: type ? i.why : "",
      text: i.text,
      habits: i.habits.map((h) => ({ ...h, days: [...h.days] })),
    })),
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
  const KEY = "bd_plan_" + squadId;
  const base = current ? current.updated_at : "";
  const [S, set] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d && d.base === base) return d.S;
    } catch (e) {}
    const fresh = startState(current);
    try {
      // Someone part-way through the previous setup keeps the goal they wrote.
      const was = JSON.parse(
        localStorage.getItem("bd_draft_" + squadId) || "null"
      );
      if (!current && was && was.S && was.S.goal) fresh.goal = was.S.goal;
    } catch (e) {}
    return fresh;
  });
  const [ed, setEd] = useState(null); // { p, n } while one habit or identity is open
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const body = useRef(null);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ base, S }));
    } catch (e) {}
  }, [S]);
  const up = (patch) => {
    setMsg("");
    set((s) => ({ ...s, ...patch }));
  };
  const go = (at, patch) => {
    setEd(null);
    up({ ...patch, at });
  };
  const kept = useRef(0);
  useEffect(() => {
    if (body.current)
      body.current.scrollTop = !ed && S.at === 4 ? kept.current : 0;
  }, [S.at, S.d, ed && ed.p, ed && ed.n]);
  const open = (p, n) => {
    kept.current = body.current ? body.current.scrollTop : 0;
    setMsg("");
    setEd({ p, n });
  };

  const today = iso(new Date());
  const running = current && !timeline(current).over;
  const from = running ? current.starts_on : today;
  const end = S.span ? plusDays(from, S.span - 1) : S.end;
  const endOk =
    !!end &&
    ((running && end === timeline(current).end) ||
      (daysFrom(today, end) >= 6 && daysFrom(today, end) <= 730));
  const needOwn = S.type === "other";
  const goalOk =
    S.goal.trim().length > 3 &&
    endOk &&
    (!needOwn || S.own.trim().length > 2 || (S.editing && S.parts.length > 0));
  const good = (h) =>
    !!(h.name.trim() && h.action.trim() && h.when.trim() && h.days.length);
  const total = S.parts.reduce((n, p) => n + p.habits.length, 0);
  const setParts = (f) => up({ parts: f(S.parts) });
  const setHabit = (p, n, patch) =>
    setParts((all) =>
      all.map((x, i) =>
        i !== p
          ? x
          : {
              ...x,
              habits: x.habits.map((h, k) =>
                k === n ? { ...h, ...patch } : h
              ),
            }
      )
    );

  // Rebuild only what changed, so edits on the parts that stay are never lost.
  const plan = () => {
    const seed = [
      S.type,
      S.type && coreNeed(S.type, S.goal),
      S.own.trim(),
    ].join("|");
    return {
      seed,
      parts: buildPlan(S).map((f) => {
        const mine =
          (seed === S.seed || !S.seed) &&
          S.parts.find((p) => p.need === f.need && p.x === f.x);
        return mine ? { ...mine, because: f.because } : f;
      }),
    };
  };
  const digKeys = S.type
    ? [
        "core",
        ...needsFor(S.type, S.goal)
          .map((x) => x.k)
          .filter((k) => S.needs.includes(k)),
      ]
    : [];
  const answered = (k) =>
    !!S.dig[k] &&
    !!S.dig[k].x.trim() &&
    !vague(S.dig[k].x, k) &&
    !!S.dig[k].why.trim();
  // A finished plan can be edited in place; anything less carries on to the next question.
  const whole =
    S.editing &&
    S.parts.some((p) => p.need) &&
    digKeys.length > 0 &&
    digKeys.every(answered);
  const setDig = (k, patch) =>
    up({ dig: { ...S.dig, [k]: { x: "", why: "", ...S.dig[k], ...patch } } });
  const used = (i) =>
    S.parts.flatMap((p) => p.habits.map((h) => h.name.toLowerCase()));
  const spare = (i) =>
    (S.parts[i].need ? ideasFor(S.type, S.goal, S.parts[i].need) : []).filter(
      (h) => !used().includes(h.name.toLowerCase())
    );
  const swap = (i, n) => {
    // Move forward through this need's ideas, wrapping round, skipping any already on the plan.
    const pool = ideasFor(S.type, S.goal, S.parts[i].need);
    const now = pool.findIndex((h) => h.name === S.parts[i].habits[n].name);
    for (let k = 1; k <= pool.length; k++) {
      const h = pool[(now + k + pool.length) % pool.length];
      if (!used().includes(h.name.toLowerCase()))
        return setParts((all) =>
          all.map((x, j) =>
            j !== i
              ? x
              : { ...x, habits: x.habits.map((y, m) => (m === n ? h : y)) }
          )
        );
    }
  };
  const add = (i, ask) => {
    const can = total < MAX_HABITS && S.parts[i].habits.length < PER_PART;
    if (ask) return can;
    const next = spare(i)[0] || {
      name: "",
      action: "",
      when: "",
      count: 1,
      unit: "times",
      days: [...DOW],
      time: "",
    };
    const n = S.parts[i].habits.length;
    setParts((all) =>
      all.map((x, j) => (j !== i ? x : { ...x, habits: [...x.habits, next] }))
    );
    if (!next.name) open(i, n);
  };

  const map = {
    kind: S.type || (current && current.map.kind) || "other",
    end,
    goal: S.goal.trim(),
    look: S.needs.join(","),
    identities: S.parts
      .map((p) => ({
        text: p.text.trim(),
        why: p.label,
        need: p.need,
        x: p.x || "",
        because: p.because || "",
        habits: p.habits.map((h) => ({
          ...h,
          name: h.name.trim(),
          action: h.action.trim(),
          when: h.when.trim(),
        })),
      }))
      .filter((i) => i.habits.length),
  };
  const old = current && current.map;
  const major = !!old && promise(map) !== promise(old);
  const slim = (m) =>
    JSON.stringify([
      m.goal,
      m.end,
      m.identities.map((i) => [
        i.text,
        i.x || "",
        i.because || "",
        i.habits.map((h) => [
          h.name,
          h.action,
          h.when,
          h.days,
          Number(h.count),
          h.unit,
        ]),
      ]),
    ]);
  const same = !!old && slim(map) === slim(old);
  const done = () => {
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem("bd_draft_" + squadId);
    } catch (e) {}
  };
  const publish = async () => {
    if (same) {
      done();
      return onClose();
    }
    if (!endOk) return go(1);
    for (let p = 0; p < S.parts.length; p++)
      for (let n = 0; n < S.parts[p].habits.length; n++)
        if (!good(S.parts[p].habits[n])) {
          open(p, n);
          return setMsg("Finish this habit first.");
        }
    setBusy(true);
    const err = await onPublish({ ...map, today }, major);
    setBusy(false);
    if (err) setMsg(err);
    else done();
  };

  const t = TYPES.find((x) => x.k === S.type) || TYPES[TYPES.length - 1];
  const stage = [
    "Your goal",
    "Your goal",
    "What it takes",
    "What it takes, " + (S.d + 1) + " of " + digKeys.length,
    "Your plan",
  ][S.at];
  let content,
    cta,
    ok = true,
    act;

  if (ed && ed.n >= 0) {
    const h = S.parts[ed.p].habits[ed.n];
    const upd = (patch) => setHabit(ed.p, ed.n, patch);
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
    ok = good(h);
    cta = "Done";
    act = () => setEd(null);
    content = (
      <>
        <h1>Make it specific.</h1>
        <p className="cf-sub">
          Everyone in the squad does this, including you.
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
          <span className="cf-lab">How much each time</span>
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
        {total > 1 ? (
          <button
            className="bd-tint"
            style={{ color: "var(--red)", background: "var(--card)" }}
            onClick={() => {
              const { p, n } = ed;
              setEd(null);
              setParts((all) =>
                all
                  .map((x, i) =>
                    i !== p
                      ? x
                      : { ...x, habits: x.habits.filter((_, k) => k !== n) }
                  )
                  .filter((x) => x.habits.length)
              );
            }}
          >
            Remove this habit
          </button>
        ) : null}
      </>
    );
  } else if (ed) {
    const p = S.parts[ed.p];
    ok = p.text.trim().length > 6;
    cta = "Done";
    act = () => setEd(null);
    content = (
      <>
        <h1>Who do you become?</h1>
        <p className="cf-sub">
          Say it the way your squad would say it out loud.
        </p>
        <label className="cf-f">
          <span className="cf-lab">Identity</span>
          <textarea
            className="bd-field"
            maxLength={160}
            value={p.text}
            onChange={(e) =>
              setParts((all) =>
                all.map((x, i) =>
                  i === ed.p ? { ...x, text: e.target.value } : x
                )
              )
            }
          />
        </label>
      </>
    );
  } else if (S.at === 0) {
    content = (
      <>
        <h1>What kind of goal is it?</h1>
        <p className="cf-sub">
          This decides which habits we suggest, so pick the closest one.
        </p>
        <div className="su-types">
          {TYPES.map((x) => (
            <button
              key={x.k}
              className="su-type"
              aria-pressed={S.type === x.k}
              onClick={() =>
                go(1, x.k === S.type ? {} : { type: x.k, needs: [], dig: {} })
              }
            >
              <span className="bd-name">{x.label}</span>
              <span className="bd-sub">{x.sub}</span>
            </button>
          ))}
        </div>
      </>
    );
  } else if (S.at === 1) {
    const c = coach(S.goal, S.type);
    const note = careNote(S.goal, S.type);
    ok = goalOk;
    cta = whole ? "Done" : "Continue";
    act = () => (whole ? go(4, plan()) : go(2));
    content = (
      <>
        <h1>Say it in one sentence.</h1>
        <p className="cf-sub">
          A good goal has a finish line. On the last day, everyone should agree
          whether you did it.
        </p>
        <label className="cf-f" style={{ marginBottom: 0 }}>
          <span className="cf-lab">Our goal</span>
          <textarea
            className="bd-field"
            style={{ minHeight: 88 }}
            maxLength={200}
            value={S.goal}
            placeholder={"e.g. " + t.examples[0]}
            onChange={(e) => up({ goal: e.target.value })}
          />
        </label>
        {S.goal.trim().length > 3 ? (
          <div className={"su-tip" + (c.ok ? " ok" : "")} role="status">
            <i>✓</i>
            <span>{c.text}</span>
          </div>
        ) : (
          <div style={{ margin: "14px 0 0" }}>
            <span className="su-k" style={{ marginLeft: 4 }}>
              Start from an example
            </span>
            <div className="bd-list" style={{ marginTop: 6 }}>
              {t.examples.map((x) => (
                <button
                  key={x}
                  className="bd-row"
                  style={{ minHeight: 48 }}
                  onClick={() => up({ goal: x })}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
        )}
        {needOwn ? (
          <label className="cf-f" style={{ marginTop: 24 }}>
            <span className="cf-lab">
              What does each person need to do most days?
            </span>
            <input
              className="bd-field"
              maxLength={100}
              value={S.own}
              placeholder="e.g. work on the truck for 30 minutes"
              onChange={(e) => up({ own: e.target.value })}
            />
          </label>
        ) : null}
        <div style={{ height: 24 }} />
        <Timeline
          from={from}
          today={today}
          span={S.span}
          end={end}
          ok={endOk}
          onChange={(span, d) => up({ span, end: d })}
        />
        {note ? <p className="cf-note">{note}</p> : null}
      </>
    );
  } else if (S.at === 2) {
    const list = needsFor(S.type, S.goal);
    cta = "Continue";
    act = () => {
      // Only stop at the ones that still need an answer.
      const n = digKeys.findIndex((k) => !answered(k));
      return n < 0 ? go(4, plan()) : go(3, { d: n, one: false });
    };
    content = (
      <>
        <h1>What will it take?</h1>
        <p className="cf-sub">
          <b style={{ color: "var(--tx)", fontWeight: 600 }}>
            {S.goal.trim()}.
          </b>{" "}
          To get there, your squad has to:
        </p>
        <Pick
          on={true}
          title={needOwn ? "Do the work" : coreNeed(S.type, S.goal)}
          sub="Always on the plan. This is the goal itself."
          onClick={() =>
            setMsg("This one stays. It's what the goal is made of.")
          }
        />
        <p className="cf-lab" style={{ margin: "24px 0 10px" }}>
          Where is your squad weakest? Pick up to two.
        </p>
        {list.map((x) => (
          <Pick
            key={x.k}
            on={S.needs.includes(x.k)}
            title={x.label}
            sub={x.sub}
            onClick={() => {
              if (!S.needs.includes(x.k) && S.needs.length >= 2)
                return setMsg("Two is the limit. Tap one to remove it first.");
              up({
                needs: S.needs.includes(x.k)
                  ? S.needs.filter((k) => k !== x.k)
                  : [...S.needs, x.k],
              });
            }}
          />
        ))}
      </>
    );
  } else if (S.at === 3) {
    const k = digKeys[Math.min(S.d, digKeys.length - 1)];
    const label =
      k === "core"
        ? coreNeed(S.type, S.goal)
        : needsFor(S.type, S.goal).find((x) => x.k === k).label;
    const q = askFor(S.type, S.goal, k);
    const a = S.dig[k] || { x: "", why: "" };
    const tipX = vague(a.x, k);
    const tipWhy = vagueWhy(a.why);
    const lastOne = S.d >= digKeys.length - 1;
    ok = !!a.x.trim() && !tipX && a.why.trim().length > 2 && !tipWhy;
    cta = S.one ? "Done" : lastOne ? "See our plan" : "Continue";
    act = () =>
      S.one || lastOne
        ? go(4, { ...plan(), one: false })
        : go(3, { d: S.d + 1 });
    const opts = (list, on, pick) => (
      <div className="su-opts">
        {list.map((x) => (
          <button key={x} aria-pressed={on === x} onClick={() => pick(x)}>
            {x}
          </button>
        ))}
      </div>
    );
    content = (
      <>
        <h1>{label}</h1>
        <p className="cf-sub">
          Your goal:{" "}
          <b style={{ color: "var(--tx)", fontWeight: 600 }}>{S.goal.trim()}</b>
        </p>
        <div className="cf-f" style={{ marginBottom: 32 }}>
          <label>
            <span className="cf-lab">{q.ask}</span>
            <span className="su-stem">{q.stem}</span>
            <input
              className="bd-field"
              value={a.x}
              maxLength={90}
              placeholder={q.ph}
              onChange={(e) => setDig(k, { x: e.target.value })}
            />
          </label>
          {tipX ? (
            <div className="su-tip" role="status">
              <i>✓</i>
              <span>{tipX}</span>
            </div>
          ) : null}
          {opts(
            q.options.map((x) => x.x),
            a.x,
            (x) => setDig(k, { x })
          )}
        </div>
        <div className="cf-f">
          <label>
            <span className="cf-lab">Why does that matter for your goal?</span>
            <span className="su-stem">Because…</span>
            <input
              className="bd-field"
              value={a.why}
              maxLength={120}
              placeholder="Your reason"
              onChange={(e) => setDig(k, { why: e.target.value })}
            />
          </label>
          {tipWhy ? (
            <div className="su-tip" role="status">
              <i>✓</i>
              <span>{tipWhy}</span>
            </div>
          ) : null}
          {opts(q.whys, a.why, (why) => setDig(k, { why }))}
        </div>
        {ok ? (
          <div className="bd-card su-say" role="status">
            <p>“{statement(whoFor(S.type, S.goal), q, a.x)}.”</p>
            <p>Because {because(a.why)}.</p>
          </div>
        ) : null}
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
    act = publish;
    content = (
      <>
        <h1>{old ? "Your plan" : "Here's your plan."}</h1>
        <p className="cf-sub">
          {!old || same
            ? "Read it top to bottom. Each step comes from the one above. Tap anything to change it" +
              (S.type ? ", or swap a habit for another idea." : ".")
            : major
            ? "This changes what people agreed to, so everyone will be asked to recommit. Streaks and history stay."
            : "Small changes like days, times and reasons don't need a recommit."}
        </p>
        <Ladder
          goal={S.goal.trim()}
          end={end}
          parts={S.parts}
          onGoal={() => go(1)}
          onDig={(i) =>
            go(3, {
              d: Math.max(0, digKeys.indexOf(S.parts[i].need)),
              one: true,
            })
          }
          onWho={(i) => open(i, -1)}
          onHabit={open}
          onSwap={swap}
          canSwap={(i) => spare(i).length > 0}
          onAdd={add}
        />
        <button
          className="bd-tint"
          style={{ marginTop: 28 }}
          onClick={() => (S.type ? go(2) : go(0))}
        >
          {S.type ? "Change what it takes" : "Build a new plan"}
        </button>
        {!old && hasOldHabits ? (
          <p className="cf-note">
            Sharing replaces the habits your squad has now. Past logs are kept.
          </p>
        ) : null}
      </>
    );
  }
  const atPlan = S.at === 4 && !ed;
  const total2 = 4 + Math.max(1, digKeys.length);
  const done2 = S.at < 3 ? S.at + 1 : S.at === 3 ? 4 + S.d : total2;
  return (
    <div className="cf" role="dialog" aria-label="Captain setup">
      <div className="cf-top">
        {ed || (S.at > 0 && !(atPlan && S.editing)) ? (
          <button
            onClick={() =>
              ed
                ? setEd(null)
                : (whole && S.at === 1) || (S.at === 3 && S.one)
                ? go(4, { one: false })
                : S.at === 3 && S.d > 0
                ? go(3, { d: S.d - 1 })
                : S.at === 4
                ? go(3, { d: digKeys.length - 1 })
                : go(S.at - 1)
            }
          >
            ‹ Back
          </button>
        ) : (
          <span />
        )}
        <button onClick={onClose}>
          {S.editing ? "Close" : "Finish later"}
        </button>
      </div>
      {!ed && !(S.editing && atPlan) ? (
        <div className="cf-prog bd-bar">
          <b style={{ width: (done2 / total2) * 100 + "%" }} />
        </div>
      ) : null}
      <div className="cf-body" ref={body}>
        {!ed && !(S.editing && atPlan) ? (
          <div className="cf-stage">{stage}</div>
        ) : null}
        {content}
      </div>
      {act ? (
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
          <button className="bd-cta" disabled={!ok} onClick={act}>
            {cta}
          </button>
        </div>
      ) : null}
    </div>
  );
}
