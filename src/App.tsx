// @ts-nocheck
import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  CSS,
  SYS,
  TITLE,
  BLUE,
  AMBER,
  Screen,
  Nav,
  Toast,
  Today,
  Squad,
  SquadForm,
  Progress,
  Chat,
  Settings,
  dueOn,
  streakBy,
} from "./ui";
import {
  CAPTAIN_CSS,
  CommitScreen,
  GoalCard,
  TodayCard,
  amount,
  timeline,
} from "./captain";
import { CaptainSetup, SETUP_CSS } from "./setup";
import { SAFETY_CSS, PersonSheet, ContactSheet, PeopleList } from "./safety";
import {
  NOTIFY_CSS,
  InstallSheet,
  ReminderSheet,
  NotifySettings,
  device,
  mayAsk,
  noteAsked,
  refresh,
  turnOff,
} from "./notify";
const supabase = createClient(
  "https://dfoirzqmqezomgfbcncx.supabase.co",
  "sb_publishable_ktYshEjlmAzMjFnpWZkSSw_1MTdq_Lr",
  {
    auth: {
      flowType: "implicit",
      detectSessionInUrl: true,
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);

function dateKey(d) {
  // Local calendar day. toISOString() is UTC, which rolled "today" over mid-evening in the US.
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}
function getOffset(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}
const TODAY = dateKey(new Date());
function getStreak(log) {
  let s = 0,
    start = log[TODAY] ? 0 : 1;
  for (let i = start; i < 400; i++) {
    if (log[dateKey(getOffset(i))]) s++;
    else break;
  }
  return s;
}

function HabitDetail({
  h,
  isAnti,
  canEdit,
  onClose,
  onSaveBlueprint,
  onDelete,
  T,
  darkMode,
}) {
  const M = SYS;
  const F = SYS;
  const S = SYS;
  const [editing, setEditing] = useState(false);
  const bp = h.blueprint || {};
  const [draft, setDraft] = useState(bp);
  const logSource = isAnti ? h.guarded : h.log;

  // Stats
  const weeks = 8;
  const today = new Date();
  const todayDow = today.getDay();
  // Days before the habit existed, and today until it is over, are not misses.
  const born = h.createdAt ? dateKey(new Date(h.createdAt)) : "";
  const counts = (i, key) => i > 0 && key >= born;
  let totalDone = 0,
    totalMissed = 0;
  for (let i = weeks * 7 - 1; i >= 0; i--) {
    const key = dateKey(getOffset(i));
    if (logSource[key]) totalDone++;
    else if (counts(i, key)) totalMissed++;
  }
  let currentMissStreak = 0;
  for (let i = logSource[TODAY] ? 0 : 1; i < weeks * 7; i++) {
    const key = dateKey(getOffset(i));
    if (!logSource[key] && counts(i, key)) currentMissStreak++;
    else break;
  }
  const rate = Math.round(
    (totalDone / Math.max(1, totalDone + totalMissed)) * 100
  );
  const streak = getStreak(logSource);

  // Heatmap grid
  const grid = [];
  for (let dow = 0; dow < 7; dow++) {
    const row = [];
    for (let w = 0; w < weeks; w++) {
      const daysAgo = (weeks - 1 - w) * 7 + (todayDow - dow);
      if (daysAgo < 0) {
        row.push(null);
        continue;
      }
      const d = getOffset(daysAgo);
      row.push({
        key: dateKey(d),
        done: !!logSource[dateKey(d)],
        isToday: dateKey(d) === TODAY,
      });
    }
    grid.push(row);
  }

  // Missed list
  const missedList = [];
  for (let i = 0; i < 56; i++) {
    const d = getOffset(i);
    if (!logSource[dateKey(d)] && counts(i, dateKey(d))) missedList.push(d);
    if (missedList.length >= 8) break;
  }

  const isBuild = bp.type === "build" || !isAnti;

  // Blueprint fields depend on type
  const buildFields = [
    { key: "identity", label: "Who I'm becoming", ph: "I am someone who..." },
    { key: "cue", label: "When and where", ph: "After I..." },
    { key: "attractive", label: "What makes it fun", ph: "I pair it with..." },
    { key: "easy", label: "The smallest version", ph: "Just..." },
    {
      key: "satisfying",
      label: "The reward",
      ph: "I get to...",
    },
  ];
  const reclaimFields = [
    {
      key: "identity",
      label: "The identity I'm reclaiming",
      ph: "I am someone who...",
    },
    {
      key: "oldBehavior",
      label: "What I'm reclaiming from",
      ph: "The old behavior...",
    },
    { key: "cue", label: "The cue that triggers it", ph: "It happens when..." },
    {
      key: "craving",
      label: "The craving underneath",
      ph: "What I'm really after...",
    },
    { key: "environment", label: "My environment change", ph: "I changed..." },
    { key: "replacement", label: "What I do instead", ph: "Instead I..." },
  ];
  const allFields = isBuild
    ? [{ key: "statement", label: "The habit" }, ...buildFields]
    : reclaimFields;
  // Readers only see what was filled in; the statement is edited on the map.
  const fields = allFields.filter((f) =>
    canEdit ? f.key !== "statement" : bp[f.key]
  );

  const inp = {
    width: "100%",
    background: T.inp,
    border: "none",
    borderRadius: 14,
    padding: "11px 13px",
    color: T.tx,
    fontFamily: S,
    fontSize: 15,
    fontWeight: 600,
    outline: "none",
    resize: "none",
    lineHeight: 1.5,
    boxSizing: "border-box",
    marginTop: 4,
  };

  function save() {
    onSaveBlueprint(h.id, isAnti, {
      ...draft,
      type: bp.type || (isAnti ? "reclaim" : "build"),
    });
    setEditing(false);
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 95,
        background: T.bg,
        display: "flex",
        flexDirection: "column",
        animation: "slideUp 0.42s cubic-bezier(0.32,0.72,0,1)",
      }}
    >
      <div
        style={{
          padding: "calc(env(safe-area-inset-top) + 14px) 20px 14px",
          borderBottom: `1px solid ${T.br}`,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: T.blue,
              fontSize: 16,
              cursor: "pointer",
              fontFamily: S,
              fontWeight: 700,
              padding: 0,
            }}
          >
            ‹ Back
          </button>
          {canEdit && (
            <>
              <button
                onClick={() => {
                  if (editing) {
                    save();
                  } else {
                    setDraft(bp);
                    setEditing(true);
                  }
                }}
                style={{
                  background: editing ? T.ac : T.inp,
                  border: "none",
                  borderRadius: 14,
                  padding: "7px 13px",
                  color: editing ? T.acTx : T.txS,
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: S,
                }}
              >
                {editing ? "Save" : "Edit system"}
              </button>
              <button
                onClick={() => onDelete && onDelete(h.id, isAnti)}
                style={{
                  background: "none",
                  border: "none",
                  color: T.red,
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Delete
              </button>
            </>
          )}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 6,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: h.color,
            }}
          />
          {isAnti && (
            <span
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.amber,
                fontWeight: 700,
              }}
            >
              Reclaim
            </span>
          )}
        </div>
        <div
          style={{
            fontFamily: F,
            fontWeight: 700,
            fontSize: 30,
            color: T.tx,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
          }}
        >
          {isAnti ? bp.identity || h.name : h.name}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "18px 16px 30px" }}>
        {/* Stats */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          <div
            style={{
              flex: 1,
              background: T.sf,
              border: "none",
              borderRadius: 14,
              padding: "12px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: F,
                fontWeight: 700,
                fontSize: 28,
                color: h.color,
                lineHeight: 1,
              }}
            >
              {rate}%
            </div>
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                marginTop: 3,
              }}
            >
              {isAnti ? "held" : "success"}
            </div>
          </div>
          <div
            style={{
              flex: 1,
              background: T.sf,
              border: "none",
              borderRadius: 14,
              padding: "12px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: F,
                fontWeight: 700,
                fontSize: 28,
                color: T.tx,
                lineHeight: 1,
              }}
            >
              {streak}
            </div>
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                marginTop: 3,
              }}
            >
              streak
            </div>
          </div>
          <div
            style={{
              flex: 1,
              background: T.sf,
              border: "none",
              borderRadius: 14,
              padding: "12px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: F,
                fontWeight: 700,
                fontSize: 28,
                color: totalMissed > 0 ? T.red : T.tx,
                lineHeight: 1,
              }}
            >
              {totalMissed}
            </div>
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                marginTop: 3,
              }}
            >
              missed
            </div>
          </div>
        </div>

        {/* THE BLUEPRINT — the answers resurfaced */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div
            style={{
              fontFamily: M,
              fontSize: 13,
              fontWeight: 700,
              color: T.txH,
            }}
          >
            Your blueprint
          </div>
          <div style={{ flex: 1, height: 1, background: T.br }} />
          {canEdit && !editing && (
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txM,
              }}
            >
              tap edit to refine
            </div>
          )}
        </div>

        {bp && Object.keys(bp).length > 0 ? (
          <div
            style={{
              background: T.sf,
              border: "none",
              borderRadius: 16,
              padding: "4px 0",
              marginBottom: 18,
            }}
          >
            {fields.map((f, i) => (
              <div
                key={f.key}
                style={{
                  padding: "13px 16px",
                  borderBottom:
                    i < fields.length - 1 ? `1px solid ${T.br}` : "none",
                }}
              >
                <div
                  style={{
                    fontFamily: M,
                    fontSize: 13,
                    color: h.color,
                    fontWeight: 700,
                    marginBottom: editing ? 0 : 4,
                  }}
                >
                  {f.label}
                </div>
                {editing ? (
                  <textarea
                    rows={2}
                    value={draft[f.key] || ""}
                    onChange={(e) =>
                      setDraft({ ...draft, [f.key]: e.target.value })
                    }
                    placeholder={f.ph}
                    style={inp}
                  />
                ) : (
                  <div
                    style={{
                      fontSize: 15,
                      color: T.tx,
                      fontWeight: 600,
                      lineHeight: 1.5,
                    }}
                  >
                    {bp[f.key] || (
                      <span style={{ color: T.txM }}>
                        Not set — tap edit to add
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              background: T.sf,
              border: "none",
              borderRadius: 14,
              padding: "18px",
              textAlign: "center",
              marginBottom: 18,
            }}
          >
            <div style={{ fontSize: 15, color: T.txS, marginBottom: 4 }}>
              No blueprint yet
            </div>
            <div style={{ fontSize: 14, color: T.txH, lineHeight: 1.5 }}>
              Tap "Edit system" to build out the why behind this habit.
            </div>
          </div>
        )}

        {editing && (
          <button
            onClick={save}
            style={{
              width: "100%",
              padding: "14px",
              background: T.ac,
              border: "none",
              borderRadius: 14,
              color: T.acTx,
              fontSize: 16,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: S,
              marginBottom: 18,
            }}
          >
            Save my blueprint
          </button>
        )}

        {/* Heatmap */}
        <div
          style={{
            fontFamily: M,
            fontSize: 13,
            fontWeight: 700,
            color: T.txH,
            marginBottom: 10,
          }}
        >
          Last 8 weeks
        </div>
        <div
          style={{
            background: T.sf,
            border: "none",
            borderRadius: 15,
            padding: "14px",
            marginBottom: 18,
          }}
        >
          <div style={{ display: "flex", gap: 4 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                justifyContent: "space-around",
                marginRight: 2,
              }}
            >
              {["", "M", "", "W", "", "F", ""].map((l, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: M,
                    fontSize: 13,
                    color: T.txM,
                    height: 18,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {l}
                </div>
              ))}
            </div>
            <div style={{ flex: 1, display: "flex", gap: 4 }}>
              {Array.from({ length: 8 }, (_, w) => (
                <div
                  key={w}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  {grid.map((row, dow) => {
                    const cell = row[w];
                    if (!cell) return <div key={dow} style={{ height: 18 }} />;
                    return (
                      <div
                        key={dow}
                        style={{
                          height: 18,
                          borderRadius: 4,
                          background: cell.done
                            ? h.color
                            : darkMode
                            ? "rgba(255,255,255,0.05)"
                            : "rgba(0,0,0,0.05)",
                          border: cell.isToday
                            ? `1.5px solid ${h.color}`
                            : "1px solid transparent",
                          opacity: cell.done ? 1 : 0.6,
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Missed days */}
        <div
          style={{
            fontFamily: M,
            fontSize: 13,
            fontWeight: 700,
            color: T.txH,
            marginBottom: 10,
          }}
        >
          Days you missed
        </div>
        {missedList.length === 0 ? (
          <div
            style={{
              background: T.sf,
              border: "none",
              borderRadius: 14,
              padding: "18px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 15, color: h.color, fontWeight: 700 }}>
              Perfect record
            </div>
            <div style={{ fontSize: 14, color: T.txH, marginTop: 4 }}>
              No missed days so far.
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {missedList.map((d, i) => {
              const daysAgo = Math.round(
                (new Date(TODAY) - new Date(dateKey(d))) / 86400000
              );
              const label =
                daysAgo === 0
                  ? "Today"
                  : daysAgo === 1
                  ? "Yesterday"
                  : `${daysAgo} days ago`;
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: T.sf,
                    border: "none",
                    borderRadius: 14,
                    padding: "11px 14px",
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: T.red,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: T.tx }}>
                      {d.toLocaleDateString("en", {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                    <div
                      style={{
                        fontFamily: M,
                        fontSize: 13,
                        color: T.txM,
                        marginTop: 1,
                      }}
                    >
                      {label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {currentMissStreak >= 2 && (
          <div
            style={{
              marginTop: 14,
              background: "rgba(255,105,97,0.14)",
              border: "none",
              borderRadius: 14,
              padding: "13px 15px",
            }}
          >
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                fontWeight: 700,
                color: T.red,
                marginBottom: 4,
              }}
            >
              Get back to it
            </div>
            <div style={{ fontSize: 15, color: T.txS, lineHeight: 1.55 }}>
              You've missed {currentMissStreak} days in a row.{" "}
              {isBuild
                ? bp.easy
                  ? `Remember your smallest version: "${bp.easy}"`
                  : "Get back on track today."
                : bp.replacement
                ? `Remember your replacement: "${bp.replacement}"`
                : "Get back on track today."}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BuildFlow({ onComplete, onCancel, T, darkMode }) {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState("create");
  const [habitText, setHabitText] = useState("");
  const [timeLocation, setTimeLocation] = useState("");
  const [badHabit, setBadHabit] = useState("");
  const [anchor, setAnchor] = useState("");
  const [person, setPerson] = useState("");
  const [days, setDays] = useState([]);
  const [goalCount, setGoalCount] = useState(1);
  const [goalUnit, setGoalUnit] = useState("times");
  const [habitTime, setHabitTime] = useState("07:00");
  const [reminder, setReminder] = useState(true);
  const [shortName, setShortName] = useState("");
  const [color, setColor] = useState(BLUE);
  const M = SYS;
  const F = SYS;
  const S = SYS;
  const TOTAL = 6;
  const COLORS = [
    "#4FC3F7",
    "#81C784",
    "#FFB74D",
    T.red,
    "#CE93D8",
    "#4DB6AC",
    "#FF8A65",
  ];
  const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const UNITS = [
    "times",
    "seconds",
    "minutes",
    "hours",
    "steps",
    "reps",
    "pages",
    "milligrams",
    "grams",
    "kilograms",
    "pounds",
    "ounces",
    "cups",
    "milliliters",
    "liters",
    "calories",
  ];

  const inp = {
    width: "100%",
    background: T.inp,
    border: "none",
    borderRadius: 14,
    padding: "14px 16px",
    color: T.tx,
    fontFamily: S,
    fontSize: 17,
    fontWeight: 600,
    outline: "none",
    resize: "none",
    lineHeight: 1.5,
    boxSizing: "border-box",
  };
  const prim = (ok) => ({
    width: "100%",
    padding: "15px",
    background: ok ? T.ac : T.inp,
    border: "none",
    borderRadius: 14,
    color: ok ? T.blueTx : T.txH,
    fontSize: 17,
    fontWeight: 600,
    cursor: ok ? "pointer" : "default",
    fontFamily: S,
    opacity: ok ? 1 : 0.5,
    marginTop: 24,
  });
  const sec = {
    width: "100%",
    padding: "13px",
    background: "transparent",
    border: "none",
    borderRadius: 14,
    color: T.txS,
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: S,
    marginTop: 8,
  };
  const wrap = {
    position: "absolute",
    inset: 0,
    zIndex: 96,
    background: T.bg,
    display: "flex",
    flexDirection: "column",
    animation: "slideUp 0.42s cubic-bezier(0.32,0.72,0,1)",
  };
  const pad = {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    padding:
      "calc(env(safe-area-inset-top) + 24px) 20px calc(env(safe-area-inset-bottom) + 28px)",
    overflowY: "auto",
    minHeight: 0,
  };
  const lbl = {
    fontFamily: M,
    fontSize: 13,
    color: T.txH,
    fontWeight: 700,
    margin: "14px 0 6px",
  };

  const statement =
    kind === "create"
      ? `I will ${habitText.trim()} at ${timeLocation.trim()} so that I can become ${person.trim()}.`
      : kind === "replace"
      ? `I will replace ${badHabit.trim()} with ${habitText.trim()} at ${timeLocation.trim()} so that I can become ${person.trim()}.`
      : `After ${anchor.trim()}, I will ${habitText.trim()} so that I can become ${person.trim()}.`;
  const stmtOk =
    kind === "create"
      ? !!(habitText.trim() && timeLocation.trim() && person.trim())
      : kind === "replace"
      ? !!(
          badHabit.trim() &&
          habitText.trim() &&
          timeLocation.trim() &&
          person.trim()
        )
      : !!(anchor.trim() && habitText.trim() && person.trim());
  const cueLabel =
    kind === "stack"
      ? `after ${anchor.trim()}`
      : kind === "replace"
      ? `instead of ${badHabit.trim()}`
      : timeLocation.trim();
  const fmtTime = (t) => {
    const [h, m] = t.split(":").map(Number);
    const hh = h % 12 === 0 ? 12 : h % 12;
    return `${hh}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  };
  const toggleDay = (d) =>
    setDays((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));
  const sortedDays = DAYS.filter((d) => days.includes(d));

  function PB() {
    return (
      <div
        style={{
          height: 4,
          background: T.br,
          borderRadius: 4,
          marginBottom: 26,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            background: T.blue,
            borderRadius: 4,
            width: `${(step / TOTAL) * 100}%`,
            transition: "width 0.4s ease",
          }}
        />
      </div>
    );
  }
  function SH({ n, chapter, title, sub }) {
    return (
      <>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontFamily: M,
              fontSize: 13,
              color: T.txH,
            }}
          >
            {n} of {TOTAL}
          </span>
          <span
            style={{
              fontFamily: M,
              fontSize: 13,
              color: T.txH,
            }}
          >
            {chapter}
          </span>
        </div>
        <div
          style={{
            fontFamily: F,
            fontWeight: 700,
            fontSize: 30,
            color: T.tx,
            lineHeight: 1.15,
            marginBottom: 8,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 15,
            color: T.txS,
            fontWeight: 400,
            lineHeight: 1.6,
            marginBottom: 22,
          }}
        >
          {sub}
        </div>
      </>
    );
  }
  function BK({ to }) {
    return (
      <button
        onClick={() => setStep(to)}
        style={{
          background: "none",
          border: "none",
          color: T.blue,
          fontFamily: S,
          fontWeight: 700,
          fontSize: 15,
          cursor: "pointer",
          alignSelf: "flex-start",
          padding: 0,
          marginBottom: 16,
        }}
      >
        ‹ Back
      </button>
    );
  }

  if (step === 0)
    return (
      <div style={wrap}>
        <div style={{ ...pad, justifyContent: "center" }}>
          <div style={{ textAlign: "center", marginBottom: 26 }}>
            <div
              style={{
                width: 34,
                height: 34,
                margin: "0 auto 18px",
                color: T.tx,
              }}
            >
              <svg
                viewBox="0 0 28 28"
                fill="none"
                style={{ width: "100%", height: "100%" }}
              >
                <polygon
                  points="14,2 26,10 26,18 14,26 2,18 2,10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinejoin="round"
                />
                <polygon
                  points="14,6 22,11 22,17 14,22 6,17 6,11"
                  stroke="currentColor"
                  strokeWidth="1"
                  fill="none"
                  strokeLinejoin="round"
                  opacity="0.4"
                />
              </svg>
            </div>
            <div
              style={{
                fontFamily: F,
                fontWeight: 700,
                fontSize: 34,
                color: T.tx,
                lineHeight: 1,
                marginBottom: 10,
              }}
            >
              Add a habit
            </div>
            <div
              style={{
                fontSize: 15,
                color: T.txS,
                fontWeight: 400,
                lineHeight: 1.7,
                maxWidth: 280,
                margin: "0 auto",
              }}
            >
              Three ways to build. Pick the one that fits.
            </div>
          </div>
          {[
            {
              k: "create",
              t: "Create a habit",
              d: "Start something new, tied to who you're becoming.",
            },
            {
              k: "replace",
              t: "Replace a bad habit",
              d: "Swap a habit that isn't serving you for one that does.",
            },
            {
              k: "stack",
              t: "Add to a routine",
              d: "Attach the new habit to one you already do.",
            },
          ].map((o) => (
            <button
              key={o.k}
              onClick={() => {
                setKind(o.k);
                setStep(1);
              }}
              style={{
                width: "100%",
                textAlign: "left",
                background: T.sf,
                border: "none",
                borderRadius: 16,
                padding: "16px 18px",
                cursor: "pointer",
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  fontFamily: S,
                  fontSize: 17,
                  fontWeight: 600,
                  color: T.tx,
                  marginBottom: 3,
                }}
              >
                {o.t}
              </div>
              <div
                style={{
                  fontSize: 15,
                  color: T.txS,
                  fontWeight: 400,
                  lineHeight: 1.5,
                  fontFamily: S,
                }}
              >
                {o.d}
              </div>
            </button>
          ))}
          <button onClick={onCancel} style={sec}>
            Maybe later
          </button>
        </div>
      </div>
    );

  if (step === 1)
    return (
      <div style={wrap}>
        <div style={pad}>
          <BK to={0} />
          <PB />
          <SH
            n="Step 1"
            chapter={
              kind === "create"
                ? "New habit"
                : kind === "replace"
                ? "Replace a habit"
                : "Add to a routine"
            }
            title="Design your statement."
            sub={
              kind === "create"
                ? "Fill in the blanks. A habit with a time, a place, and an identity behind it is hard to skip."
                : kind === "replace"
                ? "Name the habit you're done with, and what takes its place."
                : "Anchor the new habit to something you already do every day."
            }
          />
          {kind === "replace" && (
            <>
              <div style={lbl}>I will replace</div>
              <input
                autoFocus
                value={badHabit}
                onChange={(e) => setBadHabit(e.target.value)}
                placeholder="e.g. scrolling in bed"
                style={inp}
              />
              <div style={lbl}>With</div>
              <input
                value={habitText}
                onChange={(e) => setHabitText(e.target.value)}
                placeholder="e.g. reading 10 pages"
                style={inp}
              />
            </>
          )}
          {kind === "stack" && (
            <>
              <div style={lbl}>After</div>
              <input
                autoFocus
                value={anchor}
                onChange={(e) => setAnchor(e.target.value)}
                placeholder="e.g. I pour my morning coffee"
                style={inp}
              />
              <div style={lbl}>I will</div>
              <input
                value={habitText}
                onChange={(e) => setHabitText(e.target.value)}
                placeholder="e.g. do 10 pushups"
                style={inp}
              />
            </>
          )}
          {kind === "create" && (
            <>
              <div style={lbl}>I will</div>
              <input
                autoFocus
                value={habitText}
                onChange={(e) => setHabitText(e.target.value)}
                placeholder="e.g. read 10 pages"
                style={inp}
              />
            </>
          )}
          {kind !== "stack" && (
            <>
              <div style={lbl}>At (time & location)</div>
              <input
                value={timeLocation}
                onChange={(e) => setTimeLocation(e.target.value)}
                placeholder="e.g. 9 PM, on the couch"
                style={inp}
              />
            </>
          )}
          <div style={lbl}>So that I can become</div>
          <input
            value={person}
            onChange={(e) => setPerson(e.target.value)}
            placeholder="e.g. a reader"
            style={inp}
          />
          <div
            style={{
              background: T.inp,
              border: "none",
              borderRadius: 14,
              padding: "12px 14px",
              marginTop: 16,
            }}
          >
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                fontWeight: 700,
                marginBottom: 5,
              }}
            >
              Your statement
            </div>
            <div
              style={{
                fontSize: 15,
                color: stmtOk ? T.tx : T.txH,
                fontWeight: 600,
                lineHeight: 1.6,
              }}
            >
              {stmtOk
                ? `"${statement}"`
                : "Fill in the blanks above to see it."}
            </div>
          </div>
          <button
            onClick={() => {
              if (!stmtOk) return;
              if (!shortName.trim())
                setShortName(habitText.trim().slice(0, 28));
              setStep(2);
            }}
            style={prim(stmtOk)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  if (step === 2)
    return (
      <div style={wrap}>
        <div style={pad}>
          <BK to={1} />
          <PB />
          <SH
            n="Step 2"
            chapter="Schedule"
            title="Which days?"
            sub="Pick the days this habit happens. Consistency beats intensity."
          />
          <div
            style={{
              display: "flex",
              gap: 7,
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            {DAYS.map((d) => {
              const on = days.includes(d);
              return (
                <div
                  key={d}
                  onClick={() => toggleDay(d)}
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: on ? T.ac : T.inp,
                    color: on ? T.acTx : T.txS,
                    border: "none",
                    fontFamily: M,
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {d}
                </div>
              );
            })}
          </div>
          <button
            onClick={() => setDays(days.length === 7 ? [] : [...DAYS])}
            style={{
              background: "none",
              border: "none",
              color: T.txS,
              fontFamily: S,
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              alignSelf: "flex-start",
              padding: 0,
            }}
          >
            {days.length === 7 ? "Clear all" : "Every day"}
          </button>
          <button
            onClick={() => days.length > 0 && setStep(3)}
            style={prim(days.length > 0)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  if (step === 3)
    return (
      <div style={wrap}>
        <div style={pad}>
          <BK to={2} />
          <PB />
          <SH
            n="Step 3"
            chapter="Measure it"
            title="What's your daily goal?"
            sub="How much, and how you'll measure it."
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginBottom: 18,
            }}
          >
            <button
              onClick={() => setGoalCount(Math.max(1, goalCount - 1))}
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: T.inp,
                border: "none",
                color: T.tx,
                fontSize: 20,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: S,
              }}
            >
              −
            </button>
            <div
              style={{
                fontFamily: F,
                fontWeight: 700,
                fontSize: 34,
                color: T.tx,
                minWidth: 70,
                textAlign: "center",
              }}
            >
              {goalCount}
            </div>
            <button
              onClick={() => setGoalCount(goalCount + 1)}
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: T.inp,
                border: "none",
                color: T.tx,
                fontSize: 20,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: S,
              }}
            >
              +
            </button>
          </div>
          <div style={{ ...lbl, margin: "0 0 8px" }}>Measured in</div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 7,
              marginBottom: 16,
            }}
          >
            {UNITS.map((u) => {
              const on = goalUnit === u;
              return (
                <div
                  key={u}
                  onClick={() => setGoalUnit(u)}
                  style={{
                    padding: "8px 13px",
                    borderRadius: 14,
                    background: on ? T.ac : T.inp,
                    color: on ? T.acTx : T.txS,
                    border: "none",
                    fontFamily: S,
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {u}
                </div>
              );
            })}
          </div>
          <div
            style={{
              fontFamily: M,
              fontSize: 14,
              color: T.txH,
            }}
          >
            {goalCount} {goalUnit} per day, on habit days.
          </div>
          <button onClick={() => setStep(4)} style={prim(true)}>
            Continue
          </button>
        </div>
      </div>
    );

  if (step === 4)
    return (
      <div style={wrap}>
        <div style={pad}>
          <BK to={3} />
          <PB />
          <SH
            n="Step 4"
            chapter="Time"
            title="When exactly?"
            sub="Give the habit a specific time on the days you chose. A habit with a home on your clock gets done."
          />
          <div style={{ ...lbl, margin: "0 0 6px" }}>Habit time</div>
          <input
            type="time"
            value={habitTime}
            onChange={(e) => setHabitTime(e.target.value)}
            style={{ ...inp, colorScheme: darkMode ? "dark" : "light" }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: T.sf,
              border: "none",
              borderRadius: 14,
              padding: "14px 16px",
              marginTop: 16,
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: S,
                  fontSize: 16,
                  fontWeight: 600,
                  color: T.tx,
                  marginBottom: 2,
                }}
              >
                Send me a reminder
              </div>
              <div
                style={{
                  fontSize: 14,
                  color: T.txS,
                  fontWeight: 400,
                  lineHeight: 1.5,
                  fontFamily: S,
                }}
              >
                Reminders arrive with the iPhone app. Your choice is saved.
              </div>
            </div>
            <div
              onClick={() => setReminder(!reminder)}
              style={{
                width: 46,
                height: 26,
                borderRadius: 14,
                background: reminder ? T.ac : T.inp,
                border: "none",
                position: "relative",
                cursor: "pointer",
                transition: "background 0.2s",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 2,
                  left: reminder ? 22 : 2,
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  background: reminder ? T.acTx : T.txH,
                  transition: "left 0.2s",
                }}
              />
            </div>
          </div>
          <button onClick={() => setStep(5)} style={prim(true)}>
            Continue
          </button>
        </div>
      </div>
    );

  if (step === 5)
    return (
      <div style={wrap}>
        <div style={pad}>
          <BK to={4} />
          <PB />
          <SH
            n="Step 5"
            chapter="Name it"
            title="Name your habit."
            sub="Short and clear — this is what you'll see on your card every day."
          />
          <input
            autoFocus
            value={shortName}
            onChange={(e) => setShortName(e.target.value)}
            placeholder="e.g. Morning run"
            style={{ ...inp, marginBottom: 14 }}
            maxLength={28}
          />

          <button
            onClick={() => shortName.trim() && setStep(6)}
            style={prim(shortName.trim().length > 0)}
          >
            Review my habit
          </button>
        </div>
      </div>
    );

  if (step === 6) {
    return (
      <div style={wrap}>
        <div style={{ ...pad, justifyContent: "center" }}>
          <div style={{ textAlign: "center", marginBottom: 22 }}>
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                marginBottom: 8,
              }}
            >
              Your habit
            </div>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: color,
                margin: "0 auto 12px",
              }}
            />
            <div
              style={{
                fontFamily: F,
                fontWeight: 700,
                fontSize: 32,
                color: T.tx,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
                marginBottom: 10,
              }}
            >
              {shortName}
            </div>
            <div
              style={{
                fontSize: 15,
                color: color,
                fontWeight: 600,
                lineHeight: 1.6,
                maxWidth: 290,
                margin: "0 auto",
              }}
            >
              "{statement}"
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              marginBottom: 24,
            }}
          >
            {[
              {
                label: "Days",
                val:
                  sortedDays.length === 7
                    ? "Every day"
                    : sortedDays.join(" · "),
                n: "01",
              },
              { label: "Daily goal", val: `${goalCount} ${goalUnit}`, n: "02" },
              { label: "Habit time", val: fmtTime(habitTime), n: "03" },
              {
                label: "Reminder",
                val: reminder ? `On — ${fmtTime(habitTime)}` : "Off",
                n: "04",
              },
            ].map((item) => (
              <div
                key={item.n}
                style={{
                  background: T.sf,
                  border: "none",
                  borderRadius: 14,
                  padding: "13px 15px",
                  display: "flex",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    fontFamily: M,
                    fontSize: 14,
                    color: color,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {item.n}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: M,
                      fontSize: 13,
                      color: T.txH,
                      fontWeight: 700,
                      marginBottom: 3,
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      color: T.tx,
                      fontWeight: 600,
                      lineHeight: 1.45,
                    }}
                  >
                    {item.val}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() =>
              onComplete({
                kind,
                statement,
                shortName: shortName.trim(),
                color,
                identity: person.trim(),
                cue: cueLabel,
                habitText: habitText.trim(),
                timeLocation: timeLocation.trim(),
                badHabit: badHabit.trim(),
                anchor: anchor.trim(),
                days: sortedDays,
                goalCount,
                goalUnit,
                habitTime,
                reminder,
              })
            }
            style={{ ...prim(true), marginTop: 0 }}
          >
            Create habit
          </button>
          <button onClick={() => setStep(5)} style={sec}>
            ‹ Back
          </button>
        </div>
      </div>
    );
  }
  return null;
}

function ReclaimFlow({ onComplete, onCancel, T, darkMode }) {
  const [step, setStep] = useState(0);
  const [behavior, setBehavior] = useState("");
  const [cue, setCue] = useState("");
  const [craving, setCraving] = useState("");
  const [oldIdentity, setOldIdentity] = useState("");
  const [newIdentity, setNewIdentity] = useState("");
  const [environment, setEnvironment] = useState("");
  const [replacement, setReplacement] = useState("");
  const [statement, setStatement] = useState("");
  const M = SYS;
  const F = SYS;
  const S = SYS;
  const TOTAL = 8;

  const inp = {
    width: "100%",
    background: T.inp,
    border: "none",
    borderRadius: 14,
    padding: "14px 16px",
    color: T.tx,
    fontFamily: S,
    fontSize: 17,
    fontWeight: 600,
    outline: "none",
    resize: "none",
    lineHeight: 1.5,
    boxSizing: "border-box",
  };
  const prim = (ok) => ({
    width: "100%",
    padding: "15px",
    background: ok ? T.ac : T.inp,
    border: "none",
    borderRadius: 14,
    color: ok ? T.acTx : T.txH,
    fontSize: 17,
    fontWeight: 600,
    cursor: ok ? "pointer" : "default",
    fontFamily: S,
    opacity: ok ? 1 : 0.5,
    marginTop: 24,
  });
  const sec = {
    width: "100%",
    padding: "13px",
    background: "transparent",
    border: "none",
    borderRadius: 14,
    color: T.txS,
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: S,
    marginTop: 8,
  };

  function ProgressBar() {
    return (
      <div
        style={{
          height: 4,
          background: T.br,
          borderRadius: 4,
          marginBottom: 26,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            background: T.blue,
            borderRadius: 4,
            width: `${(step / TOTAL) * 100}%`,
            transition: "width 0.4s ease",
          }}
        />
      </div>
    );
  }
  function StepHead({ n, chapter, title, sub }) {
    return (
      <>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontFamily: M,
              fontSize: 13,
              color: T.txH,
            }}
          >
            {n} of {TOTAL}
          </span>
          <span
            style={{
              fontFamily: M,
              fontSize: 13,
              color: T.txH,
            }}
          >
            {chapter}
          </span>
        </div>
        <div
          style={{
            fontFamily: F,
            fontWeight: 700,
            fontSize: 30,
            color: T.tx,
            lineHeight: 1.15,
            marginBottom: 8,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 15,
            color: T.txS,
            fontWeight: 400,
            lineHeight: 1.6,
            marginBottom: 22,
          }}
        >
          {sub}
        </div>
      </>
    );
  }

  const wrap = {
    position: "absolute",
    inset: 0,
    zIndex: 96,
    background: T.bg,
    display: "flex",
    flexDirection: "column",
    animation: "slideUp 0.42s cubic-bezier(0.32,0.72,0,1)",
  };
  const pad = {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    padding:
      "calc(env(safe-area-inset-top) + 24px) 20px calc(env(safe-area-inset-bottom) + 28px)",
    overflowY: "auto",
    minHeight: 0,
  };

  // Step 0 — Intro
  if (step === 0)
    return (
      <div style={wrap}>
        <div style={{ ...pad, justifyContent: "center", textAlign: "center" }}>
          <div
            style={{
              width: 40,
              height: 40,
              margin: "0 auto 22px",
              color: T.tx,
            }}
          >
            <svg
              viewBox="0 0 28 28"
              fill="none"
              style={{ width: "100%", height: "100%" }}
            >
              <polygon
                points="14,2 26,10 26,18 14,26 2,18 2,10"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
                strokeLinejoin="round"
              />
              <polygon
                points="14,6 22,11 22,17 14,22 6,17 6,11"
                stroke="currentColor"
                strokeWidth="1"
                fill="none"
                strokeLinejoin="round"
                opacity="0.4"
              />
            </svg>
          </div>
          <div
            style={{
              fontFamily: F,
              fontWeight: 700,
              fontSize: 34,
              color: T.tx,
              lineHeight: 1,
              marginBottom: 12,
            }}
          >
            Reclaim a habit
          </div>
          <div
            style={{
              width: 40,
              height: 1,
              background: T.br,
              margin: "0 auto 18px",
            }}
          />
          <div
            style={{
              fontSize: 16,
              color: T.txS,
              lineHeight: 1.75,
              fontWeight: 400,
              maxWidth: 290,
              margin: "0 auto 14px",
            }}
          >
            You don't break a bad habit by fighting it. You reclaim the identity
            it stole from you — one small system at a time.
          </div>
          <button
            onClick={() => setStep(1)}
            style={{ ...prim(true), marginTop: 0 }}
          >
            Begin
          </button>
          <button onClick={onCancel} style={sec}>
            Maybe later
          </button>
        </div>
      </div>
    );

  // Step 1 — Name the behavior
  if (step === 1)
    return (
      <div style={wrap}>
        <div style={pad}>
          <ProgressBar />
          <StepHead
            n="Step 1"
            chapter="Awareness"
            title="What do you want to reclaim?"
            sub="Name the behavior honestly. The one that's been voting against who you want to be."
          />
          <textarea
            autoFocus
            rows={2}
            value={behavior}
            onChange={(e) => setBehavior(e.target.value)}
            placeholder="e.g. Scrolling my phone until 2am"
            style={inp}
          />
          <div
            style={{
              fontFamily: M,
              fontSize: 14,
              color: T.txH,
              lineHeight: 1.6,
              marginTop: 8,
            }}
          >
            Be specific. "Staying up late on my phone" beats "bad sleep."
          </div>
          <button
            onClick={() => behavior.trim() && setStep(2)}
            style={prim(behavior.trim().length > 0)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  // Step 2 — Find the cue
  if (step === 2)
    return (
      <div style={wrap}>
        <div style={pad}>
          <ProgressBar />
          <StepHead
            n="Step 2"
            chapter="The trigger"
            title="What triggers it?"
            sub="Every habit starts with a cue. Time, place, emotion, or the people around you. Find the trigger and you can change the environment."
          />
          <textarea
            autoFocus
            rows={3}
            value={cue}
            onChange={(e) => setCue(e.target.value)}
            placeholder="e.g. When I get in bed, I grab my phone out of boredom"
            style={inp}
          />
          <div
            style={{
              background: T.inp,
              border: "none",
              borderRadius: 14,
              padding: "12px 14px",
              marginTop: 12,
            }}
          >
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                fontWeight: 700,
                marginBottom: 5,
              }}
            >
              Why it matters
            </div>
            <div style={{ fontSize: 15, color: T.txS, lineHeight: 1.6 }}>
              A small change around you is easier to keep than a promise to try
              harder.
            </div>
          </div>
          <button
            onClick={() => cue.trim() && setStep(3)}
            style={prim(cue.trim().length > 0)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  // Step 3 — The craving underneath
  if (step === 3)
    return (
      <div style={wrap}>
        <div style={pad}>
          <ProgressBar />
          <StepHead
            n="Step 3"
            chapter="The need"
            title="What are you really after?"
            sub="Every behavior serves a deeper need. You're not chasing the phone — you're chasing the feeling it gives you. Name it."
          />
          <textarea
            autoFocus
            rows={3}
            value={craving}
            onChange={(e) => setCraving(e.target.value)}
            placeholder="e.g. I'm avoiding the silence. I don't want to be alone with my thoughts."
            style={inp}
          />
          <div
            style={{
              fontFamily: M,
              fontSize: 14,
              color: T.txH,
              lineHeight: 1.6,
              marginTop: 8,
            }}
          >
            The craving isn't the enemy. It's information. Once you see the real
            need, you can meet it a better way.
          </div>
          <button
            onClick={() => craving.trim() && setStep(4)}
            style={prim(craving.trim().length > 0)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  // Step 4 — The identity conflict
  if (step === 4)
    return (
      <div style={wrap}>
        <div style={pad}>
          <ProgressBar />
          <StepHead
            n="Step 4"
            chapter="Identity"
            title="Who does this make you?"
            sub="This is the hardest question. When you do this behavior, who are you being? And who do you want to be instead?"
          />
          <div
            style={{
              fontFamily: M,
              fontSize: 13,
              color: T.txH,
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            The person this makes me
          </div>
          <textarea
            autoFocus
            rows={2}
            value={oldIdentity}
            onChange={(e) => setOldIdentity(e.target.value)}
            placeholder="e.g. Someone who's always tired and behind"
            style={{ ...inp, marginBottom: 14 }}
          />
          <div
            style={{
              fontFamily: M,
              fontSize: 13,
              color: T.txH,
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            The person I want to be
          </div>
          <textarea
            rows={2}
            value={newIdentity}
            onChange={(e) => setNewIdentity(e.target.value)}
            placeholder="e.g. Someone who protects their rest like a pro"
            style={inp}
          />
          <button
            onClick={() => oldIdentity.trim() && setStep(5)}
            style={prim(oldIdentity.trim().length > 0)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  // Step 5 — Design the environment
  if (step === 5)
    return (
      <div style={wrap}>
        <div style={pad}>
          <ProgressBar />
          <StepHead
            n="Step 5"
            chapter="Your space"
            title="Change the environment."
            sub="Don't rely on willpower. Add friction. What's one change to your space that makes the old behavior harder to start?"
          />
          <textarea
            autoFocus
            rows={3}
            value={environment}
            onChange={(e) => setEnvironment(e.target.value)}
            placeholder="e.g. Charge my phone in the kitchen, not my bedroom"
            style={inp}
          />
          <div
            style={{
              background: T.inp,
              border: "none",
              borderRadius: 14,
              padding: "12px 14px",
              marginTop: 12,
            }}
          >
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                fontWeight: 700,
                marginBottom: 5,
              }}
            >
              Why this works
            </div>
            <div style={{ fontSize: 15, color: T.txS, lineHeight: 1.6 }}>
              "Make the cue invisible." Twenty seconds of added friction is
              often enough to break the automatic loop.
            </div>
          </div>
          <button
            onClick={() => environment.trim() && setStep(6)}
            style={prim(environment.trim().length > 0)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  // Step 6 — The replacement
  if (step === 6)
    return (
      <div style={wrap}>
        <div style={pad}>
          <ProgressBar />
          <StepHead
            n="Step 6"
            chapter="The swap"
            title="What will you do instead?"
            sub="You can't just delete a habit — you replace it. When the cue hits, what's the new response that meets the same craving?"
          />
          <textarea
            autoFocus
            rows={3}
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            placeholder="e.g. Read 5 pages of a book instead of scrolling"
            style={inp}
          />
          <div
            style={{
              fontFamily: M,
              fontSize: 14,
              color: T.txH,
              lineHeight: 1.6,
              marginTop: 8,
            }}
          >
            Same cue. Same craving met. Better action. That's the swap.
          </div>
          <button
            onClick={() => {
              if (replacement.trim()) {
                setStatement(
                  `I am someone who ${newIdentity
                    .trim()
                    .toLowerCase()
                    .replace(/^someone who /, "")}`
                );
                setStep(7);
              }
            }}
            style={prim(replacement.trim().length > 0)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  // Step 7 — The new identity statement
  if (step === 7)
    return (
      <div style={wrap}>
        <div style={pad}>
          <ProgressBar />
          <StepHead
            n="Step 7"
            chapter="New identity"
            title="Write your new identity."
            sub="This is what you'll track. Not 'don't do the bad thing' — but the identity you vote for every time you resist."
          />
          <div
            style={{
              background: T.inp,
              border: "none",
              borderRadius: 14,
              padding: "12px 14px",
              marginBottom: 12,
              cursor: "pointer",
            }}
            onClick={() =>
              setStatement(
                `I am someone who ${newIdentity
                  .trim()
                  .toLowerCase()
                  .replace(/^someone who /, "")}`
              )
            }
          >
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Suggested — tap to use
            </div>
            <div
              style={{
                fontSize: 15,
                color: T.txS,
                lineHeight: 1.5,
              }}
            >
              "I am someone who{" "}
              {newIdentity
                .trim()
                .toLowerCase()
                .replace(/^someone who /, "")}
              "
            </div>
          </div>
          <textarea
            autoFocus
            rows={3}
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder="I am someone who..."
            style={inp}
          />
          <div
            style={{
              fontFamily: M,
              fontSize: 14,
              color: T.txH,
              lineHeight: 1.6,
              marginTop: 8,
            }}
          >
            Every day you hold this, you cast a vote for this identity.
          </div>
          <button
            onClick={() => statement.trim() && setStep(8)}
            style={prim(statement.trim().length > 0)}
          >
            See my system
          </button>
        </div>
      </div>
    );

  // Step 8 — Summary / the system
  if (step === 8) {
    const color = AMBER;
    return (
      <div style={wrap}>
        <div style={{ ...pad, justifyContent: "center" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div
              style={{
                fontFamily: M,
                fontSize: 13,
                color: T.txH,
                marginBottom: 8,
              }}
            >
              Your reclaim system
            </div>
            <div
              style={{
                fontFamily: F,
                fontWeight: 700,
                fontSize: 30,
                color: T.tx,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
              }}
            >
              {statement}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              marginBottom: 24,
            }}
          >
            {[
              { label: "The cue to watch", val: cue, n: "01" },
              { label: "The craving underneath", val: craving, n: "02" },
              { label: "Environment change", val: environment, n: "03" },
              { label: "Do this instead", val: replacement, n: "04" },
            ].map((item) => (
              <div
                key={item.n}
                style={{
                  background: T.sf,
                  border: "none",
                  borderRadius: 14,
                  padding: "13px 15px",
                  display: "flex",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    fontFamily: M,
                    fontSize: 14,
                    color: color,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {item.n}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: M,
                      fontSize: 13,
                      color: T.txH,
                      fontWeight: 700,
                      marginBottom: 3,
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      color: T.tx,
                      fontWeight: 600,
                      lineHeight: 1.45,
                    }}
                  >
                    {item.val}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() =>
              onComplete({
                name: statement,
                color,
                cue,
                craving,
                environment,
                replacement,
                oldBehavior: behavior,
              })
            }
            style={{ ...prim(true), marginTop: 0 }}
          >
            Add to my daily reclaim ✦
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function VideoSplash({ onDone }) {
  const ref = useRef(null);
  const [blocked, setBlocked] = useState(false);
  // Auto-advance after the video ends OR after a max timeout (in case video missing)
  useEffect(() => {
    const v = ref.current;
    let cancelled = false;
    const t = setTimeout(onDone, 9000); // fallback if video doesn't fire onEnded
    if (v) {
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          if (!cancelled) setBlocked(true);
        });
      }
    }
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, []);
  return (
    <div
      onClick={() => {
        if (blocked) {
          const v = ref.current;
          if (v) {
            setBlocked(false);
            v.play().catch(function () {
              onDone();
            });
          }
          return;
        }
        onDone();
      }}
      style={{
        width: "100%",
        height: "100%",
        background: "#000",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
      }}
    >
      <video
        ref={ref}
        autoPlay
        muted
        playsInline
        onEnded={onDone}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        src="/black-diamond-intro_1.mp4"
      ></video>
      {blocked && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            background: "rgba(0,0,0,0.55)",
            zIndex: 5,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              color: "#fff",
            }}
          >
            ▶
          </div>
          <div
            style={{
              fontFamily: SYS,
              fontSize: 13,
              color: "rgba(255,255,255,0.65)",
            }}
          >
            Tap to play
          </div>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: SYS,
          fontSize: 13,
          color: "rgba(255,255,255,0.3)",
        }}
      >
        tap to skip
      </div>
    </div>
  );
}

function Welcome({ onEnter, onSignIn }) {
  const F = SYS;
  const S = SYS;
  const [ui, setUi] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setUi(true), 350);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        background: "#000",
      }}
    >
      {/* vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom,rgba(0,0,0,0.55) 0%,transparent 30%,transparent 50%,rgba(0,0,0,0.98) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* centered brand */}
      <div
        style={{
          position: "absolute",
          top: "30%",
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "0 26px",
          opacity: ui ? 1 : 0,
          transform: ui ? "scale(1)" : "scale(0.92)",
          transition: "opacity 0.9s ease 0.3s, transform 0.9s ease 0.3s",
        }}
      >
        <div
          style={{ width: 110, height: 110, color: "#fff", marginBottom: 28 }}
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            style={{ width: "100%", height: "100%" }}
          >
            <polygon
              points="14,2 26,10 26,18 14,26 2,18 2,10"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
              strokeLinejoin="round"
            />
            <polygon
              points="14,6 22,11 22,17 14,22 6,17 6,11"
              stroke="currentColor"
              strokeWidth="1"
              fill="none"
              strokeLinejoin="round"
              opacity="0.4"
            />
          </svg>
        </div>
        <div
          style={{
            fontFamily: TITLE,
            fontWeight: 800,
            fontSize: 44,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            color: "#fff",
          }}
        >
          Black
          <br />
          Diamond
        </div>
      </div>

      {/* bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "0 26px 44px",
          opacity: ui ? 1 : 0,
          transform: ui ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 0.9s ease 0.6s, transform 0.9s ease 0.6s",
        }}
      >
        <button
          onClick={onEnter}
          style={{
            width: "100%",
            padding: "17px",
            background: "#fff",
            border: "none",
            borderRadius: 16,
            color: "#000",
            fontSize: 17,
            fontWeight: 600,
            cursor: "pointer",
            marginBottom: 10,
            fontFamily: S,
          }}
        >
          Build something that lasts
        </button>
        <button
          onClick={onSignIn}
          style={{
            width: "100%",
            padding: "14px",
            background: "rgba(255,255,255,0.07)",
            border: "none",
            borderRadius: 16,
            color: "rgba(255,255,255,0.75)",
            fontSize: 16,
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: S,
          }}
        >
          I already have a squad
        </button>
      </div>
    </div>
  );
}

function SignIn({ onBack, onComplete }) {
  const F = SYS;
  const M = SYS;
  const S = SYS;
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function sendLink() {
    if (!email.trim() || busy) return;
    setBusy(true);
    setErr("");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    if (error) setErr(error.message);
    else setSent(true);
  }
  const inputStyle = {
    width: "100%",
    padding: "15px 16px",
    background: "rgba(255,255,255,0.06)",
    border: "none",
    borderRadius: 14,
    color: "#fff",
    fontSize: 17,
    fontFamily: S,
    outline: "none",
    boxSizing: "border-box",
    marginBottom: 12,
  };
  const primaryBtn = {
    width: "100%",
    padding: "16px",
    background: "#fff",
    border: "none",
    borderRadius: 14,
    color: "#000",
    fontSize: 16,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: S,
    marginBottom: 12,
  };
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        background: "#000",
        display: "flex",
        flexDirection: "column",
        padding:
          "calc(env(safe-area-inset-top) + 28px) 20px calc(env(safe-area-inset-bottom) + 28px)",
      }}
    >
      <button
        onClick={onBack}
        style={{
          background: "none",
          border: "none",
          color: BLUE,
          fontSize: 16,
          cursor: "pointer",
          fontFamily: S,
          fontWeight: 700,
          alignSelf: "flex-start",
          padding: "0 0 36px",
        }}
      >
        ‹ Back
      </button>
      <div style={{ width: 36, height: 36, color: "#fff", marginBottom: 20 }}>
        <svg
          viewBox="0 0 28 28"
          fill="none"
          style={{ width: "100%", height: "100%" }}
        >
          <polygon
            points="14,2 26,10 26,18 14,26 2,18 2,10"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            strokeLinejoin="round"
          />
          <polygon
            points="14,6 22,11 22,17 14,22 6,17 6,11"
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
            strokeLinejoin="round"
            opacity="0.4"
          />
        </svg>
      </div>
      <div
        style={{
          fontFamily: F,
          fontWeight: 700,
          fontSize: 34,
          color: "#fff",
          lineHeight: 1,
          marginBottom: 24,
        }}
      >
        Welcome in
      </div>
      <button
        onClick={async () => {
          await supabase.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: window.location.origin },
          });
        }}
        style={{
          width: "100%",
          padding: "16px",
          background: "#fff",
          border: "none",
          borderRadius: 14,
          color: "#000",
          fontSize: 16,
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: S,
          marginBottom: 16,
        }}
      >
        Continue with Google
      </button>
      <div
        className="si-legal"
        style={{
          fontSize: 14,
          color: "rgba(235,235,245,.62)",
          textAlign: "center",
          lineHeight: 1.6,
          marginTop: "auto",
        }}
      >
        By continuing you agree to the{" "}
        <a href="/rules.html" target="_blank" rel="noreferrer">
          community rules
        </a>{" "}
        and{" "}
        <a href="/privacy.html" target="_blank" rel="noreferrer">
          privacy policy
        </a>
        .
      </div>
    </div>
  );
}

function Onboarding({ onComplete, T, darkMode }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [squadChoice, setSquadChoice] = useState(null);
  const [squadName, setSquadName] = useState("");
  const [squadCode, setSquadCode] = useState("");
  const F = SYS;
  const M = SYS;
  const S = SYS;
  const TOTAL = 2;

  const inp = {
    width: "100%",
    background: T.inp,
    border: "none",
    borderRadius: 14,
    padding: "15px 16px",
    color: T.tx,
    fontFamily: S,
    fontSize: 17,
    fontWeight: 600,
    outline: "none",
    resize: "none",
    lineHeight: 1.5,
    boxSizing: "border-box",
  };
  const prim = (ok) => ({
    width: "100%",
    padding: "16px",
    background: ok ? T.ac : T.inp,
    border: "none",
    borderRadius: 14,
    color: ok ? T.acTx : T.txH,
    fontSize: 17,
    fontWeight: 600,
    cursor: ok ? "pointer" : "default",
    fontFamily: S,
    opacity: ok ? 1 : 0.5,
    marginTop: 24,
  });
  const back = {
    background: "none",
    border: "none",
    color: T.blue,
    fontSize: 16,
    cursor: "pointer",
    fontFamily: S,
    fontWeight: 700,
    alignSelf: "flex-start",
    padding: 0,
    marginBottom: 24,
  };
  const wrap = {
    width: "100%",
    height: "100%",
    background: T.bg,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  };
  const pad = {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    padding:
      "calc(env(safe-area-inset-top) + 28px) 20px calc(env(safe-area-inset-bottom) + 28px)",
    overflowY: "auto",
  };

  function PB() {
    return (
      <div
        style={{
          height: 4,
          background: T.br,
          borderRadius: 4,
          marginBottom: 30,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            background: T.blue,
            borderRadius: 4,
            width: `${((step + 1) / TOTAL) * 100}%`,
            transition: "width 0.4s ease",
          }}
        />
      </div>
    );
  }
  function Head({ n, title, sub }) {
    return (
      <>
        <div
          style={{
            fontFamily: M,
            fontSize: 13,
            color: T.txH,
            marginBottom: 12,
          }}
        >
          {n} of {TOTAL}
        </div>
        <div
          style={{
            fontFamily: F,
            fontWeight: 700,
            fontSize: 32,
            color: T.tx,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            marginBottom: 10,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 16,
            color: T.txS,
            fontWeight: 400,
            lineHeight: 1.6,
            marginBottom: 26,
          }}
        >
          {sub}
        </div>
      </>
    );
  }

  // Step 0 — Name
  if (step === 0)
    return (
      <div style={wrap}>
        <div style={pad}>
          <PB />
          <Head
            n="Step 1"
            title={"What's your name?"}
            sub="This is how your squad will see you on the leaderboard."
          />
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            style={inp}
            maxLength={20}
          />
          <button
            onClick={() => name.trim() && setStep(1)}
            style={prim(name.trim().length > 0)}
          >
            Continue
          </button>
        </div>
      </div>
    );

  // Step 1 — Squad
  if (step === 1)
    return (
      <div style={wrap}>
        <div style={pad}>
          <button onClick={() => setStep(0)} style={back}>
            ‹ Back
          </button>
          <PB />
          <Head
            n="Step 2"
            title="Your squad."
            sub="Black Diamond works best with your people. Start a new squad or join one with a code."
          />
          <div
            onClick={() => setSquadChoice("create")}
            style={{
              background: squadChoice === "create" ? T.ac : T.inp,
              border: "none",
              borderRadius: 16,
              padding: "16px 18px",
              cursor: "pointer",
              marginBottom: 10,
              transition: "all 0.15s",
            }}
          >
            <div
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: squadChoice === "create" ? T.acTx : T.tx,
                marginBottom: 3,
              }}
            >
              Start a new squad
            </div>
            <div
              style={{
                fontSize: 15,
                color: squadChoice === "create" ? T.acTx : T.txH,
                fontWeight: 600,
                opacity: 0.8,
              }}
            >
              You'll be the captain. You set the goal and share it with your
              crew.
            </div>
          </div>
          <div
            onClick={() => setSquadChoice("join")}
            style={{
              background: squadChoice === "join" ? T.ac : T.inp,
              border: "none",
              borderRadius: 16,
              padding: "16px 18px",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            <div
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: squadChoice === "join" ? T.acTx : T.tx,
                marginBottom: 3,
              }}
            >
              Join an existing squad
            </div>
            <div
              style={{
                fontSize: 15,
                color: squadChoice === "join" ? T.acTx : T.txH,
                fontWeight: 600,
                opacity: 0.8,
              }}
            >
              Got an invite code? Drop it in.
            </div>
          </div>
          {squadChoice === "create" && (
            <input
              autoFocus
              value={squadName}
              onChange={(e) => setSquadName(e.target.value)}
              placeholder="Name your squad (e.g. Summer Grind)"
              style={{ ...inp, marginTop: 14 }}
              maxLength={24}
            />
          )}
          {squadChoice === "join" && (
            <input
              autoFocus
              value={squadCode}
              onChange={(e) => setSquadCode(e.target.value.toUpperCase())}
              placeholder="Enter invite code"
              style={{
                ...inp,
                marginTop: 14,
                fontFamily: M,
              }}
              maxLength={8}
            />
          )}
          <button
            onClick={() => {
              const value = squadChoice === "create" ? squadName : squadCode;
              if (!squadChoice || !value.trim()) return;
              onComplete({
                name: name.trim(),
                squadChoice,
                squadName: squadName.trim(),
                squadCode: squadCode.trim(),
              });
            }}
            style={prim(
              (squadChoice === "create" && squadName.trim()) ||
                (squadChoice === "join" && squadCode.trim())
            )}
          >
            Continue
          </button>
        </div>
      </div>
    );

  return null;
}

const TABS = ["today", "group", "chat", "progress", "settings"];

export default function App() {
  const SAVED = (() => {
    try {
      return JSON.parse(localStorage.getItem("bd_v1") || "{}");
    } catch (e) {
      return {};
    }
  })();
  const [screen, setScreen] = useState(SAVED.onboarded ? "app" : "splash");
  const [myName, setMyName] = useState(SAVED.myName ?? "");
  const [myGroup, setMyGroup] = useState(SAVED.myGroup ?? null);
  const [sqChoice, setSqChoice] = useState("create");
  const [sqName, setSqName] = useState("");
  const [sqCode, setSqCode] = useState("");
  const [habits, setHabits] = useState(SAVED.habits ?? []);
  const [anti, setAnti] = useState(SAVED.anti ?? []);
  const toastTimer = useRef(null);
  const [detailHabit, setDetailHabit] = useState(null);
  const [myAvatar, setMyAvatar] = useState(SAVED.myAvatar ?? null);
  const [showReclaim, setShowReclaim] = useState(false);
  const [showBuild, setShowBuild] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [showCommit, setShowCommit] = useState(false);
  // undefined while loading, null when the captain has not shared a map yet
  const [mapRow, setMapRow] = useState(undefined);
  const [commits, setCommits] = useState([]);
  const [pastVotes, setPastVotes] = useState(0);
  const [person, setPerson] = useState(null);
  const [showContact, setShowContact] = useState(false);
  const [notice, setNotice] = useState(null); // "install" or "remind"
  const [prefs, setPrefs] = useState(null);
  const [pushOn, setPushOn] = useState(false);
  const [blocked, setBlocked] = useState([]);
  const [removed, setRemoved] = useState([]);
  // Bumped to re-read squad membership and chat after a change or on return to the app.
  const [tick, setTick] = useState(0);
  const fileInputRef = useRef(null);
  const [toast, setToast] = useState("");
  const [toastOn, setToastOn] = useState(false);
  // A tapped notification opens the app on the right tab.
  const [tab, setTab] = useState(() => {
    const want = new URLSearchParams(window.location.search).get("tab");
    if (!want) return "today";
    window.history.replaceState(null, "", "/" + window.location.hash);
    return TABS.includes(want) ? want : "today";
  });
  const savingRef = useRef(false);
  const [darkMode, setDarkMode] = useState(SAVED.darkMode ?? true);
  useEffect(() => {
    try {
      localStorage.setItem(
        "bd_v1",
        JSON.stringify({
          onboarded: SAVED.onboarded || screen === "app",
          myName,
          myGroup,
          habits,
          anti,
          myAvatar,
          darkMode,
        })
      );
    } catch (e) {}
  }, [screen, myName, myGroup, habits, anti, myAvatar, darkMode]);
  const [session, setSession] = useState(null);
  const isCaptain =
    !myGroup ||
    !!(session && session.user && session.user.id === myGroup.createdBy);
  // Squad membership lives in the database, not just this browser. Re-hydrate it
  // on sign-in so a new device or cleared storage does not look like "no squad".
  useEffect(() => {
    let cancelled = false;
    const had = myGroup && myGroup.id;
    async function loadMySquad() {
      const me = session && session.user;
      if (!me) return;
      const { data: mem } = await supabase
        .from("squad_members")
        .select("squad_id")
        .eq("user_id", me.id)
        .limit(1);
      if (!mem || cancelled) return;
      if (!mem.length) {
        // Left or removed: this device must not keep showing the old squad.
        if (had) {
          setMyGroup((prev) => (prev && prev.id === had ? null : prev));
          setHabits([]);
          setAnti([]);
          showToast("You're no longer in that squad.");
        }
        return;
      }
      const { data: sq } = await supabase
        .from("squads")
        .select("*")
        .eq("id", mem[0].squad_id)
        .maybeSingle();
      if (!sq || cancelled) return;
      // Signing back in on a cleared or new device: already in a squad, so skip sign-up.
      setScreen((s) => (s === "onboarding" ? "app" : s));
      setMyGroup((prev) =>
        prev && prev.id === sq.id && prev.createdBy === sq.created_by
          ? prev
          : {
              id: sq.id,
              name: sq.name,
              code: sq.invite_code,
              createdBy: sq.created_by,
              identity:
                (prev && prev.identity) ||
                "We show up for each other, every single day.",
            }
      );
    }
    loadMySquad();
    return () => {
      cancelled = true;
    }; // eslint-disable-next-line
  }, [session, tick]);
  // A phone can keep the app open past midnight; start fresh on the new day.
  useEffect(() => {
    const f = () => {
      if (
        document.visibilityState === "visible" &&
        dateKey(new Date()) !== TODAY
      )
        window.location.reload();
      else if (document.visibilityState === "visible") setTick((n) => n + 1);
    };
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  // The leaderboard and chat need a name for the profile saved on this account.
  useEffect(() => {
    const me = session && session.user;
    if (!me) return;
    supabase
      .from("profiles")
      .select("name")
      .eq("id", me.id)
      .maybeSingle()
      .then(
        ({ data }) => {
          if (data && data.name) setMyName(data.name);
        },
        () => {}
      );
  }, [session && session.user && session.user.id]);
  useEffect(() => {
    // A signed-out device must ask for sign-in, never show the saved squad as if it were live.
    const needSignIn = () =>
      setScreen((s) => {
        if (s !== "app") return s;
        showToast("You've been signed out. Sign in to keep logging.");
        return "signin";
      });
    // An error here means offline, not signed out, so the saved view stays.
    supabase.auth.getSession().then(({ data, error }) => {
      setSession(data.session);
      if (!data.session && !error) needSignIn();
    });
    const { data: authSub } = supabase.auth.onAuthStateChange((e, s) => {
      setSession(s);
      if (e === "SIGNED_OUT") needSignIn();
    });
    return () => authSub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (
      session &&
      (screen === "signin" || screen === "splash" || screen === "welcome")
    ) {
      setScreen(SAVED.onboarded ? "app" : "onboarding");
    }
    // eslint-disable-next-line
  }, [session]);

  const gid = myGroup && myGroup.id;
  const uid = session && session.user && session.user.id;
  async function loadMap() {
    if (!gid || !uid) return;
    const [m, c] = await Promise.all([
      supabase.from("squad_maps").select("*").eq("squad_id", gid).maybeSingle(),
      supabase
        .from("squad_commitments")
        .select("user_id, version, focus, snapshot, committed_at")
        .eq("squad_id", gid),
    ]);
    if (m.error || c.error) return;
    setCommits(c.data || []);
    setMapRow((p) =>
      p && m.data && p.updated_at === m.data.updated_at ? p : m.data || null
    );
  }
  useEffect(() => {
    setMapRow(undefined);
    setCommits([]);
    if (!gid || !uid) return;
    loadMap();
    // Everyone sees the new map, and who is in, without reloading.
    const ch = supabase.channel("map-" + gid);
    ["squad_maps", "squad_commitments"].forEach((table) =>
      ch.on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: "squad_id=eq." + gid },
        loadMap
      )
    );
    ch.subscribe();
    const f = () => document.visibilityState === "visible" && loadMap();
    document.addEventListener("visibilitychange", f);
    return () => {
      supabase.removeChannel(ch);
      document.removeEventListener("visibilitychange", f);
    }; // eslint-disable-next-line
  }, [gid, uid]);
  const myCommit = commits.find((c) => c.user_id === uid);
  const mapState = !gid
    ? null
    : mapRow === null
    ? isCaptain
      ? "setup"
      : null
    : !mapRow
    ? null
    : !myCommit
    ? "commit"
    : myCommit.version !== mapRow.version
    ? "recommit"
    : isCaptain && timeline(mapRow).over
    ? "ended"
    : null;
  // A new member reads the map before anything else. A recommit waits on Today instead.
  useEffect(() => {
    if (mapState === "commit" && screen === "app") setShowCommit(true);
  }, [mapState, screen]);
  // Keep this phone's notifications working, and listen for taps on them.
  useEffect(() => {
    if (!uid) return;
    refresh(supabase).then((p) => {
      if (!p) return;
      setPrefs(p);
      setPushOn(true);
    });
    if (!("serviceWorker" in navigator)) return;
    const f = (e) => {
      const want =
        e.data &&
        e.data.open &&
        new URLSearchParams(String(e.data.open).split("?")[1]).get("tab");
      if (TABS.includes(want)) setTab(want);
    };
    navigator.serviceWorker.addEventListener("message", f);
    return () => navigator.serviceWorker.removeEventListener("message", f);
  }, [uid]);
  // Google refuses to sign anyone in from inside Instagram and similar apps.
  useEffect(() => {
    if (screen === "signin" && device().inApp) setNotice("install");
  }, [screen]);
  // Ask once people are actually in: after they commit, never on top of something else.
  const settled =
    screen === "app" &&
    !!uid &&
    !!mapRow &&
    !!myCommit &&
    !showCommit &&
    !showSetup;
  useEffect(() => {
    if (!settled || notice) return;
    const t = setTimeout(() => {
      const d = device();
      const what =
        (d.ios || d.android) && !d.installed && !d.inApp && mayAsk("install2")
          ? "install"
          : d.push &&
            Notification.permission !== "denied" &&
            !pushOn &&
            (d.installed || d.android) &&
            mayAsk("remind")
          ? "remind"
          : null;
      if (!what) return;
      // The first version of these steps was wrong for iPhones, so everyone gets offered the right ones.
      noteAsked(what === "install" ? "install2" : what);
      setNotice(what);
    }, 1500);
    return () => clearTimeout(t);
  }, [settled]);
  async function savePrefs(next) {
    const before = prefs;
    setPrefs(next);
    const { data, error } = await supabase.rpc("save_notification_prefs", {
      _reminder: next.reminder,
      _at: String(next.reminder_at).slice(0, 5),
      _nudges: next.nudges,
      _plan: next.plan,
    });
    if (error || !data) {
      setPrefs(before);
      showToast(FAIL);
    }
  }
  async function nudge(people) {
    const { data, error } = await supabase.rpc("send_nudge", {
      _squad: gid,
      _users: people.map((p) => p.id),
    });
    return error ? null : data;
  }
  async function publishMap(map, major) {
    const { data, error } = await supabase.rpc("publish_map", {
      _squad: gid,
      _map: map,
    });
    if (error && String(error.message).indexOf("OBJECTIONABLE") >= 0)
      return "Something on the plan breaks the community rules. Change the wording and try again.";
    if (error && String(error.message).indexOf("BAD_END") >= 0)
      return "Pick an end date from one week to two years from now.";
    if (error || !data)
      return "That didn't share. Check your connection and try again.";
    const first = !mapRow;
    setShowSetup(false);
    setMapRow(data);
    loadMap();
    showToast(
      first
        ? "Shared. Your squad can commit now."
        : major
        ? "Shared. Everyone will be asked to recommit."
        : "Saved for the whole squad."
    );
    if (first) setTab("group");
    return "";
  }
  async function commitMap(version, focus) {
    const { data, error } = await supabase.rpc("commit_to_map", {
      _squad: gid,
      _version: version,
      _focus: focus,
    });
    if (error || !data) {
      if (error && String(error.message).indexOf("MAP_CHANGED") >= 0) {
        await loadMap();
        return "Your captain just changed the plan. Read it again, then commit.";
      }
      return "That didn't save. Check your connection and try again.";
    }
    setCommits((p) => p.filter((c) => c.user_id !== uid).concat([data]));
    setShowCommit(false);
    showToast("You're in.");
    return "";
  }

  const [members, setMembers] = useState([]);
  useEffect(() => {
    let cancelled = false;
    async function loadHabits() {
      const me = session && session.user;
      if (!me) return;
      if (gid && mapRow === undefined) return;
      const { data: every } = await supabase.from("habits").select("*");
      if (!every) return;
      // Once a map is shared, the squad's habits are exactly what is on it.
      const rows = every.filter((r) =>
        r.archived_at ? false : mapRow ? r.squad_id === gid : !r.in_map
      );
      // The server hands back 1,000 rows at a time, and a long goal has more logs than that.
      const logRows = [];
      for (let from = 0; ; from += 1000) {
        const { data: page } = await supabase
          .from("habit_logs")
          .select("habit_id, log_date")
          .eq("user_id", me.id)
          .order("log_date", { ascending: false })
          .order("habit_id")
          .range(from, from + 999);
        if (!page) return;
        logRows.push(...page);
        if (page.length < 1000) break;
      }
      const shown = new Set(rows.map((r) => r.id));
      if (!cancelled)
        setPastVotes(logRows.filter((r) => !shown.has(r.habit_id)).length);
      const logsByHabit = {};
      (logRows || []).forEach((r) => {
        if (!logsByHabit[r.habit_id]) logsByHabit[r.habit_id] = {};
        logsByHabit[r.habit_id][r.log_date] = true;
      });
      const build = rows
        .filter((r) => !r.is_anti)
        .map((r) => ({
          id: r.id,
          name: r.name,
          color: r.color,
          log: logsByHabit[r.id] || {},
          identity: r.identity || "",
          stack: r.cue || "",
          days: r.days,
          inMap: r.in_map,
          amount: r.in_map
            ? amount({ count: r.goal_count, unit: r.goal_unit })
            : "",
          createdAt: r.created_at,
          blueprint: {
            type: r.kind || "build",
            statement: r.in_map && r.statement ? "I will " + r.statement : "",
            identity: r.identity || "",
            cue: r.cue || "",
            attractive: "",
            easy: "",
            satisfying: "",
          },
        }));
      if (!cancelled) setHabits(build);
      const holds = rows
        .filter((r) => r.is_anti)
        .map((r) => ({
          id: r.id,
          name: r.name,
          color: r.color,
          guarded: logsByHabit[r.id] || {},
          conflict: r.statement || "",
          createdAt: r.created_at,
          icon: "\u2726",
          blueprint: {
            type: "reclaim",
            identity: r.identity || r.name,
            oldBehavior: r.bad_habit || "",
            cue: r.cue || "",
            craving: "",
            environment: r.anchor || "",
            replacement: r.statement || "",
          },
        }));
      if (!cancelled) setAnti(holds);
    }
    loadHabits();
    return () => {
      cancelled = true;
    };
  }, [uid, gid, mapRow === undefined, mapRow && mapRow.updated_at]);
  useEffect(() => {
    let cancelled = false;
    async function loadLeaderboard() {
      const me = session && session.user;
      if (!me) {
        setMembers([]);
        return;
      }
      const palette = [
        "#4FC3F7",
        "#81C784",
        "#FFB74D",
        "#F06292",
        "#BA68C8",
        "#4DB6AC",
        "#FFD54F",
        "#E57373",
      ];
      const cutoffKey = dateKey(getOffset(400));
      let uids = [me.id];
      let capId = me.id;
      const joined = {};
      const plan = [...habits, ...anti];
      const isDue = (i) =>
        !plan.length || plan.some((h) => dueOn(h, getOffset(i)));
      if (myGroup && myGroup.id) {
        const { data: memRows } = await supabase
          .from("squad_members")
          .select("user_id, joined_at")
          .eq("squad_id", myGroup.id);
        if (memRows && memRows.length) uids = memRows.map((r) => r.user_id);
        (memRows || []).forEach((r) => {
          if (r.joined_at) joined[r.user_id] = dateKey(new Date(r.joined_at));
        });
        capId = myGroup.createdBy || me.id;
      }
      const { data: profRows } = await supabase
        .from("profiles")
        .select("id, name")
        .in("id", uids);
      const nameMap = {};
      (profRows || []).forEach((p) => {
        nameMap[p.id] = p.name;
      });
      const results = await Promise.all(
        uids.map(async (uid, idx) => {
          const logRows = [];
          for (let from = 0; ; from += 1000) {
            const { data: page } = await supabase
              .from("habit_logs")
              .select("log_date")
              .eq("user_id", uid)
              .gte("log_date", cutoffKey)
              .order("log_date", { ascending: false })
              .order("habit_id")
              .range(from, from + 999);
            logRows.push(...(page || []));
            if (!page || page.length < 1000) break;
          }
          const dates = new Set((logRows || []).map((r) => r.log_date));
          const hit = (i) => dates.has(dateKey(getOffset(i)));
          // Counted from the day they joined or the map started, on scheduled days only.
          const since = [joined[uid] || "", (mapRow && mapRow.starts_on) || ""]
            .sort()
            .pop();
          const counts = (i) =>
            hit(i) || (i > 0 && dateKey(getOffset(i)) >= since && isDue(i));
          const streak = streakBy(hit, isDue);
          let done = 0;
          let due = 0;
          for (let j = 0; j < 7; j++) {
            if (hit(j)) done++;
            if (counts(j)) due++;
          }
          const pct = due ? Math.round((done / due) * 100) : 0;
          return {
            id: uid,
            today: dates.has(TODAY),
            missedYesterday: counts(1) && !hit(1),
            name: nameMap[uid] || (uid === me.id ? myName || "You" : "Member"),
            pct,
            streak,
            votes: (logRows || []).length,
            color: palette[idx % palette.length],
            isYou: uid === me.id,
            isCap: uid === capId,
          };
        })
      );
      if (!cancelled) setMembers(results);
    }
    loadLeaderboard();
    return () => {
      cancelled = true;
    };
  }, [
    tick,
    session && session.user && session.user.id,
    myGroup && myGroup.id,
    habits,
    anti,
  ]);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  useEffect(() => {
    let cancelled = false;
    const gid = myGroup && myGroup.id;
    if (!gid) {
      setMessages([]);
      return;
    }
    async function loadMessages() {
      const { data: rows } = await supabase
        .from("messages")
        .select("*")
        .eq("squad_id", gid)
        .order("created_at", { ascending: false })
        .limit(200);
      if (!cancelled && rows) setMessages(rows.reverse());
    }
    loadMessages();
    const ch = supabase
      .channel("messages-" + gid)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: "squad_id=eq." + gid,
        },
        (payload) => {
          setMessages((prev) =>
            prev.some((m) => m.id === payload.new.id)
              ? prev
              : prev.concat([payload.new])
          );
        }
      )
      .subscribe();
    return () => {
      cancelled = true;
      supabase.removeChannel(ch);
    };
  }, [myGroup && myGroup.id, tick]);
  async function sendMessage(bodyText, kind) {
    const text = (bodyText || "").trim();
    if (!uid || !gid || !text) return false;
    const { data: row, error } = await supabase
      .from("messages")
      .insert({ squad_id: gid, user_id: uid, body: text, kind: kind || "chat" })
      .select()
      .single();
    if (error || !row) {
      showToast(
        error && String(error.message).indexOf("OBJECTIONABLE") >= 0
          ? "That breaks the community rules, so it wasn't sent."
          : "That didn't send. Check your connection and try again."
      );
      return false;
    }
    setMessages((prev) =>
      prev.some((m) => m.id === row.id) ? prev : prev.concat([row])
    );
    return true;
  }
  const FAIL = "That didn't work. Check your connection and try again.";
  async function reportTarget(p, reason) {
    const { error } = await supabase.rpc("report_content", {
      _kind: p.message ? "message" : "person",
      _reason: reason,
      _message: p.message ? p.message.id : null,
      _person: p.id,
      _squad: gid,
    });
    return error ? FAIL : "";
  }
  async function blockPerson(p) {
    const { error } = await supabase
      .from("blocks")
      .insert({ user_id: uid, blocked_id: p.id, blocked_name: p.name });
    if (error && error.code !== "23505") return FAIL;
    setMessages((prev) => prev.filter((m) => m.user_id !== p.id));
    loadSafety();
    showToast(p.name + " is blocked. Unblock them in Settings.");
    return "";
  }
  async function deleteMessage(p) {
    const { error } = await supabase
      .from("messages")
      .delete()
      .eq("id", p.message.id);
    if (error) return FAIL;
    setMessages((prev) => prev.filter((m) => m.id !== p.message.id));
    return "";
  }
  async function removePerson(p) {
    const { error } = await supabase.rpc("remove_member", {
      _squad: gid,
      _user: p.id,
    });
    if (error) return FAIL;
    setCommits((c) => c.filter((x) => x.user_id !== p.id));
    setMembers((m) => m.filter((x) => x.id !== p.id));
    loadSafety();
    showToast(p.name + " was removed.");
    return "";
  }
  async function leaveSquad() {
    if (
      !window.confirm(
        "Leave " + myGroup.name + "? You can rejoin later with the code."
      )
    )
      return;
    const { error } = await supabase.rpc("leave_squad", { _squad: gid });
    if (error) return showToast(FAIL);
    setMyGroup(null);
    setHabits([]);
    setAnti([]);
    showToast("You left the squad.");
  }
  async function loadSafety() {
    if (!uid) return;
    const [b, r] = await Promise.all([
      supabase
        .from("blocks")
        .select("blocked_id, blocked_name")
        .eq("user_id", uid),
      gid
        ? supabase
            .from("squad_removals")
            .select("user_id, name")
            .eq("squad_id", gid)
        : { data: [] },
    ]);
    if (b.data)
      setBlocked(
        b.data.map((x) => ({ id: x.blocked_id, name: x.blocked_name }))
      );
    if (r.data)
      setRemoved(r.data.map((x) => ({ id: x.user_id, name: x.name })));
  }
  useEffect(() => {
    if (tab === "settings") loadSafety();
  }, [tab, uid, gid]);
  const sorted = [
    ...(members.length
      ? members
      : [
          {
            id: "you",
            name: myName || "You",
            pct: 0,
            streak: 0,
            votes: 0,
            trend: "up",
            color: "#4FC3F7",
            isYou: true,
            isCap: true,
          },
        ]),
  ].sort((a, b) => b.pct - a.pct);
  // Colors handed to the overlay screens; the main screens read the same values from CSS.
  const T = darkMode
    ? {
        bg: "#000",
        tx: "#fff",
        txS: "rgba(235,235,245,.62)",
        txH: "rgba(235,235,245,.62)",
        txM: "rgba(235,235,245,.48)",
        br: "rgba(120,120,128,.36)",
        sf: "#1c1c1e",
        inp: "#1c1c1e",
        ac: "#fff",
        acTx: "#000",
        blue: BLUE,
        amber: AMBER,
        red: "#ff6961",
      }
    : {
        bg: "#f2f2f7",
        tx: "#000",
        txS: "rgba(60,60,67,.74)",
        txH: "rgba(60,60,67,.74)",
        txM: "rgba(60,60,67,.68)",
        br: "rgba(60,60,67,.18)",
        sf: "#fff",
        inp: "#fff",
        ac: "#000",
        acTx: "#fff",
        blue: "#0068a8",
        amber: "#a05a00",
        red: "#d70015",
      };

  function showToast(m) {
    setToast(m);
    setToastOn(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastOn(false), 2600);
  }
  async function deleteHabit(id, antiFlag) {
    const ok = window.confirm(
      antiFlag
        ? "Delete this reclaim habit for the whole squad? This cannot be undone."
        : "Delete this habit for the whole squad? This cannot be undone."
    );
    if (!ok) return;
    setDetailHabit(null);
    const setList = antiFlag ? setAnti : setHabits;
    const __prevHabits = antiFlag ? anti : habits;
    setList((p) => p.filter((x) => x.id !== id));
    try {
      const { data: __gone } = await supabase
        .from("habits")
        .delete()
        .eq("id", id)
        .select("id");
      if (!__gone || !__gone.length) {
        setList(__prevHabits);
        showToast("Only the person who added this habit can delete it.");
        return;
      }
    } catch (e) {
      setList(__prevHabits);
      showToast("Could not delete - try again.");
      return;
    }
    showToast("Habit deleted.");
  }
  async function joinOrCreateSquad() {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData && authData.user;
    if (!user) return;
    let groupRow = null;
    const __mkRow = (r) => ({
      id: r.id,
      name: r.name,
      code: r.invite_code,
      createdBy: r.created_by,
      identity: r.identity || "We show up for each other, every single day.",
    });
    if (sqChoice === "create") {
      if (!String(sqName || "").trim()) {
        showToast("Enter a squad name.");
        return;
      }
      const { data: __sq, error: __er } = await supabase.rpc("create_squad", {
        _name: String(sqName).trim(),
      });
      if (__er || !__sq) {
        showToast(
          String((__er && __er.message) || "").indexOf("OBJECTIONABLE") >= 0
            ? "That name breaks the community rules. Pick another."
            : "Could not create the squad. Try again."
        );
        return;
      }
      groupRow = __mkRow(__sq);
    } else {
      if (!String(sqCode || "").trim()) {
        showToast("Enter an invite code.");
        return;
      }
      const { data: __sq2, error: __er2 } = await supabase.rpc("join_squad", {
        _code: String(sqCode).trim(),
      });
      if (__er2 || !__sq2) {
        const __m = (__er2 && __er2.message) || "";
        showToast(
          __m.indexOf("SQUAD_NOT_FOUND") >= 0
            ? "Squad code not found. Double check and try again."
            : __m.indexOf("REMOVED_FROM_SQUAD") >= 0
            ? "The captain removed you from this squad. Ask them to let you back in."
            : "Could not join that squad: " + (__m || "try again")
        );
        return;
      }
      groupRow = __mkRow(__sq2);
    }
    if (groupRow) {
      setMyGroup(groupRow);
      if (sqChoice === "create") setShowSetup(true);
      else showToast("You're in. Welcome to the squad.");
    }
  }
  async function finishOnboarding(data) {
    setMyName(data.name);
    const { data: authData } = await supabase.auth.getUser();
    const user = authData && authData.user;
    if (user) {
      await supabase
        .from("profiles")
        .update({ name: data.name })
        .eq("id", user.id);
    }
    let groupRow = null;
    const __mkRow = (r) => ({
      id: r.id,
      name: r.name,
      code: r.invite_code,
      createdBy: r.created_by,
      identity: r.identity || "We show up for each other, every single day.",
    });
    if (data.squadChoice === "create") {
      if (!String(data.squadName || "").trim()) {
        showToast("Enter a squad name.");
        return;
      }
      const { data: __sq, error: __er } = await supabase.rpc("create_squad", {
        _name: String(data.squadName).trim(),
      });
      if (__er || !__sq) {
        showToast(
          String((__er && __er.message) || "").indexOf("OBJECTIONABLE") >= 0
            ? "That name breaks the community rules. Pick another."
            : "Could not create the squad. Try again."
        );
        return;
      }
      groupRow = __mkRow(__sq);
    } else {
      if (!String(data.squadCode || "").trim()) {
        showToast("Enter an invite code.");
        return;
      }
      const { data: __sq2, error: __er2 } = await supabase.rpc("join_squad", {
        _code: String(data.squadCode).trim(),
      });
      if (__er2 || !__sq2) {
        const __m = (__er2 && __er2.message) || "";
        showToast(
          __m.indexOf("SQUAD_NOT_FOUND") >= 0
            ? "Squad code not found. Double check and try again."
            : __m.indexOf("REMOVED_FROM_SQUAD") >= 0
            ? "The captain removed you from this squad. Ask them to let you back in."
            : "Could not join that squad: " + (__m || "try again")
        );
        return;
      }
      groupRow = __mkRow(__sq2);
    }
    if (groupRow) setMyGroup(groupRow);
    if (data.squadChoice === "create") setShowSetup(true);
    setScreen("app");
  }
  function handleAvatarUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setMyAvatar(ev.target.result);
      showToast("Profile photo updated!");
    };
    reader.readAsDataURL(file);
  }
  // Every log and undo goes through here: show it at once, then put it back if it didn't save.
  async function setLogged(kind, id, on) {
    const [setList, key] =
      kind === "habit" ? [setHabits, "log"] : [setAnti, "guarded"];
    if (!uid) {
      showToast("You're offline or signed out, so that didn't save.");
      return false;
    }
    const mark = (v) =>
      setList((p) =>
        p.map((x) =>
          x.id !== id ? x : { ...x, [key]: { ...x[key], [TODAY]: v } }
        )
      );
    mark(on);
    const logs = supabase.from("habit_logs");
    let error;
    try {
      ({ error } = on
        ? await logs.insert({ habit_id: id, user_id: uid, log_date: TODAY })
        : await logs
            .delete()
            .eq("habit_id", id)
            .eq("user_id", uid)
            .eq("log_date", TODAY));
    } catch (e) {
      error = e;
    }
    // 23505: already logged today, for example from another device.
    if (error && error.code !== "23505") {
      mark(!on);
      showToast("That didn't save. Check your connection and try again.");
      return false;
    }
    return true;
  }
  async function doHabit(id) {
    if (await setLogged("habit", id, true))
      showToast("That's a vote for who you're becoming.");
  }
  const undoHabit = (id) => setLogged("habit", id, false);
  async function doGuard(id) {
    if (await setLogged("hold", id, true)) showToast("Ground held.");
  }
  async function doBreak(id) {
    if (await setLogged("hold", id, false)) showToast("Hold released.");
  }
  async function deleteAccount() {
    const ok = window.confirm(
      "Delete your account? This permanently erases your profile, your habits and your logged history. This cannot be undone."
    );
    if (!ok) return;
    const typed = window.prompt("Type DELETE to confirm.");
    if (!typed || typed.trim().toUpperCase() !== "DELETE") {
      showToast("Account not deleted.");
      return;
    }
    try {
      const { error } = await supabase.rpc("delete_my_account");
      if (error) {
        showToast(
          "Could not delete account: " + (error.message || "try again")
        );
        return;
      }
    } catch (e) {
      showToast("Could not delete account - try again.");
      return;
    }
    try {
      localStorage.removeItem("bd_v1");
    } catch (e) {}
    try {
      await supabase.auth.signOut();
    } catch (e) {}
    window.location.reload();
  }
  async function completeReclaim(data) {
    if (savingRef.current) return;
    savingRef.current = true;
    setTimeout(function () {
      savingRef.current = false;
    }, 8000);
    const __ru = session && session.user;
    let __rid = "tmp-" + Date.now();
    if (__ru) {
      try {
        const { data: __rrow } = await supabase
          .from("habits")
          .insert({
            user_id: __ru.id,
            name: data.name,
            color: data.color,
            is_anti: true,
            squad_id: gid || null,
            kind: "reclaim",
            identity: data.name,
            cue: data.cue,
            bad_habit: data.oldBehavior,
            statement: data.replacement,
            anchor: data.environment,
          })
          .select("id")
          .single();
        if (__rrow && __rrow.id) __rid = __rrow.id;
      } catch (e) {}
    }
    setAnti((p) => [
      ...p,
      {
        id: __rid,
        name: data.name,
        color: data.color,
        guarded: {},
        conflict: data.replacement,
        icon: "✦",
        blueprint: {
          type: "reclaim",
          identity: data.name,
          oldBehavior: data.oldBehavior,
          cue: data.cue,
          craving: data.craving,
          environment: data.environment,
          replacement: data.replacement,
        },
      },
    ]);
    setShowReclaim(false);
    savingRef.current = false;
    showToast("Reclaim added. Hold it daily.");
  }
  async function completeBuild(data) {
    if (savingRef.current) return;
    savingRef.current = true;
    setTimeout(function () {
      savingRef.current = false;
    }, 8000);
    let __realHabitId = null;
    const __sbUser3 = session && session.user;
    if (__sbUser3) {
      try {
        const { data: newHabitRow } = await supabase
          .from("habits")
          .insert({
            user_id: __sbUser3.id,
            name: data.shortName,
            color: data.color,
            kind: data.kind,
            statement: data.statement,
            identity: data.identity,
            cue: data.cue,
            bad_habit: data.badHabit,
            anchor: data.anchor,
            days: data.days,
            goal_count: data.goalCount,
            goal_unit: data.goalUnit,
            habit_time: data.habitTime,
            reminder: data.reminder,
            is_anti: false,
          })
          .select()
          .single();
        if (newHabitRow) __realHabitId = newHabitRow.id;
      } catch (e) {}
    }
    const newId = __realHabitId || Math.max(0, ...habits.map((h) => h.id)) + 1;
    setHabits((p) => [
      ...p,
      {
        id: newId,
        name: data.shortName,
        color: data.color,
        log: {},
        identity: data.identity,
        stack: data.cue,
        days: data.days,
        goalCount: data.goalCount,
        goalUnit: data.goalUnit,
        habitTime: data.habitTime,
        reminder: data.reminder,
        blueprint: {
          type: "build",
          kind: data.kind,
          statement: data.statement,
          identity: data.identity,
          cue: data.cue,
          days: data.days,
          goalCount: data.goalCount,
          goalUnit: data.goalUnit,
          habitTime: data.habitTime,
          reminder: data.reminder,
        },
      },
    ]);
    setShowBuild(false);
    savingRef.current = false;
    showToast("Habit created. Start today.");
  }
  function updateBlueprint(habitId, isAnti, newBp) {
    if (isAnti) {
      setAnti((p) =>
        p.map((x) =>
          x.id !== habitId
            ? x
            : {
                ...x,
                blueprint: newBp,
                name: newBp.identity || x.name,
                conflict: newBp.replacement || x.conflict,
              }
        )
      );
    } else {
      setHabits((p) =>
        p.map((x) =>
          x.id !== habitId
            ? x
            : {
                ...x,
                blueprint: newBp,
                identity: newBp.identity || x.identity,
                stack: newBp.cue || x.stack,
              }
        )
      );
    }
    showToast("Blueprint updated.");
  }

  // ── Screen routing: cinematic intro first ──
  async function signOut() {
    // The next person on this phone must not get your reminders.
    await turnOff(supabase, false);
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch (e) {}
    try {
      localStorage.removeItem("bd_v1");
    } catch (e) {}
    window.location.reload();
  }
  async function copyCode() {
    const code = myGroup && myGroup.code;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      showToast("Code " + code + " copied.");
    } catch (e) {
      showToast("Your code is " + code);
    }
  }
  const openDetail = (habit, isAnti) =>
    setDetailHabit({
      habit: { ...habit, color: isAnti ? T.amber : T.blue },
      isAnti,
    });
  const form = {
    choice: sqChoice,
    setChoice: setSqChoice,
    name: sqName,
    setName: setSqName,
    code: sqCode,
    setCode: setSqCode,
    onSubmit: joinOrCreateSquad,
  };
  const head = {
    name: myName,
    avatar: myAvatar,
    onAvatar: () => setTab("settings"),
  };
  const pre = screen !== "app";

  return (
    <>
      <style>{CSS + CAPTAIN_CSS + SETUP_CSS + SAFETY_CSS + NOTIFY_CSS}</style>
      <div className="bd-stage">
        <div
          className={
            "bd" +
            (darkMode || (pre && screen !== "onboarding") ? "" : " light")
          }
        >
          {screen === "splash" && (
            <VideoSplash onDone={() => setScreen("welcome")} />
          )}
          {screen === "welcome" && (
            <Welcome
              onEnter={() => setScreen("signin")}
              onSignIn={() => setScreen("signin")}
            />
          )}
          {screen === "signin" && (
            <SignIn
              onBack={() => setScreen("welcome")}
              onComplete={() => setScreen("app")}
            />
          )}
          {screen === "onboarding" && (
            <Onboarding
              onComplete={finishOnboarding}
              T={T}
              darkMode={darkMode}
            />
          )}
          {!pre && (
            <>
              {tab === "today" && (
                <Screen key="today" title="Today" {...head}>
                  <Today
                    habits={habits}
                    anti={anti}
                    isCaptain={isCaptain}
                    canAdd={!gid}
                    onMap={
                      gid && isCaptain && mapRow
                        ? () => setShowSetup(true)
                        : null
                    }
                    card={
                      <TodayCard
                        state={mapState}
                        onOpen={() =>
                          mapState === "setup" || mapState === "ended"
                            ? setShowSetup(true)
                            : setShowCommit(true)
                        }
                      />
                    }
                    hasSquad={!!(myGroup && myGroup.id)}
                    doHabit={doHabit}
                    undoHabit={undoHabit}
                    doGuard={doGuard}
                    doBreak={doBreak}
                    onDetail={openDetail}
                    onBuild={() => setShowBuild(true)}
                    onReclaim={() => setShowReclaim(true)}
                    onCheckin={(t) => {
                      sendMessage(t, "checkin").then(
                        (ok) =>
                          ok && showToast("Check-in sent. Your squad sees you.")
                      );
                    }}
                    toast={showToast}
                  />
                </Screen>
              )}
              {tab === "group" && (
                <Screen key="group" title="Squad" {...head}>
                  {myGroup ? (
                    <Squad
                      group={myGroup}
                      members={sorted}
                      messages={messages}
                      myAvatar={myAvatar}
                      onPerson={(m) => setPerson({ id: m.id, name: m.name })}
                      goal={
                        mapRow ? (
                          <GoalCard
                            row={mapRow}
                            isCaptain={isCaptain}
                            members={sorted}
                            commits={commits}
                            onOpen={() => setShowCommit(true)}
                            onEdit={() => setShowSetup(true)}
                          />
                        ) : (
                          <TodayCard
                            state={mapState}
                            onOpen={() => setShowSetup(true)}
                          />
                        )
                      }
                      onCopy={copyCode}
                      onNudge={async (people) => {
                        const ok = await sendMessage(
                          people.map((m) => m.name).join(" and ") +
                            ", one check-in today and it stays at once.",
                          "chat"
                        );
                        const r = await nudge(people);
                        if (!ok) return;
                        showToast(
                          r && r.sent
                            ? "Nudge sent to their phone and the squad chat."
                            : "Nudge sent to the squad chat."
                        );
                      }}
                    />
                  ) : (
                    <SquadForm {...form} />
                  )}
                </Screen>
              )}
              {tab === "chat" &&
                (myGroup && myGroup.id ? (
                  <Chat
                    group={myGroup}
                    messages={messages}
                    members={sorted}
                    myId={session && session.user && session.user.id}
                    value={chatInput}
                    setValue={setChatInput}
                    onSend={async (t) => {
                      if (!(await sendMessage(t, "chat")))
                        setChatInput((now) => now || t);
                    }}
                    onMessage={(message, name, mine) =>
                      setPerson({ id: message.user_id, name, mine, message })
                    }
                    head={head}
                  />
                ) : (
                  <Screen key="chat" title="Chat" {...head}>
                    <SquadForm {...form} />
                  </Screen>
                ))}
              {tab === "progress" && (
                <Screen key="progress" title="Progress" {...head}>
                  <Progress
                    habits={habits}
                    anti={anti}
                    past={pastVotes}
                    onDetail={openDetail}
                  />
                </Screen>
              )}
              {tab === "settings" && (
                <Screen key="settings" title="Settings" {...head}>
                  <Settings
                    name={myName}
                    avatar={myAvatar}
                    group={myGroup}
                    isCaptain={isCaptain}
                    memberCount={Math.max(1, members.length)}
                    dark={darkMode}
                    setDark={setDarkMode}
                    onPhoto={() =>
                      fileInputRef.current && fileInputRef.current.click()
                    }
                    onCopy={copyCode}
                    onSignOut={signOut}
                    onDelete={deleteAccount}
                    onLeave={leaveSquad}
                    onContact={() => setShowContact(true)}
                    lists={
                      <>
                        <NotifySettings
                          prefs={prefs}
                          on={pushOn}
                          onAsk={() => setNotice("remind")}
                          onInstall={() => setNotice("install")}
                          onSave={savePrefs}
                          onOff={async () => {
                            await turnOff(supabase, true);
                            setPushOn(false);
                            showToast("Notifications are off on this device.");
                          }}
                        />
                        <PeopleList
                          title="Blocked people"
                          rows={blocked}
                          action="Unblock"
                          onAction={async (p) => {
                            const { error } = await supabase
                              .from("blocks")
                              .delete()
                              .eq("user_id", uid)
                              .eq("blocked_id", p.id);
                            if (error) return showToast(FAIL);
                            loadSafety();
                            setTick((n) => n + 1);
                          }}
                        />
                        {isCaptain ? (
                          <PeopleList
                            title="Removed from squad"
                            rows={removed}
                            action="Let back in"
                            onAction={async (p) => {
                              const { error } = await supabase
                                .from("squad_removals")
                                .delete()
                                .eq("squad_id", gid)
                                .eq("user_id", p.id);
                              if (error) return showToast(FAIL);
                              loadSafety();
                              showToast(
                                (p.name || "They") +
                                  " can rejoin with the code now."
                              );
                            }}
                          />
                        ) : null}
                      </>
                    }
                    form={form}
                  />
                </Screen>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                style={{ display: "none" }}
              />
              <Nav tab={tab} setTab={setTab} />
              {detailHabit && (
                <HabitDetail
                  h={detailHabit.habit}
                  isAnti={detailHabit.isAnti}
                  onClose={() => setDetailHabit(null)}
                  onSaveBlueprint={updateBlueprint}
                  onDelete={deleteHabit}
                  T={T}
                  darkMode={darkMode}
                  canEdit={isCaptain && !detailHabit.habit.inMap}
                />
              )}
              {showReclaim && (
                <ReclaimFlow
                  onComplete={completeReclaim}
                  onCancel={() => setShowReclaim(false)}
                  T={T}
                  darkMode={darkMode}
                />
              )}
              {person && (
                <PersonSheet
                  target={person}
                  isCaptain={isCaptain}
                  onReport={reportTarget}
                  onBlock={blockPerson}
                  onDelete={deleteMessage}
                  onRemove={removePerson}
                  onNudge={async (p) => {
                    const r = await nudge([p]);
                    if (!r) return FAIL;
                    showToast(
                      r.sent
                        ? "Nudge sent to " + p.name + "'s phone."
                        : r.already
                        ? "You already nudged " + p.name + " today."
                        : r.done
                        ? p.name + " has nothing left today."
                        : p.name +
                          " doesn't have nudges on. Try the squad chat."
                    );
                    return "";
                  }}
                  onClose={() => setPerson(null)}
                />
              )}
              {notice === "remind" && (
                <ReminderSheet
                  supabase={supabase}
                  at={prefs && String(prefs.reminder_at).slice(0, 5)}
                  onOn={(p) => {
                    setPrefs(p);
                    setPushOn(true);
                  }}
                  onClose={() => setNotice(null)}
                />
              )}
              {showContact && (
                <ContactSheet
                  onSend={async (text) => {
                    const { error } = await supabase.rpc("report_content", {
                      _kind: "contact",
                      _reason: text,
                    });
                    return error ? FAIL : "";
                  }}
                  onClose={() => setShowContact(false)}
                />
              )}
              {showSetup && isCaptain && gid && (
                <CaptainSetup
                  key={gid}
                  squadId={gid}
                  squadName={myGroup.name}
                  current={mapRow || null}
                  hasOldHabits={!mapRow && habits.length > 0}
                  onPublish={publishMap}
                  onClose={() => setShowSetup(false)}
                />
              )}
              {showCommit && mapRow && (
                <CommitScreen
                  row={mapRow}
                  mine={myCommit}
                  onCommit={commitMap}
                  onClose={() => setShowCommit(false)}
                />
              )}
              {showBuild && (
                <BuildFlow
                  onComplete={completeBuild}
                  onCancel={() => setShowBuild(false)}
                  T={T}
                  darkMode={darkMode}
                />
              )}
            </>
          )}
          {notice === "install" && (
            <InstallSheet
              onClose={() => setNotice(null)}
              onInstalled={() => {
                setNotice(null);
                showToast("Added. Open it from your Home Screen.");
              }}
            />
          )}
          <Toast text={toast} on={toastOn} />
        </div>
      </div>
    </>
  );
}
